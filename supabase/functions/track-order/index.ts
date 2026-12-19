import "@supabase/functions-js/edge-runtime.d.ts";
import { withSupabase } from "@supabase/server";

// =====================================================
// CONFIGURATION
// =====================================================

const ALLOWED_ORIGINS = [
  "http://localhost:5173",

  // Production domains.
  // Keep these when deploying the frontend.
  "https://letmetankher.shop",
  "https://www.letmetankher.shop",
];

const MAX_REQUEST_SIZE = 8 * 1024; // 8 KB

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

  if (!reader) {
    return "";
  }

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

// =====================================================
// IP ADDRESS HMAC HASHING
// =====================================================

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
// TRACK ORDER EDGE FUNCTION
// =====================================================

export default {
  fetch: withSupabase({ auth: "publishable" }, async (req, ctx) => {
    const origin = req.headers.get("origin");

    // Reject browser requests from unapproved origins.
    if (origin && !ALLOWED_ORIGINS.includes(origin)) {
      return jsonResponse(
        {
          success: false,
          message: "Origin not allowed.",
        },
        403,
      );
    }

    // Handle browser CORS preflight.
    if (req.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: corsHeaders(origin),
      });
    }

    if (req.method !== "POST") {
      return jsonResponse(
        {
          success: false,
          message: "Method not allowed.",
        },
        405,
        origin,
      );
    }

    try {
      // =============================================
      // READ AND VALIDATE REQUEST BODY
      // =============================================

      const contentLength = req.headers.get("content-length");

      if (
        contentLength !== null &&
        (!/^\d+$/.test(contentLength) ||
          Number(contentLength) > MAX_REQUEST_SIZE)
      ) {
        return jsonResponse(
          {
            success: false,
            message: "Request is too large.",
          },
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
            {
              success: false,
              message: "Request is too large.",
            },
            413,
            origin,
          );
        }

        return jsonResponse(
          {
            success: false,
            message: "Invalid JSON request.",
          },
          400,
          origin,
        );
      }

      if (!body || typeof body !== "object" || Array.isArray(body)) {
        return jsonResponse(
          {
            success: false,
            message: "Invalid request.",
          },
          400,
          origin,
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
          origin,
        );
      }

      const cleanOrderNumber = orderNumber.trim().toUpperCase();
      const cleanTrackingCode = trackingCode.trim().toLowerCase();

      // =============================================
      // VALIDATE INPUT FORMAT
      // =============================================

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
            message:
              "Tracking is temporarily unavailable. Please try again later.",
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

      if (ipRateLimitError) {
        console.error("IP rate-limit error:", ipRateLimitError);

        return jsonResponse(
          {
            success: false,
            message:
              "Tracking is temporarily unavailable. Please try again later.",
          },
          503,
          origin,
        );
      }

      if (typeof ipAttempts !== "number") {
        console.error("Unexpected IP rate-limit result:", ipAttempts);

        return jsonResponse(
          {
            success: false,
            message:
              "Tracking is temporarily unavailable. Please try again later.",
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

      if (rateLimitError) {
        console.error("Tracking rate-limit error:", rateLimitError);

        return jsonResponse(
          {
            success: false,
            message:
              "Tracking is temporarily unavailable. Please try again later.",
          },
          503,
          origin,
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
          origin,
        );
      }

      // Use the same error for unknown orders
      // and incorrect Tracking Codes.

      if (!order) {
        return jsonResponse(
          {
            success: false,
            message: "Invalid Order Number or Tracking Code.",
          },
          404,
          origin,
        );
      }

      // =============================================
      // VERIFY TRACKING CODE
      // =============================================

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

      // =============================================
      // FETCH ORDER ITEMS AND STATUS HISTORY
      // =============================================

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
          .order("product_name", {
            ascending: true,
          }),

        ctx.supabaseAdmin
          .from("order_status_history")
          .select("new_status, created_at")
          .eq("order_id", order.id)
          .order("created_at", {
            ascending: true,
          }),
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
          origin,
        );
      }

      // =============================================
      // RETURN CUSTOMER-SAFE INFORMATION
      // =============================================

      return jsonResponse(
        {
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
        },
        200,
        origin,
      );
    } catch (error) {
      console.error("Track order error:", error);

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
