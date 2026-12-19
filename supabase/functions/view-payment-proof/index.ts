import "@supabase/functions-js/edge-runtime.d.ts";
import { withSupabase } from "@supabase/server";

// =====================================================
// CONFIGURATION
// =====================================================

const ALLOWED_ORIGINS = [
  "http://localhost:5173",
  "https://letmetankher.shop",
  "https://www.letmetankher.shop",
];

const MAX_REQUEST_SIZE = 8 * 1024;
const BUCKET_NAME = "payment-proofs";
const SIGNED_URL_EXPIRY = 5 * 60;

const corsHeaders = (origin: string | null): HeadersInit => {
  const headers: Record<string, string> = {
    "Access-Control-Allow-Headers":
      "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    Vary: "Origin",
  };

  if (origin && ALLOWED_ORIGINS.includes(origin)) {
    headers["Access-Control-Allow-Origin"] = origin;
  }

  return headers;
};

// =====================================================
// RESPONSE HELPER
// =====================================================

function jsonResponse(
  body: Record<string, unknown>,
  status = 200,
  origin: string | null = null,
) {
  return Response.json(body, {
    status,
    headers: corsHeaders(origin),
  });
}

// =====================================================
// REQUEST SIZE PROTECTION
// =====================================================

class RequestTooLargeError extends Error {
  constructor() {
    super("Request body too large.");
  }
}

async function readLimitedBody(
  req: Request,
  maxBytes: number,
): Promise<string> {
  const reader = req.body?.getReader();

  if (!reader) return "";

  const chunks: Uint8Array[] = [];
  let totalBytes = 0;

  while (true) {
    const { done, value } = await reader.read();

    if (done) break;

    totalBytes += value.byteLength;

    if (totalBytes > maxBytes) {
      await reader.cancel();
      throw new RequestTooLargeError();
    }

    chunks.push(value);
  }

  const result = new Uint8Array(totalBytes);
  let offset = 0;

  for (const chunk of chunks) {
    result.set(chunk, offset);
    offset += chunk.length;
  }

  return new TextDecoder().decode(result);
}

// =====================================================
// HASHING
// =====================================================

async function hashText(value: string): Promise<string> {
  const encoded = new TextEncoder().encode(value);
  const hash = await crypto.subtle.digest("SHA-256", encoded);

  return Array.from(new Uint8Array(hash))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

async function hmacHash(value: string, secret: string): Promise<string> {
  const encoder = new TextEncoder();

  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    {
      name: "HMAC",
      hash: "SHA-256",
    },
    false,
    ["sign"],
  );

  const signature = await crypto.subtle.sign(
    "HMAC",
    key,
    encoder.encode(value),
  );

  return Array.from(new Uint8Array(signature))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

// =====================================================
// CONSTANT-TIME COMPARISON
// =====================================================

function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;

  let difference = 0;

  for (let i = 0; i < a.length; i++) {
    difference |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }

  return difference === 0;
}

// =====================================================
// UUID VALIDATION
// =====================================================

function isUuid(value: unknown): value is string {
  return (
    typeof value === "string" &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
      value,
    )
  );
}

// =====================================================
// VIEW PAYMENT PROOF EDGE FUNCTION
// =====================================================

