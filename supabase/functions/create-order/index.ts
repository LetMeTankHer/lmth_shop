import { withSupabase } from "@supabase/server";
import { readLimitedBody, RequestBodyTooLargeError } from "../_shared/request-body.ts";

const MAX_REQUEST_SIZE = 8 * 1024;

const jsonResponse = (data: unknown, status = 200) =>
  Response.json(data, { status });

const isUuid = (value: unknown): value is string =>
  typeof value === "string" &&
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);

const toHex = (bytes: Uint8Array) =>
  Array.from(bytes)
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");

const hashText = async (value: string) => {
  const encoded = new TextEncoder().encode(value);
  const hash = await crypto.subtle.digest("SHA-256", encoded);

  return toHex(new Uint8Array(hash));
};

// Derive a stable private tracking code.
// The secret never leaves the server.
const createTrackingCode = async (idempotencyKey: string, secret: string) => {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );

  const signature = await crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(idempotencyKey),
  );

  return toHex(new Uint8Array(signature));
};

export default {
  fetch: withSupabase({ auth: ["user", "publishable"] }, async (req, ctx) => {
    if (req.method !== "POST") {
      return jsonResponse({ error: "Method not allowed." }, 405);
    }

    try {
      // Identify the customer using the verified Supabase session.
      // Guest checkout continues to use NULL.
      let userId: string | null = null;

      if (ctx.authMode === "user") {
        if (!isUuid(ctx.userClaims?.id)) {
          return jsonResponse({ error: "Invalid user session." }, 401);
        }

        userId = ctx.userClaims.id;
      }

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

      const {
        productId,
        paymentMethodId,
        idempotencyKey,
        gameName,
        playerId,
        serverId,
        contactDetail,
      } = body as Record<string, unknown>;

      // Validate checkout information.
      if (
        !isUuid(productId) ||
        !isUuid(paymentMethodId) ||
        !isUuid(idempotencyKey) ||
        typeof gameName !== "string" ||
        typeof playerId !== "string" ||
        typeof serverId !== "string" ||
        !gameName.trim() ||
        !playerId.trim() ||
        !serverId.trim() ||
        gameName.length > 100 ||
        playerId.length > 50 ||
        serverId.length > 20 ||
        (contactDetail != null &&
          (typeof contactDetail !== "string" || contactDetail.length > 255))
      ) {
        return jsonResponse(
          { error: "Please check your order information." },
          400,
        );
      }

      const trackingSecret = Deno.env.get("TRACKING_CODE_SECRET");

      if (!trackingSecret) {
        console.error("Tracking code secret is missing.");

        return jsonResponse({ error: "Server configuration error." }, 500);
      }

      const cleanGameName = gameName.trim();
      const cleanPlayerId = playerId.trim();
      const cleanServerId = serverId.trim();
      const cleanContact =
        typeof contactDetail === "string" ? contactDetail.trim() || null : null;

      const quantity = 1;

      // Create a consistent fingerprint of the submitted details.
      const requestData = JSON.stringify([
        productId,
        paymentMethodId,
        cleanGameName,
        cleanPlayerId,
        cleanServerId,
        cleanContact,
        quantity,
      ]);

      const requestHash = await hashText(requestData);

      // The same idempotency key always produces the same
      // private tracking code.
      const trackingCode = await createTrackingCode(
        idempotencyKey,
        trackingSecret,
      );

      const trackingCodeHash = await hashText(trackingCode);

      const datePart = new Date()
        .toISOString()
        .slice(0, 10)
        .replaceAll("-", "");

      const orderNumber = `LMTH-${datePart}-${crypto.randomUUID().toUpperCase()}`;

      // Use the server-provided admin client.
      const { data, error } = await ctx.supabaseAdmin.rpc(
        "create_order_secure",
        {
          p_order_number: orderNumber,
          p_tracking_code_hash: trackingCodeHash,
          p_user_id: userId,
          p_game_name: cleanGameName,
          p_player_id: cleanPlayerId,
          p_server_id: cleanServerId,
          p_contact_info: cleanContact,
          p_payment_method_id: paymentMethodId,
          p_product_id: productId,
          p_quantity: quantity,
          p_idempotency_key: idempotencyKey,
          p_request_hash: requestHash,
        },
      );

      if (error) {
        console.error("Order creation failed:", error.message);

        return jsonResponse(
          { error: "Unable to create your order. Please try again." },
          400,
        );
      }

      const createdOrder = Array.isArray(data) ? data[0] : data;

      if (!createdOrder?.order_id) {
        console.error("Order creation returned no order ID.");

        return jsonResponse({ error: "Unable to confirm your order." }, 500);
      }

      return jsonResponse({
        success: true,
        orderId: createdOrder.order_id,
        orderNumber: createdOrder.order_number,
        trackingCode,
        wasReused: createdOrder.was_reused,
      });
    } catch (error) {
      console.error("Unexpected create-order error:", error);

      return jsonResponse(
        { error: "Something went wrong. Please try again." },
        500,
      );
    }
  }),
};
