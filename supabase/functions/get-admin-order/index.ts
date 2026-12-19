import "@supabase/functions-js/edge-runtime.d.ts";
import { withSupabase } from "@supabase/server";
import { readLimitedBody, RequestBodyTooLargeError } from "../_shared/request-body.ts";

const MAX_REQUEST_SIZE = 8 * 1024;

function jsonResponse(data: unknown, status = 200) {
  return Response.json(data, { status });
}

function isUuid(value: unknown): value is string {
  return (
    typeof value === "string" &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      value,
    )
  );
}

export default {
  fetch: withSupabase({ auth: "user" }, async (req, ctx) => {
    if (req.method !== "POST") {
      return jsonResponse({ error: "Method not allowed." }, 405);
    }

    try {
      // 1. Verify the authenticated user
      const userId = ctx.userClaims?.id;

      if (!userId) {
        return jsonResponse({ error: "Authentication required." }, 401);
      }

      // 2. Validate the requested order ID
      let body: unknown;

      try {
        const rawBody = await readLimitedBody(req, MAX_REQUEST_SIZE);
        body = JSON.parse(new TextDecoder().decode(rawBody));
      } catch (error) {
        if (error instanceof RequestBodyTooLargeError) {
          return jsonResponse({ error: "Request is too large." }, 413);
        }
        return jsonResponse({ error: "Invalid request body." }, 400);
      }

      if (!body || typeof body !== "object" || Array.isArray(body)) {
        return jsonResponse({ error: "Invalid request." }, 400);
      }

      const { orderId } = body as { orderId?: unknown };

      if (!isUuid(orderId)) {
        return jsonResponse({ error: "Invalid order ID." }, 400);
      }

      const admin = ctx.supabaseAdmin;

      // 3. Verify the user is an active admin
      const { data: adminUser, error: adminError } = await admin
        .from("admin_users")
        .select("user_id, role")
        .eq("user_id", userId)
        .eq("is_active", true)
        .maybeSingle();

      if (adminError) {
        console.error("Admin verification failed:", adminError);

        return jsonResponse({ error: "Unable to verify admin access." }, 500);
      }

      if (!adminUser) {
        return jsonResponse(
          { error: "You do not have permission to access this order." },
          403,
        );
      }

      // 4. Retrieve the order
      const { data: order, error: orderError } = await admin
        .from("orders")
        .select(
          `
          id,
          order_number,
          game_name,
          player_id,
          server_id,
          contact_info,
          payment_method_name,
          total_diamonds,
          subtotal,
          total_amount,
          currency,
          payment_status,
          order_status,
          customer_note,
          admin_note,
          points_awarded,
          created_at,
          updated_at,
          completed_at
        `,
        )
        .eq("id", orderId)
        .maybeSingle();

      if (orderError) {
        console.error("Order retrieval failed:", orderError);

        return jsonResponse(
          { error: "Unable to retrieve order details." },
          500,
        );
      }

      if (!order) {
        return jsonResponse({ error: "Order not found." }, 404);
      }

      // 5. Retrieve purchased packages
      const { data: items, error: itemsError } = await admin
        .from("order_items")
        .select(
          `
          id,
          product_id,
          product_name,
          product_sku,
          diamond_amount,
          quantity,
          unit_price,
          line_total,
          created_at
        `,
        )
        .eq("order_id", orderId)
        .order("created_at", { ascending: true });

      if (itemsError) {
        console.error("Order items retrieval failed:", itemsError);

        return jsonResponse(
          { error: "Unable to retrieve purchased packages." },
          500,
        );
      }

      // 6. Retrieve order status history
      const { data: history, error: historyError } = await admin
        .from("order_status_history")
        .select(
          `
          id,
          previous_status,
          new_status,
          note,
          changed_by,
          created_at
        `,
        )
        .eq("order_id", orderId)
        .order("created_at", { ascending: true });

      if (historyError) {
        console.error("Order history retrieval failed:", historyError);

        return jsonResponse(
          { error: "Unable to retrieve order status history." },
          500,
        );
      }

      // 7. Retrieve payment proof metadata
      const { data: proof, error: proofError } = await admin
        .from("payment_proofs")
        .select(
          `
          id,
          storage_path,
          original_filename,
          mime_type,
          file_size,
          status,
          reviewed_at,
          rejection_reason,
          created_at
        `,
        )
        .eq("order_id", orderId)
        .maybeSingle();

      if (proofError) {
        console.error("Payment proof retrieval failed:", proofError);

        return jsonResponse(
          { error: "Unable to retrieve payment proof." },
          500,
        );
      }

      // 8. Generate a temporary URL for the private screenshot
      let paymentProof = null;

      if (proof) {
        const { data: signedUrlData, error: signedUrlError } =
          await admin.storage
            .from("payment-proofs")
            .createSignedUrl(proof.storage_path, 300);

        if (signedUrlError) {
          console.error("Signed URL creation failed:", signedUrlError);

          return jsonResponse(
            { error: "Unable to access payment screenshot." },
            500,
          );
        }

        paymentProof = {
          id: proof.id,
          originalFilename: proof.original_filename,
          mimeType: proof.mime_type,
          fileSize: proof.file_size,
          status: proof.status,
          reviewedAt: proof.reviewed_at,
          rejectionReason: proof.rejection_reason,
          createdAt: proof.created_at,
          signedUrl: signedUrlData.signedUrl,
        };
      }

      // 9. Return the order details and history
      return jsonResponse({
        success: true,
        order,
        items: items || [],
        paymentProof,
        history: history || [],
      });
    } catch (error) {
      console.error("Get admin order error:", error);

      return jsonResponse(
        { error: "Something went wrong. Please try again." },
        500,
      );
    }
  }),
};
