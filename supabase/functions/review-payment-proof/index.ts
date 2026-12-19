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
      // 1. Verify authenticated user
      const userId = ctx.userClaims?.id;

      if (!userId) {
        return jsonResponse({ error: "Authentication required." }, 401);
      }

      // 2. Parse request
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

      const { proofId, decision, rejectionReason } = body as {
        proofId?: unknown;
        decision?: unknown;
        rejectionReason?: unknown;
      };

      if (!isUuid(proofId)) {
        return jsonResponse({ error: "Invalid payment proof ID." }, 400);
      }

      if (decision !== "approved" && decision !== "rejected") {
        return jsonResponse({ error: "Invalid review decision." }, 400);
      }

      if (
        rejectionReason !== undefined &&
        rejectionReason !== null &&
        typeof rejectionReason !== "string"
      ) {
        return jsonResponse({ error: "Invalid rejection reason." }, 400);
      }

      const reason =
        typeof rejectionReason === "string" ? rejectionReason.trim() : "";

      if (decision === "rejected" && !reason) {
        return jsonResponse(
          { error: "Please provide a reason for rejection." },
          400,
        );
      }

      if (reason.length > 500) {
        return jsonResponse(
          { error: "Rejection reason must be 500 characters or fewer." },
          400,
        );
      }

      const admin = ctx.supabaseAdmin;

      // 3. Verify active admin using trusted user identity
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
          { error: "You do not have permission to review payments." },
          403,
        );
      }

      // 4. Call secure SQL function
      const { data, error } = await admin.rpc("review_payment_proof_secure", {
        p_proof_id: proofId,
        p_decision: decision,
        p_rejection_reason: decision === "rejected" ? reason : null,
        p_reviewer_id: userId,
      });

      if (error) {
        console.error("Payment review failed:", error);

        return jsonResponse(
          { error: error.message || "Unable to review payment." },
          400,
        );
      }

      return jsonResponse({
        success: true,
        review: data?.[0] ?? null,
      });
    } catch (error) {
      console.error("Review payment proof error:", error);

      return jsonResponse(
        { error: "Something went wrong. Please try again." },
        500,
      );
    }
  }),
};
