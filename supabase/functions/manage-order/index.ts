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
      // Get the authenticated user's ID from the verified session
      const userId = ctx.userClaims?.id;

      if (!userId) {
        return jsonResponse({ error: "Authentication required." }, 401);
      }

      // Parse request body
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

      const { orderId, newStatus, adminNote } = body as {
        orderId?: unknown;
        newStatus?: unknown;
        adminNote?: unknown;
      };

      if (!isUuid(orderId)) {
        return jsonResponse({ error: "Invalid order ID." }, 400);
      }

      const allowedStatuses = [
        "pending",
        "processing",
        "completed",
        "cancelled",
      ];

      if (
        typeof newStatus !== "string" ||
        !allowedStatuses.includes(newStatus)
      ) {
        return jsonResponse({ error: "Invalid order status." }, 400);
      }

      if (
        adminNote !== undefined &&
        adminNote !== null &&
        typeof adminNote !== "string"
      ) {
        return jsonResponse({ error: "Invalid admin note." }, 400);
      }

      const note = typeof adminNote === "string" ? adminNote.trim() : null;

      if (note && note.length > 2000) {
        return jsonResponse(
          { error: "Admin note must be 2000 characters or fewer." },
          400,
        );
      }

      // Verify that the authenticated user is an active admin
      const admin = ctx.supabaseAdmin;

      const { data: adminUser, error: adminError } = await admin
        .from("admin_users")
        .select("user_id")
        .eq("user_id", userId)
        .eq("is_active", true)
        .maybeSingle();

      if (adminError) {
        console.error("Admin verification failed:", adminError);

        return jsonResponse({ error: "Unable to verify admin access." }, 500);
      }

      if (!adminUser) {
        return jsonResponse(
          { error: "You do not have permission to manage orders." },
          403,
        );
      }

      // Call the secure database function
      const { data, error } = await admin.rpc("manage_order_secure", {
        p_order_id: orderId,
        p_new_status: newStatus,
        p_admin_note: note,
        p_reviewer_id: userId,
      });

      if (error) {
        console.error("Order management failed:", error);

        return jsonResponse(
          { error: error.message || "Unable to update order." },
          400,
        );
      }

      return jsonResponse({
        success: true,
        result: data?.[0] ?? null,
      });
    } catch (error) {
      console.error("Manage order error:", error);

      return jsonResponse(
        { error: "Something went wrong. Please try again." },
        500,
      );
    }
  }),
};
