import "@supabase/functions-js/edge-runtime.d.ts";
import { withSupabase } from "@supabase/server";
import { readLimitedBody, RequestBodyTooLargeError } from "../_shared/request-body.ts";

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const MAX_REQUEST_SIZE = 6 * 1024 * 1024;

const ALLOWED_TYPES = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

async function sha256(value: string): Promise<string> {
  const bytes = new TextEncoder().encode(value);
  const hash = await crypto.subtle.digest("SHA-256", bytes);

  return Array.from(new Uint8Array(hash))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

async function hasValidImageSignature(file: File): Promise<boolean> {
  const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer());

  if (file.type === "image/jpeg") {
    return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  }

  if (file.type === "image/png") {
    return (
      bytes.length >= 8 &&
      bytes[0] === 0x89 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x4e &&
      bytes[3] === 0x47 &&
      bytes[4] === 0x0d &&
      bytes[5] === 0x0a &&
      bytes[6] === 0x1a &&
      bytes[7] === 0x0a
    );
  }

  if (file.type === "image/webp") {
    const riff = String.fromCharCode(...bytes.slice(0, 4));
    const webp = String.fromCharCode(...bytes.slice(8, 12));

    return riff === "RIFF" && webp === "WEBP";
  }

  return false;
}

function jsonResponse(message: string, status: number) {
  return Response.json({ error: message }, { status });
}

export default {
  fetch: withSupabase({ auth: "publishable" }, async (req, ctx) => {
    if (req.method !== "POST") {
      return jsonResponse("Method not allowed.", 405);
    }

    let uploadedPath: string | null = null;

    try {
      const rawBody = await readLimitedBody(req, MAX_REQUEST_SIZE);
      const boundedRequest = new Request(req.url, {
        method: req.method,
        headers: req.headers,
        body: rawBody,
      });
      const formData = await boundedRequest.formData();

      const orderNumber = formData.get("orderNumber");
      const trackingCode = formData.get("trackingCode");
      const file = formData.get("file");

      if (
        typeof orderNumber !== "string" ||
        typeof trackingCode !== "string" ||
        !(file instanceof File)
      ) {
        return jsonResponse("Invalid upload information.", 400);
      }

      const cleanOrderNumber = orderNumber.trim();
      const cleanTrackingCode = trackingCode.trim().toLowerCase();

      if (
        cleanOrderNumber.length < 5 ||
        cleanOrderNumber.length > 100 ||
        !/^[a-f0-9]{64}$/.test(cleanTrackingCode)
      ) {
        return jsonResponse("Invalid order information.", 400);
      }

      if (
        file.size < 1 ||
        file.size > MAX_FILE_SIZE ||
        !Object.hasOwn(ALLOWED_TYPES, file.type)
      ) {
        return jsonResponse(
          "Please upload a JPEG, PNG, or WebP image up to 5 MB.",
          400,
        );
      }

      if (!(await hasValidImageSignature(file))) {
        return jsonResponse("The uploaded file is not a valid image.", 400);
      }

      const admin = ctx.supabaseAdmin;

      // Verify the order using its private tracking code.
      const trackingHash = await sha256(cleanTrackingCode);

      const { data: order, error: orderError } = await admin
        .from("orders")
        .select("id, payment_status, order_status")
        .eq("order_number", cleanOrderNumber)
        .eq("tracking_code_hash", trackingHash)
        .maybeSingle();

      if (orderError) {
        console.error("Order lookup failed:", orderError);
        return jsonResponse("Unable to verify this order.", 500);
      }

      if (!order) {
        return jsonResponse("Invalid order number or tracking code.", 404);
      }

      if (
        !["awaiting_payment", "pending_verification", "rejected"].includes(
          order.payment_status,
        ) ||
        ["completed", "cancelled"].includes(order.order_status)
      ) {
        return jsonResponse("This order cannot accept a payment proof.", 409);
      }

      const extension = ALLOWED_TYPES[file.type as keyof typeof ALLOWED_TYPES];
      const storagePath = `${order.id}/${crypto.randomUUID()}.${extension}`;

      // Upload the new file first. The bucket remains private.
      const { error: uploadError } = await admin.storage
        .from("payment-proofs")
        .upload(storagePath, file, {
          contentType: file.type,
          upsert: false,
          cacheControl: "3600",
        });

      if (uploadError) {
        console.error("Payment proof upload failed:", uploadError);
        return jsonResponse("Unable to upload payment proof.", 500);
      }

      uploadedPath = storagePath;

      const originalFilename = file.name
        .replace(/[\/\\\x00-\x1f\x7f]/g, "_")
        .slice(0, 255);

      // Save or replace the proof record through the restricted RPC.
      const { data: proofData, error: proofError } = await admin.rpc(
        "record_payment_proof_secure",
        {
          p_order_id: order.id,
          p_storage_path: storagePath,
          p_original_filename: originalFilename,
          p_mime_type: file.type,
          p_file_size: file.size,
        },
      );

      if (proofError || !proofData?.length) {
        console.error("Payment proof record failed:", proofError);

        await admin.storage.from("payment-proofs").remove([storagePath]);

        uploadedPath = null;

        return jsonResponse(
          "Unable to save payment proof. Please try again.",
          500,
        );
      }

      uploadedPath = null;

      const previousPath = proofData[0].previous_storage_path;

      // Delete the old file only after the new proof is saved.
      if (previousPath && previousPath !== storagePath) {
        const { error: removeError } = await admin.storage
          .from("payment-proofs")
          .remove([previousPath]);

        if (removeError) {
          console.error("Old payment proof cleanup failed:", removeError);
        }
      }

      return Response.json({
        success: true,
        message: "Payment proof submitted successfully.",
      });
    } catch (error) {
      if (error instanceof RequestBodyTooLargeError) {
        return jsonResponse("Request is too large.", 413);
      }
      console.error("Payment proof function error:", error);

      if (uploadedPath) {
        await ctx.supabaseAdmin.storage
          .from("payment-proofs")
          .remove([uploadedPath]);
      }

      return jsonResponse("Something went wrong. Please try again.", 500);
    }
  }),
};
