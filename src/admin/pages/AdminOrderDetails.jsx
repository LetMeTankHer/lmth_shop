import { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  RefreshCw,
  Package,
  UserRound,
  Gamepad2,
  CreditCard,
  ImageOff,
  AlertCircle,
  CheckCircle2,
  XCircle,
  CalendarDays,
  Clock,
  ClipboardList,
  Save,
  Truck,
  FileText,
} from "lucide-react";
import { supabase } from "../../lib/supabase";

function formatAmount(amount, currency = "MMK") {
  return `${new Intl.NumberFormat("en-US").format(Number(amount || 0))} ${currency}`;
}

function formatDate(date) {
  if (!date) return "—";

  return new Date(date).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function formatStatus(status) {
  return (status || "unknown").replaceAll("_", " ");
}

function StatusBadge({ status }) {
  const styles = {
    awaiting_payment: "status-pending",
    pending_verification: "status-pending",
    verified: "status-success",
    approved: "status-success",
    completed: "status-success",
    rejected: "status-danger",
    cancelled: "status-danger",
    processing: "status-pending",
    pending: "status-pending",
  };

  return (
    <span className={styles[status] || "status-pending"}>
      {formatStatus(status)}
    </span>
  );
}

function InfoItem({ label, value }) {
  const displayValue =
    value === null || value === undefined || value === "" ? "—" : value;

  return (
    <div>
      <p className="text-sm text-muted">{label}</p>
      <p className="mt-1 break-words font-medium">{displayValue}</p>
    </div>
  );
}

function AdminOrderDetails() {
  const { t } = useTranslation();
  const { id } = useParams();
  const navigate = useNavigate();

  const [order, setOrder] = useState(null);
  const [items, setItems] = useState([]);
  const [paymentProof, setPaymentProof] = useState(null);
  const [history, setHistory] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Payment review state
  const [reviewing, setReviewing] = useState(false);
  const [reviewError, setReviewError] = useState("");
  const [reviewSuccess, setReviewSuccess] = useState("");
  const [showRejectForm, setShowRejectForm] = useState(false);
  const [rejectionReason, setRejectionReason] = useState("");
  const [showApproveConfirm, setShowApproveConfirm] = useState(false);

  // Order management state
  const [adminNote, setAdminNote] = useState("");
  const [savingOrder, setSavingOrder] = useState(false);
  const [orderActionError, setOrderActionError] = useState("");
  const [orderActionSuccess, setOrderActionSuccess] = useState("");
  const [pendingStatus, setPendingStatus] = useState(null);

  // Load order details
  const fetchOrder = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const { data, error: functionError } = await supabase.functions.invoke(
        "get-admin-order",
        {
          body: { orderId: id },
        },
      );

      if (functionError) {
        console.error("Get order function error:", functionError);

        if (functionError.context instanceof Response) {
          const responseText = await functionError.context.clone().text();

          console.error("Server response:", responseText);
        }

        throw new Error(
          functionError.message || "Unable to load order details.",
        );
      }

      if (!data?.success) {
        throw new Error(data?.error || "Unable to load order details.");
      }

      setOrder(data.order);
      setItems(data.items || []);
      setPaymentProof(data.paymentProof || null);
      setHistory(data.history || []);
      setAdminNote(data.order?.admin_note || "");
    } catch (err) {
      console.error("Order details error:", err);
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchOrder();
  }, [fetchOrder]);

  // Review payment proof
  async function handleReview(decision) {
    if (!paymentProof?.id || reviewing) return;

    const reason = rejectionReason.trim();

    if (decision === "rejected" && !reason) {
      setReviewError("Please enter a reason for rejecting this payment.");
      return;
    }

    if (decision === "rejected" && reason.length > 500) {
      setReviewError("Rejection reason must be 500 characters or fewer.");
      return;
    }

    setReviewing(true);
    setReviewError("");
    setReviewSuccess("");

    try {
      const { data, error: functionError } = await supabase.functions.invoke(
        "review-payment-proof",
        {
          body: {
            proofId: paymentProof.id,
            decision,
            rejectionReason: decision === "rejected" ? reason : null,
          },
        },
      );

      if (functionError) {
        console.error("Payment review function error:", functionError);

        if (functionError.context instanceof Response) {
          const responseText = await functionError.context.clone().text();

          console.error("Payment review server response:", responseText);
        }

        throw new Error(functionError.message || "Unable to review payment.");
      }

      if (!data?.success) {
        throw new Error(data?.error || "Unable to review payment.");
      }

      setReviewSuccess(
        decision === "approved"
          ? "Payment approved successfully."
          : "Payment rejected successfully.",
      );

      setShowRejectForm(false);
      setShowApproveConfirm(false);
      setRejectionReason("");

      await fetchOrder();
    } catch (err) {
      console.error("Payment review error:", err);
      setReviewError(err.message || "Something went wrong.");
    } finally {
      setReviewing(false);
    }
  }

  // Update order status or admin note
  async function handleOrderUpdate(newStatus, actionType = "status") {
    if (!order || savingOrder) return;

    const note = adminNote.trim();

    if (note.length > 2000) {
      setOrderActionError("Admin note must be 2000 characters or fewer.");
      return;
    }

    setSavingOrder(true);
    setOrderActionError("");
    setOrderActionSuccess("");

    try {
      const { data, error: functionError } = await supabase.functions.invoke(
        "manage-order",
        {
          body: {
            orderId: order.id,
            newStatus,
            adminNote: note || null,
          },
        },
      );

      if (functionError) {
        console.error("Manage order function error:", functionError);

        if (functionError.context instanceof Response) {
          const responseText = await functionError.context.clone().text();

          console.error("Manage order server response:", responseText);
        }

        throw new Error(functionError.message || "Unable to update order.");
      }

      if (!data?.success) {
        throw new Error(data?.error || "Unable to update order.");
      }

      setPendingStatus(null);

      setOrderActionSuccess(
        actionType === "note"
          ? "Admin note saved successfully."
          : `Order status updated to ${formatStatus(newStatus)}.`,
      );

      await fetchOrder();
    } catch (err) {
      console.error("Order update error:", err);
      setOrderActionError(err.message || "Something went wrong.");
    } finally {
      setSavingOrder(false);
    }
  }

  // Loading screen
  if (loading) {
    return (
      <div className="flex min-h-64 items-center justify-center">
        <div className="text-center">
          <RefreshCw className="mx-auto animate-spin text-brand" size={30} />
          <p className="mt-3 text-muted">{t("admin.orderDetails.loading")}</p>
        </div>
      </div>
    );
  }

  // Error screen
  if (error) {
    return (
      <div className="space-y-5">
        <button
          onClick={() => navigate("/admin/orders")}
          className="btn-secondary"
        >
          <ArrowLeft size={18} />
          Back to Orders
        </button>

        <div className="card p-6 text-center">
          <AlertCircle className="mx-auto text-red-500" size={36} />

          <h2 className="mt-3 text-lg font-bold">{t("admin.orderDetails.loadError")}</h2>

          <p className="mt-2 text-muted">{error}</p>

          <button onClick={fetchOrder} className="btn-primary mt-5">
            <RefreshCw size={17} />
            Try Again
          </button>
        </div>
      </div>
    );
  }

  if (!order) return null;

  const canReviewPayment =
    paymentProof?.status === "pending" &&
    order.payment_status === "pending_verification";

  const canStartProcessing =
    order.order_status === "pending" && order.payment_status === "verified";

  const canCompleteOrder =
    order.order_status === "processing" && order.payment_status === "verified";

  const noteChanged = adminNote !== (order.admin_note || "");

  return (
    <div className="space-y-6">
      {/* Page heading */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate("/admin/orders")}
            className="btn-secondary"
            aria-label={t("admin.orderDetails.back")}
          >
            <ArrowLeft size={18} />
          </button>

          <div>
            <h1 className="text-2xl font-bold">{t("admin.orderDetails.title")}</h1>

            <p className="mt-1 text-sm text-muted">{order.order_number}</p>
          </div>
        </div>

        <button
          onClick={fetchOrder}
          className="btn-secondary"
          disabled={savingOrder || reviewing}
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      {/* Order status overview */}
      <div className="card flex flex-wrap items-center justify-between gap-4 p-5">
        <div>
          <p className="text-sm text-muted">{t("admin.orderDetails.orderStatus")}</p>
          <div className="mt-2">
            <StatusBadge status={order.order_status} />
          </div>
        </div>

        <div>
          <p className="text-sm text-muted">{t("admin.orderDetails.paymentStatus")}</p>
          <div className="mt-2">
            <StatusBadge status={order.payment_status} />
          </div>
        </div>

        <div>
          <p className="text-sm text-muted">{t("admin.orderDetails.orderDate")}</p>
          <p className="mt-2 font-medium">{formatDate(order.created_at)}</p>
        </div>
      </div>

      {/* Order management */}
      <section className="card space-y-5 p-5">
        <div className="flex items-center gap-2">
          <Truck className="text-brand" size={21} />
          <div>
            <h2 className="text-lg font-bold">{t("admin.orderDetails.management")}</h2>
            <p className="text-sm text-muted">
              Manage fulfillment after payment verification.
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-border bg-surface-secondary p-4">
          <p className="text-sm text-muted">{t("admin.orderDetails.currentStatus")}</p>
          <div className="mt-2">
            <StatusBadge status={order.order_status} />
          </div>

          {order.payment_status !== "verified" &&
            order.order_status !== "completed" && (
              <p className="mt-3 text-sm text-muted">
                Payment must be verified before this order can move into
                fulfillment.
              </p>
            )}

          {canStartProcessing && (
            <div className="mt-4">
              <button
                type="button"
                onClick={() => {
                  setOrderActionError("");
                  setOrderActionSuccess("");
                  setPendingStatus("processing");
                }}
                disabled={savingOrder}
                className="btn-primary flex items-center gap-2"
              >
                <Truck size={17} />
                Start Processing
              </button>
            </div>
          )}

          {canCompleteOrder && (
            <div className="mt-4">
              <button
                type="button"
                onClick={() => {
                  setOrderActionError("");
                  setOrderActionSuccess("");
                  setPendingStatus("completed");
                }}
                disabled={savingOrder}
                className="btn-primary flex items-center gap-2"
              >
                <CheckCircle2 size={17} />
                Mark as Completed
              </button>
            </div>
          )}

          {order.order_status === "completed" && (
            <p className="mt-3 text-sm text-emerald-500">
              This order has been marked as completed.
            </p>
          )}

          {order.order_status === "cancelled" && (
            <p className="mt-3 text-sm text-red-500">
              This order has been cancelled.
            </p>
          )}
        </div>

        {/* Admin note editor */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <FileText size={19} className="text-brand" />
            <h3 className="font-semibold">{t("admin.orderDetails.internalNote")}</h3>
          </div>

          <p className="text-sm text-muted">
            This note is for administrators. It is not a message to the
            customer.
          </p>

          <textarea
            value={adminNote}
            onChange={(event) => setAdminNote(event.target.value)}
            maxLength={2000}
            rows={4}
            placeholder={t("admin.orderDetails.notePlaceholder")}
            className="input-field w-full resize-y"
            disabled={savingOrder}
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-muted">
              {adminNote.length}/2000 characters
            </p>

            <button
              type="button"
              onClick={() => handleOrderUpdate(order.order_status, "note")}
              disabled={
                savingOrder ||
                (!noteChanged && adminNote.trim() === (order.admin_note || ""))
              }
              className="btn-primary flex items-center gap-2 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {savingOrder ? (
                <RefreshCw size={17} className="animate-spin" />
              ) : (
                <Save size={17} />
              )}
              {savingOrder ? "Saving..." : "Save Admin Note"}
            </button>
          </div>
        </div>

        {orderActionError && (
          <div className="rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-500">
            {orderActionError}
          </div>
        )}

        {orderActionSuccess && (
          <div className="flex items-center gap-2 rounded-lg border border-emerald-500/20 bg-emerald-500/10 p-3 text-sm text-emerald-500">
            <CheckCircle2 size={18} />
            {orderActionSuccess}
          </div>
        )}
      </section>

      {/* Customer and game information */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="card p-5">
          <div className="mb-5 flex items-center gap-2">
            <UserRound className="text-brand" size={20} />
            <h2 className="text-lg font-bold">{t("admin.orderDetails.customerInfo")}</h2>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <InfoItem label="Contact Information" value={order.contact_info} />

            <InfoItem label="Customer Note" value={order.customer_note} />
          </div>
        </section>

        <section className="card p-5">
          <div className="mb-5 flex items-center gap-2">
            <Gamepad2 className="text-brand" size={20} />
            <h2 className="text-lg font-bold">{t("admin.orderDetails.gameInfo")}</h2>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <InfoItem label="Game" value={order.game_name} />
            <InfoItem label="Player ID" value={order.player_id} />
            <InfoItem label="Server ID" value={order.server_id} />

            <InfoItem
              label="Total Diamonds"
              value={`${Number(order.total_diamonds).toLocaleString()} Diamonds`}
            />
          </div>
        </section>
      </div>

      {/* Purchased packages */}
      <section className="card overflow-hidden">
        <div className="flex items-center gap-2 border-b border-border p-5">
          <Package className="text-brand" size={20} />
          <h2 className="text-lg font-bold">Purchased Packages</h2>
        </div>

        {items.length === 0 ? (
          <p className="p-5 text-muted">No order items found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-surface-secondary text-muted">
                <tr>
                  <th className="p-4">Package</th>
                  <th className="p-4">Diamonds</th>
                  <th className="p-4">Quantity</th>
                  <th className="p-4">Unit Price</th>
                  <th className="p-4 text-right">Total</th>
                </tr>
              </thead>

              <tbody>
                {items.map((item) => (
                  <tr key={item.id} className="border-t border-border">
                    <td className="p-4 font-medium">{item.product_name}</td>

                    <td className="p-4">
                      {Number(item.diamond_amount).toLocaleString()}
                    </td>

                    <td className="p-4">{item.quantity}</td>

                    <td className="p-4">
                      {formatAmount(item.unit_price, order.currency)}
                    </td>

                    <td className="p-4 text-right font-semibold">
                      {formatAmount(item.line_total, order.currency)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="space-y-2 border-t border-border p-5">
          <div className="flex justify-between text-sm">
            <span className="text-muted">Subtotal</span>
            <span>{formatAmount(order.subtotal, order.currency)}</span>
          </div>

          <div className="flex justify-between text-lg font-bold">
            <span>Total Amount</span>
            <span className="text-brand">
              {formatAmount(order.total_amount, order.currency)}
            </span>
          </div>
        </div>
      </section>

      {/* Payment information */}
      <section className="card p-5">
        <div className="mb-5 flex items-center gap-2">
          <CreditCard className="text-brand" size={20} />
          <h2 className="text-lg font-bold">Payment Information</h2>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <InfoItem label="Payment Method" value={order.payment_method_name} />

          <InfoItem
            label="Payment Status"
            value={formatStatus(order.payment_status)}
          />
        </div>

        <div className="mt-6 border-t border-border pt-5">
          <h3 className="mb-3 font-semibold">Payment Screenshot</h3>

          {!paymentProof ? (
            <div className="rounded-xl border border-dashed border-border p-8 text-center">
              <ImageOff className="mx-auto text-muted" size={32} />

              <p className="mt-2 text-muted">
                No payment screenshot uploaded yet.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-medium">{paymentProof.originalFilename}</p>

                  <p className="mt-1 text-sm text-muted">
                    {paymentProof.mimeType}
                    {paymentProof.fileSize
                      ? ` · ${(paymentProof.fileSize / 1024).toFixed(1)} KB`
                      : ""}
                  </p>
                </div>

                <StatusBadge status={paymentProof.status} />
              </div>

              <a
                href={paymentProof.signedUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block"
              >
                <img
                  src={paymentProof.signedUrl}
                  alt="Customer payment proof"
                  className="max-h-[500px] max-w-full rounded-xl border border-border object-contain"
                />
              </a>

              {paymentProof.rejectionReason && (
                <p className="text-sm text-red-500">
                  Rejection reason: {paymentProof.rejectionReason}
                </p>
              )}

              {/* Payment review actions */}
              {canReviewPayment && (
                <div className="space-y-4 rounded-xl border border-border bg-surface-secondary p-4">
                  <div>
                    <h3 className="font-semibold">Review Customer Payment</h3>

                    <p className="mt-1 text-sm text-muted">
                      Verify the actual payment in your payment account before
                      approving this screenshot.
                    </p>
                  </div>

                  {reviewError && (
                    <div className="rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-500">
                      {reviewError}
                    </div>
                  )}

                  {showRejectForm && (
                    <div className="space-y-2">
                      <label
                        htmlFor="rejection-reason"
                        className="block text-sm font-semibold"
                      >
                        Reason for rejection
                      </label>

                      <textarea
                        id="rejection-reason"
                        value={rejectionReason}
                        onChange={(event) =>
                          setRejectionReason(event.target.value)
                        }
                        maxLength={500}
                        rows={3}
                        placeholder="Explain why this payment proof is being rejected..."
                        className="input-field w-full resize-y"
                        disabled={reviewing}
                      />

                      <p className="text-right text-xs text-muted">
                        {rejectionReason.length}/500
                      </p>
                    </div>
                  )}

                  <div className="flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setReviewError("");
                        setShowApproveConfirm(true);
                      }}
                      disabled={reviewing}
                      className="btn-primary flex items-center gap-2 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <CheckCircle2 size={17} />
                      Approve Payment
                    </button>

                    {!showRejectForm ? (
                      <button
                        type="button"
                        onClick={() => {
                          setReviewError("");
                          setShowRejectForm(true);
                        }}
                        disabled={reviewing}
                        className="btn-danger flex items-center gap-2 disabled:opacity-50"
                      >
                        <XCircle size={17} />
                        Reject Payment
                      </button>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => handleReview("rejected")}
                          disabled={reviewing || !rejectionReason.trim()}
                          className="btn-danger flex items-center gap-2 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {reviewing ? (
                            <RefreshCw size={17} className="animate-spin" />
                          ) : (
                            <XCircle size={17} />
                          )}

                          {reviewing ? "Processing..." : "Confirm Rejection"}
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setShowRejectForm(false);
                            setRejectionReason("");
                            setReviewError("");
                          }}
                          disabled={reviewing}
                          className="btn-secondary"
                        >
                          Cancel
                        </button>
                      </>
                    )}
                  </div>
                </div>
              )}

              {reviewSuccess && (
                <div className="flex items-center gap-2 rounded-lg border border-emerald-500/20 bg-emerald-500/10 p-3 text-sm text-emerald-500">
                  <CheckCircle2 size={18} />
                  {reviewSuccess}
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Order status history */}
      <section className="card p-5">
        <div className="mb-5 flex items-center gap-2">
          <ClipboardList className="text-brand" size={21} />
          <div>
            <h2 className="text-lg font-bold">Order Status History</h2>
            <p className="text-sm text-muted">
              A record of order fulfillment status changes.
            </p>
          </div>
        </div>

        {history.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border p-6 text-center">
            <Clock className="mx-auto text-muted" size={30} />
            <p className="mt-2 text-sm text-muted">
              No status changes recorded yet.
            </p>
          </div>
        ) : (
          <div className="space-y-0">
            {history.map((entry, index) => (
              <div
                key={entry.id}
                className="relative flex gap-4 pb-6 last:pb-0"
              >
                <div className="flex flex-col items-center">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand/10 text-brand">
                    <Clock size={17} />
                  </div>

                  {index !== history.length - 1 && (
                    <div className="mt-2 w-px flex-1 bg-border" />
                  )}
                </div>

                <div className="min-w-0 flex-1 pb-1">
                  <div className="flex flex-wrap items-center gap-2">
                    {entry.previous_status ? (
                      <>
                        <StatusBadge status={entry.previous_status} />
                        <span className="text-muted">→</span>
                      </>
                    ) : (
                      <span className="text-sm text-muted">Initial status</span>
                    )}

                    <StatusBadge status={entry.new_status} />
                  </div>

                  <p className="mt-2 text-sm text-muted">
                    {formatDate(entry.created_at)}
                  </p>

                  <p className="mt-1 text-xs text-muted">
                    Changed by: {entry.changed_by ? "Admin" : "System"}
                  </p>

                  {entry.note && (
                    <div className="mt-3 rounded-lg bg-surface-secondary p-3 text-sm">
                      <p className="mb-1 text-xs font-semibold text-muted">
                        Note
                      </p>
                      <p className="whitespace-pre-wrap break-words">
                        {entry.note}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Additional information */}
      <section className="card p-5">
        <div className="mb-4 flex items-center gap-2">
          <CalendarDays className="text-brand" size={20} />
          <h2 className="text-lg font-bold">Additional Information</h2>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <InfoItem
            label="Completed At"
            value={formatDate(order.completed_at)}
          />

          <InfoItem
            label="Loyalty Points Awarded"
            value={order.points_awarded}
          />

          <InfoItem label="Admin Note" value={order.admin_note} />

          <InfoItem label="Last Updated" value={formatDate(order.updated_at)} />
        </div>
      </section>

      {/* Status change confirmation modal */}
      {pendingStatus && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          onClick={() => {
            if (!savingOrder) setPendingStatus(null);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="status-modal-title"
            className="w-full max-w-md rounded-2xl border border-border bg-surface p-6 shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-cyan-500/10 text-brand">
              {pendingStatus === "completed" ? (
                <CheckCircle2 size={30} />
              ) : (
                <Truck size={30} />
              )}
            </div>

            <h2
              id="status-modal-title"
              className="mt-4 text-center text-xl font-bold"
            >
              {pendingStatus === "completed"
                ? "Complete This Order?"
                : "Start Processing Order?"}
            </h2>

            <p className="mt-3 text-center text-sm leading-6 text-muted">
              {pendingStatus === "completed"
                ? "Confirm that the diamond order has actually been fulfilled for the customer before marking it as completed."
                : "Are you ready to start fulfilling this order? This will change its status to processing."}
            </p>

            {orderActionError && (
              <div className="mt-4 rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-500">
                {orderActionError}
              </div>
            )}

            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row">
              <button
                type="button"
                onClick={() => {
                  setPendingStatus(null);
                  setOrderActionError("");
                }}
                disabled={savingOrder}
                className="btn-secondary flex-1 justify-center"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={() => handleOrderUpdate(pendingStatus)}
                disabled={savingOrder}
                className="btn-primary flex-1 justify-center disabled:cursor-not-allowed disabled:opacity-50"
              >
                {savingOrder ? (
                  <RefreshCw size={17} className="animate-spin" />
                ) : (
                  <CheckCircle2 size={17} />
                )}

                {savingOrder
                  ? "Updating..."
                  : pendingStatus === "completed"
                    ? "Confirm Completion"
                    : "Confirm Processing"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Payment approval confirmation modal */}
      {showApproveConfirm && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          onClick={() => {
            if (!reviewing) setShowApproveConfirm(false);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="approve-modal-title"
            className="w-full max-w-md rounded-2xl border border-border bg-surface p-6 shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-cyan-500/10 text-brand">
              <CheckCircle2 size={30} />
            </div>

            <h2
              id="approve-modal-title"
              className="mt-4 text-center text-xl font-bold"
            >
              Confirm Payment Approval
            </h2>

            <p className="mt-3 text-center text-sm leading-6 text-muted">
              Have you verified the actual payment in your payment account?
              Approving this payment will mark the payment as verified.
            </p>

            {reviewError && (
              <div className="mt-4 rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-500">
                {reviewError}
              </div>
            )}

            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row">
              <button
                type="button"
                onClick={() => {
                  setShowApproveConfirm(false);
                  setReviewError("");
                }}
                disabled={reviewing}
                className="btn-secondary flex-1 justify-center"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={() => handleReview("approved")}
                disabled={reviewing}
                className="btn-primary flex-1 justify-center disabled:cursor-not-allowed disabled:opacity-50"
              >
                {reviewing ? (
                  <RefreshCw size={17} className="animate-spin" />
                ) : (
                  <CheckCircle2 size={17} />
                )}

                {reviewing ? "Approving..." : "Confirm Approval"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminOrderDetails;
