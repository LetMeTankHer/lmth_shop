import "@supabase/functions-js/edge-runtime.d.ts";
import { withSupabase } from "@supabase/server";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function jsonResponse(body: Record<string, unknown>, status = 200) {
  return Response.json(body, {
    status,
    headers: corsHeaders,
  });
}

async function hashText(value: string): Promise<string> {
  const encoded = new TextEncoder().encode(value);
  const hash = await crypto.subtle.digest("SHA-256", encoded);

  return Array.from(new Uint8Array(hash))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;

  let difference = 0;

  for (let i = 0; i < a.length; i++) {
    difference |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }

  return difference === 0;
}

export default {
  fetch: withSupabase({ auth: "publishable" }, async (req, ctx) => {
    // Handle browser CORS preflight.
    if (req.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: corsHeaders,
      });
    }

    if (req.method !== "POST") {
      return jsonResponse(
        { success: false, message: "Method not allowed." },
        405,
      );
    }

    try {
      const body = await req.json();

      if (!body || typeof body !== "object" || Array.isArray(body)) {
        return jsonResponse(
          { success: false, message: "Invalid request." },
          400,
        );
      }

      const { orderNumber, trackingCode } = body as {
        orderNumber?: unknown;
        trackingCode?: unknown;
      };

      if (typeof orderNumber !== "string" || typeof trackingCode !== "string") {
        return jsonResponse(
          {
            success: false,
            message: "Order Number and Tracking Code are required.",
          },
          400,
        );
      }

      const cleanOrderNumber = orderNumber.trim().toUpperCase();
      const cleanTrackingCode = trackingCode.trim().toLowerCase();

      // Validate request format.
      if (
        cleanOrderNumber.length < 4 ||
        cleanOrderNumber.length > 60 ||
        !/^[A-Z0-9-]+$/.test(cleanOrderNumber) ||
        !/^[a-f0-9]{64}$/.test(cleanTrackingCode)
      ) {
        return jsonResponse(
          {
            success: false,
            message: "Invalid Order Number or Tracking Code.",
          },
          400,
        );
      }

      // Hash the order number for the rate-limit key.
      const orderNumberHash = await hashText(cleanOrderNumber);

      const { data: attempts, error: rateLimitError } =
        await ctx.supabaseAdmin.rpc("consume_track_order_attempt", {
          p_order_number_hash: orderNumberHash,
        });

      if (rateLimitError) {
        console.error("Tracking rate-limit error:", rateLimitError);

        return jsonResponse(
          {
            success: false,
            message:
              "Tracking is temporarily unavailable. Please try again later.",
          },
          503,
        );
      }

      if (typeof attempts !== "number") {
        console.error("Unexpected rate-limit result:", attempts);

        return jsonResponse(
          {
            success: false,
            message:
              "Tracking is temporarily unavailable. Please try again later.",
          },
          503,
        );
      }

      if (attempts > 5) {
        return jsonResponse(
          {
            success: false,
            message: "Too many attempts. Please try again in 15 minutes.",
          },
          429,
        );
      }

      // Find the order.
      const { data: order, error: orderError } = await ctx.supabaseAdmin
        .from("orders")
        .select(
          `
              id,
              order_number,
              tracking_code_hash,
              game_name,
              player_id,
              server_id,
              total_diamonds,
              total_amount,
              currency,
              payment_status,
              order_status,
              payment_method_name,
              created_at,
              updated_at,
              completed_at
            `,
        )
        .eq("order_number", cleanOrderNumber)
        .maybeSingle();

      if (orderError) {
        console.error("Tracking order lookup error:", orderError);

        return jsonResponse(
          {
            success: false,
            message: "Unable to retrieve this order right now.",
          },
          500,
        );
      }

      // Use the same error for unknown orders and invalid codes.
      if (!order) {
        return jsonResponse(
          {
            success: false,
            message: "Invalid Order Number or Tracking Code.",
          },
          404,
        );
      }

      // Verify the submitted Tracking Code.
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
        );
      }

      // Retrieve customer-visible order items and history.
      const [itemsResult, historyResult] = await Promise.all([
        ctx.supabaseAdmin
          .from("order_items")
          .select(
            `
              product_name,
              product_sku,
              diamond_amount,
              quantity,
              unit_price,
              line_total
            `,
          )
          .eq("order_id", order.id)
          .order("product_name", { ascending: true }),

        ctx.supabaseAdmin
          .from("order_status_history")
          .select("new_status, created_at")
          .eq("order_id", order.id)
          .order("created_at", { ascending: true }),
      ]);

      if (itemsResult.error || historyResult.error) {
        console.error(
          "Tracking details error:",
          itemsResult.error || historyResult.error,
        );

        return jsonResponse(
          {
            success: false,
            message: "Unable to retrieve order details right now.",
          },
          500,
        );
      }

      // Return only customer-safe information.
      return jsonResponse({
        success: true,
        order: {
          orderNumber: order.order_number,
          gameName: order.game_name,
          playerId: order.player_id,
          serverId: order.server_id,
          totalDiamonds: order.total_diamonds,
          totalAmount: order.total_amount,
          currency: order.currency,
          paymentStatus: order.payment_status,
          orderStatus: order.order_status,
          paymentMethodName: order.payment_method_name,
          createdAt: order.created_at,
          updatedAt: order.updated_at,
          completedAt: order.completed_at,
        },
        items: itemsResult.data ?? [],
        history: historyResult.data ?? [],
      });
    } catch (error) {
      console.error("Track order error:", error);

      return jsonResponse(
        {
          success: false,
          message: "Something went wrong. Please try again later.",
        },
        500,
      );
    }
  }),
};
