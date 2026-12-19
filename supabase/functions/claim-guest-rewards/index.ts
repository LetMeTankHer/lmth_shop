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
// CLAIM GUEST REWARDS
// =====================================================

export default {
  fetch: withSupabase({ auth: ["user"] }, async (req, ctx) => {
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
      // VERIFY CUSTOMER SESSION
      // =============================================

      const userId = ctx.userClaims?.id;

      if (!isUuid(userId)) {
        return jsonResponse(
          { success: false, message: "Invalid user session." },
          401,
          origin,
        );
      }

      // =============================================
      // READ REQUEST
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
            message: "Reward claiming is temporarily unavailable.",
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
            message: "Reward claiming is temporarily unavailable.",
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
            message: "Reward claiming is temporarily unavailable.",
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
      // FIND GUEST ORDER
      // =============================================

      const { data: order, error: orderError } = await ctx.supabaseAdmin
        .from("orders")
        .select("id, tracking_code_hash")
        .eq("order_number", cleanOrderNumber)
        .is("user_id", null)
        .maybeSingle();

      if (orderError) {
        console.error("Order lookup error:", orderError);

        return jsonResponse(
          {
            success: false,
            message: "Unable to process this claim right now.",
          },
          500,
          origin,
        );
      }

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
      // CLAIM REWARDS ATOMICALLY
      // =============================================

      const { data: claimData, error: claimError } =
        await ctx.supabaseAdmin.rpc("claim_guest_rewards_secure", {
          p_order_id: order.id,
          p_user_id: userId,
        });

      if (claimError) {
        console.error("Guest reward claim error:", claimError);

        if (claimError.code === "23505") {
          return jsonResponse(
            {
              success: false,
              message: "Rewards for this order have already been claimed.",
            },
            409,
            origin,
          );
        }

        if (claimError.code === "22023" || claimError.code === "P0002") {
          return jsonResponse(
            {
              success: false,
              message: "This order is not eligible for reward claiming.",
            },
            400,
            origin,
          );
        }

        return jsonResponse(
          {
            success: false,
            message: "Unable to claim rewards right now.",
          },
          500,
          origin,
        );
      }

      const result = Array.isArray(claimData) ? claimData[0] : claimData;

      if (!result || typeof result.points_credited !== "number") {
        console.error("Unexpected claim response:", claimData);

        return jsonResponse(
          {
            success: false,
            message: "Unable to confirm the reward claim.",
          },
          500,
          origin,
        );
      }

      // =============================================
      // SUCCESS
      // =============================================

      return jsonResponse(
        {
          success: true,
          message: "Guest order rewards claimed successfully!",
          pointsCredited: result.points_credited,
        },
        200,
        origin,
      );
    } catch (error) {
      console.error("Claim guest rewards error:", error);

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