export default {
  fetch: withSupabase({ auth: ["user", "publishable"] }, async (req, ctx) => {
    const origin = req.headers.get("origin");

    // Reject unapproved browser origins.
    if (origin && !ALLOWED_ORIGINS.includes(origin)) {
      return jsonResponse(
        { success: false, message: "Origin not allowed." },
        403,
      );
    }

    // Handle CORS preflight.
    if (req.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: corsHeaders(origin),
      });
    }

    if (req.method !== "POST") {
      return jsonResponse(
        { success: false, message: "Method not allowed." },
        405,
        origin,
      );
    }

    try {
      // =============================================
      // IDENTIFY ACCESS MODE
      // =============================================

      let userId: string | null = null;

      if (ctx.authMode === "user") {
        if (!isUuid(ctx.userClaims?.id)) {
          return jsonResponse(
            { success: false, message: "Invalid user session." },
            401,
            origin,
          );
        }

        userId = ctx.userClaims.id;
      }

      // =============================================
      // READ AND VALIDATE REQUEST
      // =============================================

      const contentLength = req.headers.get("content-length");

      if (
        contentLength !== null &&
        (!/^\d+$/.test(contentLength) ||
          Number(contentLength) > MAX_REQUEST_SIZE)
      ) {
        return jsonResponse(
          { success: false, message: "Request is too large." },
          413,
          origin,
        );
      }

      let body: unknown;

      try {
        const rawBody = await readLimitedBody(req, MAX_REQUEST_SIZE);
        body = JSON.parse(rawBody);
      } catch (error) {
        if (error instanceof RequestTooLargeError) {
          return jsonResponse(
            { success: false, message: "Request is too large." },
            413,
            origin,
          );
        }

        return jsonResponse(
          { success: false, message: "Invalid JSON request." },
          400,
          origin,
        );
      }

      if (!body || typeof body !== "object" || Array.isArray(body)) {
        return jsonResponse(
          { success: false, message: "Invalid request." },
          400,
          origin,
        );
      }

      const { orderNumber, trackingCode } = body as {
        orderNumber?: unknown;
        trackingCode?: unknown;
      };

      if (typeof orderNumber !== "string") {
        return jsonResponse(
          { success: false, message: "Order Number is required." },
          400,
          origin,
        );
      }

      const cleanOrderNumber = orderNumber.trim().toUpperCase();

      if (
        cleanOrderNumber.length < 4 ||
        cleanOrderNumber.length > 60 ||
        !/^[A-Z0-9-]+$/.test(cleanOrderNumber)
      ) {
        return jsonResponse(
          { success: false, message: "Invalid Order Number." },
          400,
          origin,
        );
      }

      // Tracking-code access works for both logged-in and guest customers.
      const useTrackingCode =
        typeof trackingCode === "string" && trackingCode.trim().length > 0;

      let cleanTrackingCode = "";

      if (useTrackingCode) {
        cleanTrackingCode = trackingCode.trim().toLowerCase();

        if (!/^[a-f0-9]{64}$/.test(cleanTrackingCode)) {
          return jsonResponse(
            {
              success: false,
              message: "Invalid Order Number or Tracking Code.",
            },
            400,
            origin,
          );
        }
      } else if (userId === null) {
        return jsonResponse(
          {
            success: false,
            message: "Order Number and Tracking Code are required.",
          },
          400,
          origin,
        );
      }
      // =============================================
      // IP ADDRESS RATE LIMIT
      // =============================================

      const clientIp = req.headers.get("cf-connecting-ip");
      const ipSecret = Deno.env.get("TRACK_ORDER_IP_SECRET");

      if (!clientIp || !ipSecret) {
        console.error("IP rate-limit configuration unavailable.");

        return jsonResponse(
          {
            success: false,
            message: "Payment proof viewing is temporarily unavailable.",
          },
          503,
          origin,
        );
      }

      const ipHash = await hmacHash(clientIp, ipSecret);

      const { data: ipAttempts, error: ipRateLimitError } =
        await ctx.supabaseAdmin.rpc("consume_track_order_ip_attempt", {
          p_ip_hash: ipHash,
        });

      if (ipRateLimitError || typeof ipAttempts !== "number") {
        console.error("IP rate-limit error:", ipRateLimitError);

        return jsonResponse(
          {
            success: false,
            message: "Payment proof viewing is temporarily unavailable.",
          },
          503,
          origin,
        );
      }

      if (ipAttempts > 30) {
        return jsonResponse(
          {
            success: false,
            message: "Too many attempts. Please try again in 15 minutes.",
          },
          429,
          origin,
        );
      }

      // =============================================
      // ORDER-NUMBER RATE LIMIT
      // =============================================

      const orderNumberHash = await hashText(cleanOrderNumber);

      const { data: attempts, error: rateLimitError } =
        await ctx.supabaseAdmin.rpc("consume_track_order_attempt", {
          p_order_number_hash: orderNumberHash,
        });

      if (rateLimitError || typeof attempts !== "number") {
        console.error("Order rate-limit error:", rateLimitError);

        return jsonResponse(
          {
            success: false,
            message: "Payment proof viewing is temporarily unavailable.",
          },
          503,
          origin,
        );
      }

      if (attempts > 5) {
        return jsonResponse(
          {
            success: false,
            message: "Too many attempts. Please try again in 15 minutes.",
          },
          429,
          origin,
        );
      }

      // =============================================
      // FIND ORDER
      // =============================================

      let orderQuery = ctx.supabaseAdmin
        .from("orders")
        .select("id, tracking_code_hash, user_id")
        .eq("order_number", cleanOrderNumber);

      // Without a tracking code, restrict access to the signed-in
      // customer's own orders.
      if (!useTrackingCode && userId !== null) {
        orderQuery = orderQuery.eq("user_id", userId);
      }

      const { data: order, error: orderError } = await orderQuery.maybeSingle();

      if (orderError) {
        console.error("Order lookup error:", orderError);

        return jsonResponse(
          {
            success: false,
            message: "Unable to retrieve this order right now.",
          },
          500,
          origin,
        );
      }

      if (!order) {
        return jsonResponse(
          {
            success: false,
            message: "Order not found or access denied.",
          },
          404,
          origin,
        );
      }

      // =============================================
      // VERIFY GUEST TRACKING CODE
      // =============================================

      if (useTrackingCode) {
        const submittedHash = await hashText(cleanTrackingCode);

        if (
          typeof order.tracking_code_hash !== "string" ||
          !constantTimeEqual(
            submittedHash,
            order.tracking_code_hash.toLowerCase(),
          )
        ) {
          return jsonResponse(
            {
              success: false,
              message: "Invalid Order Number or Tracking Code.",
            },
            404,
            origin,
          );
        }
      }

      // =============================================
      // FIND PAYMENT PROOF
      // =============================================

      const { data: proof, error: proofError } = await ctx.supabaseAdmin
        .from("payment_proofs")
        .select("storage_path, status, created_at")
        .eq("order_id", order.id)
        .maybeSingle();

      if (proofError) {
        console.error("Payment proof lookup error:", proofError);

        return jsonResponse(
          {
            success: false,
            message: "Unable to retrieve payment proof.",
          },
          500,
          origin,
        );
      }

      if (!proof) {
        return jsonResponse(
          {
            success: false,
            message: "No payment proof has been uploaded for this order.",
          },
          404,
          origin,
        );
      }

      // =============================================
      // CREATE SHORT-LIVED SIGNED URL
      // =============================================

      const { data: signedUrlData, error: signedUrlError } =
        await ctx.supabaseAdmin.storage
          .from(BUCKET_NAME)
          .createSignedUrl(proof.storage_path, SIGNED_URL_EXPIRY);

      if (signedUrlError || !signedUrlData?.signedUrl) {
        console.error("Signed URL error:", signedUrlError);

        return jsonResponse(
          {
            success: false,
            message: "Unable to display payment proof.",
          },
          500,
          origin,
        );
      }

      // =============================================
      // RETURN CUSTOMER-SAFE INFORMATION
      // =============================================

      return jsonResponse(
        {
          success: true,
          signedUrl: signedUrlData.signedUrl,
          status: proof.status,
          createdAt: proof.created_at,
          expiresIn: SIGNED_URL_EXPIRY,
        },
        200,
        origin,
      );
    } catch (error) {
      console.error("View payment proof error:", error);

      return jsonResponse(
        {
          success: false,
          message: "Something went wrong. Please try again later.",
        },
        500,
        origin,
      );
    }
  }),
};
