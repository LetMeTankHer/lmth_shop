import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Plus,
  Pencil,
  RefreshCw,
  CreditCard,
  Upload,
  ImagePlus,
  X,
  Power,
  Trash2,
} from "lucide-react";
import { supabase } from "../../lib/supabase";

const emptyForm = {
  code: "",
  name: "",
  account_name: "",
  account_number: "",
  instructions: "",
  sort_order: 0,
  is_active: true,
};

function AdminPaymentMethods() {
  const { t } = useTranslation();
  const [methods, setMethods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const [imageFile, setImageFile] = useState(null);
  const [localPreview, setLocalPreview] = useState("");
  const [imageRemoved, setImageRemoved] = useState(false);

  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    if (!imageFile) {
      setLocalPreview("");
      return;
    }

    const previewUrl = URL.createObjectURL(imageFile);
    setLocalPreview(previewUrl);

    return () => URL.revokeObjectURL(previewUrl);
  }, [imageFile]);

  async function loadMethods() {
    try {
      setLoading(true);
      setError("");

      const { data, error } = await supabase
        .from("payment_methods")
        .select("*")
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: false });

      if (error) throw error;

      setMethods(data || []);
    } catch (err) {
      console.error("Failed to load payment methods:", err);
      setError(err.message || "Unable to load payment methods.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadMethods();
  }, []);

  function openAddModal() {
    setEditingId(null);
    setForm({ ...emptyForm });
    setImageFile(null);
    setImageRemoved(false);
    setError("");
    setModalOpen(true);
  }

  function openEditModal(method) {
    setEditingId(method.id);

    setForm({
      code: method.code || "",
      name: method.name || "",
      account_name: method.account_name || "",
      account_number: method.account_number || "",
      instructions: method.instructions || "",
      sort_order: method.sort_order ?? 0,
      is_active: method.is_active,
    });

    setImageFile(null);
    setImageRemoved(false);
    setError("");
    setModalOpen(true);
  }

  function closeModal() {
    if (saving) return;

    setModalOpen(false);
    setEditingId(null);
    setForm({ ...emptyForm });
    setImageFile(null);
    setImageRemoved(false);
    setError("");
  }

  function handleChange(event) {
    const { name, value, type, checked } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  }

  function handleImageChange(event) {
    const file = event.target.files?.[0];

    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      setError("Please select a JPG, PNG, or WebP image.");
      event.target.value = "";
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setError("Image size must be 2 MB or less.");
      event.target.value = "";
      return;
    }

    setError("");
    setImageFile(file);
    setImageRemoved(false);
  }

  async function uploadImage() {
    if (!imageFile) return null;

    const extension = imageFile.name.split(".").pop().toLowerCase();
    const filePath = `payment-methods/${crypto.randomUUID()}.${extension}`;

    const { error } = await supabase.storage
      .from("payment-method-images")
      .upload(filePath, imageFile, {
        cacheControl: "3600",
        upsert: false,
        contentType: imageFile.type,
      });

    if (error) throw error;

    return filePath;
  }

  async function handleSave(event) {
    event.preventDefault();

    if (!form.code.trim() || !form.name.trim()) {
      setError("Payment code and name are required.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setNotice("");

      let imagePath = null;

      if (imageFile) {
        imagePath = await uploadImage();
      } else if (!imageRemoved && editingId) {
        const existing = methods.find((item) => item.id === editingId);
        imagePath = existing?.qr_image_path || null;
      }

      const payload = {
        code: form.code.trim().toUpperCase(),
        name: form.name.trim(),
        account_name: form.account_name.trim() || null,
        account_number: form.account_number.trim() || null,
        instructions: form.instructions.trim() || null,
        qr_image_path: imagePath,
        sort_order: Number(form.sort_order) || 0,
        is_active: form.is_active,
        updated_at: new Date().toISOString(),
      };

      let result;

      if (editingId) {
        result = await supabase
          .from("payment_methods")
          .update(payload)
          .eq("id", editingId);
      } else {
        result = await supabase.from("payment_methods").insert(payload);
      }

      if (result.error) throw result.error;

      closeModal();
      setNotice(
        editingId
          ? "Payment method updated successfully."
          : "Payment method added successfully.",
      );

      await loadMethods();
    } catch (err) {
      console.error("Payment method save failed:", err);
      setError(err.message || "Unable to save payment method.");
    } finally {
      setSaving(false);
    }
  }

  async function toggleActive(method) {
    try {
      setError("");
      setNotice("");

      const { error } = await supabase
        .from("payment_methods")
        .update({
          is_active: !method.is_active,
          updated_at: new Date().toISOString(),
        })
        .eq("id", method.id);

      if (error) throw error;

      setNotice(
        `${method.name} ${
          method.is_active ? "deactivated" : "activated"
        } successfully.`,
      );

      await loadMethods();
    } catch (err) {
      console.error("Payment method status update failed:", err);
      setError(err.message || "Unable to update payment method.");
    }
  }

  function getImageUrl(path) {
    if (!path) return null;

    const { data } = supabase.storage
      .from("payment-method-images")
      .getPublicUrl(path);

    return data.publicUrl;
  }

  const previewUrl = imageFile
    ? localPreview
    : !imageRemoved && editingId
      ? getImageUrl(
          methods.find((item) => item.id === editingId)?.qr_image_path,
        )
      : null;

  return (
    <div className="space-y-6">
      {/* Page heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-black text-content">{t("admin.paymentMethods.title")}</h1>
          <p className="mt-1 text-sm text-muted">
            Manage customer payment accounts and QR codes.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={loadMethods}
            disabled={loading}
            className="btn-secondary flex items-center justify-center gap-2"
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>

          <button
            type="button"
            onClick={openAddModal}
            className="btn-primary flex items-center justify-center gap-2"
          >
            <Plus size={18} />
            Add Payment Method
          </button>
        </div>
      </div>

      {/* Messages */}
      {notice && (
        <div className="rounded-xl border border-green-500/30 bg-green-500/10 p-4 text-sm text-green-600 dark:text-green-400">
          {notice}
        </div>
      )}

      {error && !modalOpen && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-500">
          {error}
        </div>
      )}

      {/* Summary */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="card">
          <p className="text-sm text-muted">{t("admin.paymentMethods.total")}</p>
          <p className="mt-2 text-3xl font-black text-content">
            {methods.length}
          </p>
        </div>

        <div className="card">
          <p className="text-sm text-muted">{t("admin.paymentMethods.active")}</p>
          <p className="mt-2 text-3xl font-black text-green-500">
            {methods.filter((item) => item.is_active).length}
          </p>
        </div>

        <div className="card">
          <p className="text-sm text-muted">{t("admin.paymentMethods.inactive")}</p>
          <p className="mt-2 text-3xl font-black text-muted">
            {methods.filter((item) => !item.is_active).length}
          </p>
        </div>
      </div>

      {/* Payment methods list */}
      <div className="space-y-4">
        {loading ? (
          <div className="card py-12 text-center text-muted">
            Loading payment methods...
          </div>
        ) : methods.length === 0 ? (
          <div className="card flex flex-col items-center py-14 text-center">
            <CreditCard size={42} className="mb-4 text-muted" />
            <h3 className="font-bold text-content">{t("admin.paymentMethods.empty")}</h3>
            <p className="mt-2 text-sm text-muted">
              Add your first payment method to get started.
            </p>
          </div>
        ) : (
          methods.map((method) => (
            <div
              key={method.id}
              className="card flex flex-col gap-5 sm:flex-row sm:items-center"
            >
              {/* QR image */}
              <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-surface-secondary">
                {method.qr_image_path ? (
                  <img
                    src={getImageUrl(method.qr_image_path)}
                    alt={`${method.name} QR code`}
                    className="h-full w-full object-contain"
                  />
                ) : (
                  <CreditCard size={32} className="text-brand" />
                )}
              </div>

              {/* Details */}
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-lg font-bold text-content">
                    {method.name}
                  </h3>

                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                      method.is_active
                        ? "bg-green-500/10 text-green-500"
                        : "bg-surface-secondary text-muted"
                    }`}
                  >
                    {method.is_active ? "Active" : "Inactive"}
                  </span>
                </div>

                <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-muted">
                  {method.code}
                </p>

                <p className="mt-2 text-sm text-content">
                  {method.account_name || "No account name"}
                </p>

                <p className="text-sm text-muted">
                  {method.account_number || "No account number"}
                </p>

                <p className="mt-2 text-xs text-muted">
                  Display order: {method.sort_order}
                </p>
              </div>

              {/* Actions */}
              <div className="flex shrink-0 gap-2">
                <button
                  type="button"
                  onClick={() => openEditModal(method)}
                  className="btn-secondary flex items-center gap-2"
                >
                  <Pencil size={15} />
                  Edit
                </button>

                <button
                  type="button"
                  onClick={() => toggleActive(method)}
                  className={`flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold transition ${
                    method.is_active
                      ? "border border-red-500/30 text-red-500 hover:bg-red-500/10"
                      : "border border-green-500/30 text-green-500 hover:bg-green-500/10"
                  }`}
                >
                  <Power size={15} />
                  {method.is_active ? "Disable" : "Enable"}
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add / Edit modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/60 p-4 backdrop-blur-sm">
          <div className="my-auto w-full max-w-2xl rounded-2xl border border-border bg-surface p-5 shadow-2xl sm:p-7">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-black text-content">
                  {editingId ? "Edit Payment Method" : "Add Payment Method"}
                </h2>
                <p className="mt-1 text-sm text-muted">
                  Configure payment account information.
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                disabled={saving}
                className="rounded-lg p-2 text-muted transition hover:bg-surface-secondary hover:text-content"
              >
                <X size={21} />
              </button>
            </div>

            {error && (
              <div className="mb-5 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-500">
                {error}
              </div>
            )}

            <form onSubmit={handleSave} className="space-y-5">
              {/* Code and name */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-content">
                    Payment Code *
                  </label>
                  <input
                    name="code"
                    value={form.code}
                    onChange={handleChange}
                    placeholder="KBZPAY"
                    required
                    className="input-field w-full"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-content">
                    Payment Name *
                  </label>
                  <input
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="KBZPay"
                    required
                    className="input-field w-full"
                  />
                </div>
              </div>

              {/* Account details */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-content">
                    Account Name
                  </label>
                  <input
                    name="account_name"
                    value={form.account_name}
                    onChange={handleChange}
                  placeholder={t("admin.paymentMethods.accountHolder")}
                    className="input-field w-full"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-content">
                    Account Number
                  </label>
                  <input
                    name="account_number"
                    value={form.account_number}
                    onChange={handleChange}
                    placeholder="09xxxxxxxxx"
                    className="input-field w-full"
                  />
                </div>
              </div>

              {/* Instructions */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-content">
                  Payment Instructions
                </label>
                <textarea
                  name="instructions"
                  value={form.instructions}
                  onChange={handleChange}
                  rows={3}
                  placeholder={t("admin.paymentMethods.instructions")}
                  className="input-field w-full resize-y"
                />
              </div>

              {/* QR image */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-content">
                  QR Code Image
                </label>

                <div className="rounded-xl border border-dashed border-border bg-surface-secondary p-4">
                  {previewUrl ? (
                    <div className="flex flex-col items-center gap-3">
                      <img
                        src={previewUrl}
                        alt="Payment QR preview"
                        className="max-h-48 max-w-full rounded-lg object-contain"
                      />

                      <button
                        type="button"
                        onClick={() => {
                          setImageFile(null);
                          setImageRemoved(true);
                        }}
                        className="flex items-center gap-2 text-sm font-semibold text-red-500"
                      >
                        <Trash2 size={15} />
                        Remove QR image
                      </button>
                    </div>
                  ) : (
                    <label className="flex cursor-pointer flex-col items-center py-5 text-center">
                      <ImagePlus size={34} className="mb-3 text-brand" />
                      <span className="text-sm font-semibold text-content">
                        Upload QR code
                      </span>
                      <span className="mt-1 text-xs text-muted">
                        JPG, PNG or WebP · Maximum 2 MB
                      </span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handleImageChange}
                        className="hidden"
                      />
                    </label>
                  )}

                  {previewUrl && (
                    <label className="mt-4 flex cursor-pointer items-center justify-center gap-2 text-sm font-semibold text-brand">
                      <Upload size={16} />
                      Choose another image
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handleImageChange}
                        className="hidden"
                      />
                    </label>
                  )}
                </div>
              </div>

              {/* Order and status */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-content">
                    Display Order
                  </label>
                  <input
                    type="number"
                    name="sort_order"
                    value={form.sort_order}
                    onChange={handleChange}
                    min="0"
                    className="input-field w-full"
                  />
                </div>

                <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-border p-4">
                  <input
                    type="checkbox"
                    name="is_active"
                    checked={form.is_active}
                    onChange={handleChange}
                    className="h-4 w-4 accent-cyan-500"
                  />
                  <span>
                    <span className="block text-sm font-semibold text-content">
                      Active
                    </span>
                    <span className="text-xs text-muted">
                      Available to customers
                    </span>
                  </span>
                </label>
              </div>

              {/* Buttons */}
              <div className="flex flex-col-reverse gap-3 border-t border-border pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="btn-secondary"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="btn-primary flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {saving ? (
                    <>
                      <RefreshCw size={16} className="animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Plus size={17} />
                      {editingId ? "Save Changes" : "Add Payment Method"}
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminPaymentMethods;
