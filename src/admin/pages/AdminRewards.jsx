import { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Award, Plus, Pencil, RefreshCw, Search, X } from "lucide-react";
import { supabase } from "../../lib/supabase";

const emptyForm = {
  name: "",
  description: "",
  points_cost: "",
  product_id: "",
  sort_order: "0",
  is_active: true,
};

export default function AdminRewards() {
  const { t } = useTranslation();
  const [rewards, setRewards] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingReward, setEditingReward] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    const [rewardsResult, productsResult] = await Promise.all([
      supabase.from("rewards").select("*").order("sort_order").order("created_at", { ascending: false }),
      supabase.from("products").select("id, name, is_active").order("name"),
    ]);
    if (rewardsResult.error) setError(rewardsResult.error.message);
    else setRewards(rewardsResult.data || []);
    if (productsResult.error) setError((current) => current || productsResult.error.message);
    else setProducts(productsResult.data || []);
    setLoading(false);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => { void loadData(); }, 0);
    return () => clearTimeout(timer);
  }, [loadData]);

  const openCreate = () => {
    setEditingReward(null);
    setForm({ ...emptyForm });
    setError("");
    setSuccess("");
    setModalOpen(true);
  };

  const openEdit = (reward) => {
    setEditingReward(reward);
    setForm({
      name: reward.name || "",
      description: reward.description || "",
      points_cost: String(reward.points_cost ?? ""),
      product_id: reward.product_id || "",
      sort_order: String(reward.sort_order ?? 0),
      is_active: Boolean(reward.is_active),
    });
    setError("");
    setSuccess("");
    setModalOpen(true);
  };

  const saveReward = async (event) => {
    event.preventDefault();
    const name = form.name.trim();
    const pointsCost = Number(form.points_cost);
    const sortOrder = Number(form.sort_order);
    if (!name) return setError(t("admin.rewardCatalog.nameRequired"));
    if (!Number.isInteger(pointsCost) || pointsCost <= 0) return setError(t("admin.rewardCatalog.pointsInvalid"));
    if (!Number.isInteger(sortOrder)) return setError(t("admin.rewardCatalog.sortInvalid"));

    setSaving(true);
    setError("");
    const rewardData = {
      name,
      description: form.description.trim() || null,
      points_cost: pointsCost,
      product_id: form.product_id || null,
      sort_order: sortOrder,
      is_active: form.is_active,
      updated_at: new Date().toISOString(),
    };
    const result = editingReward
      ? await supabase.from("rewards").update(rewardData).eq("id", editingReward.id)
      : await supabase.from("rewards").insert(rewardData);
    if (result.error) {
      setError(result.error.message);
    } else {
      setModalOpen(false);
      setSuccess(t(editingReward ? "admin.rewardCatalog.updated" : "admin.rewardCatalog.created"));
      await loadData();
    }
    setSaving(false);
  };

  const toggleActive = async (reward) => {
    setError("");
    setSuccess("");
    const { error: updateError } = await supabase
      .from("rewards")
      .update({ is_active: !reward.is_active, updated_at: new Date().toISOString() })
      .eq("id", reward.id);
    if (updateError) setError(updateError.message);
    else {
      setSuccess(t(reward.is_active ? "admin.rewardCatalog.deactivated" : "admin.rewardCatalog.activated"));
      await loadData();
    }
  };

  const filteredRewards = rewards.filter((reward) =>
    `${reward.name} ${reward.description || ""}`.toLowerCase().includes(search.trim().toLowerCase()),
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-content">{t("admin.rewardCatalog.title")}</h1>
          <p className="mt-1 text-sm text-muted">{t("admin.rewardCatalog.description")}</p>
        </div>
        <div className="flex gap-2">
          <button onClick={loadData} disabled={loading} className="inline-flex items-center justify-center gap-2 rounded-lg border border-border px-4 py-2 text-sm font-medium hover:bg-surface-secondary disabled:opacity-50">
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} /> {t("admin.rewardCatalog.refresh")}
          </button>
          <button onClick={openCreate} className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white">
            <Plus size={16} /> {t("admin.rewardCatalog.add")}
          </button>
        </div>
      </div>

      <div className="relative max-w-xl">
        <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
        <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder={t("admin.rewardCatalog.search")} className="input-field w-full pl-10" />
      </div>

      {error && <p role="alert" className="rounded-lg bg-red-500/10 p-3 text-sm text-red-500">{error}</p>}
      {success && <p role="status" className="rounded-lg bg-green-500/10 p-3 text-sm text-green-600">{success}</p>}

      <div className="overflow-hidden rounded-xl border border-border bg-surface">
        {loading ? <p className="p-10 text-center text-sm text-muted">{t("admin.rewardCatalog.loading")}</p> : filteredRewards.length === 0 ? (
          <div className="p-10 text-center text-muted"><Award size={32} className="mx-auto mb-3" /><p>{t("admin.rewardCatalog.empty")}</p></div>
        ) : (
          <div className="divide-y divide-border">
            {filteredRewards.map((reward) => (
              <div key={reward.id} className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-semibold text-content">{reward.name}</h2>
                    <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${reward.is_active ? "bg-green-500/10 text-green-600" : "bg-gray-500/10 text-muted"}`}>
                      {t(reward.is_active ? "admin.rewardCatalog.active" : "admin.rewardCatalog.inactive")}
                    </span>
                  </div>
                  {reward.description && <p className="mt-1 text-sm text-muted">{reward.description}</p>}
                  <p className="mt-2 text-sm text-muted">
                    {Number(reward.points_cost).toLocaleString()} {t("admin.rewardCatalog.points")}
                    {reward.product_id && ` · ${products.find((product) => product.id === reward.product_id)?.name || t("admin.rewardCatalog.linkedProduct")}`}
                  </p>
                </div>
                <div className="flex shrink-0 gap-2">
                  <button onClick={() => openEdit(reward)} className="inline-flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm hover:bg-surface-secondary"><Pencil size={15} /> {t("admin.rewardCatalog.edit")}</button>
                  <button onClick={() => toggleActive(reward)} className="rounded-lg border border-border px-3 py-2 text-sm hover:bg-surface-secondary">
                    {t(reward.is_active ? "admin.rewardCatalog.deactivate" : "admin.rewardCatalog.activate")}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4">
          <form onSubmit={saveReward} className="max-h-[90vh] w-full max-w-xl space-y-4 overflow-y-auto rounded-2xl border border-border bg-surface p-5 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold">{t(editingReward ? "admin.rewardCatalog.editTitle" : "admin.rewardCatalog.addTitle")}</h2>
              <button type="button" disabled={saving} onClick={() => setModalOpen(false)} aria-label={t("admin.rewardCatalog.close")} className="rounded-lg p-2 text-muted hover:bg-surface-secondary"><X size={19} /></button>
            </div>
            {error && <p role="alert" className="rounded-lg bg-red-500/10 p-3 text-sm text-red-500">{error}</p>}
            <label className="block text-sm font-medium">{t("admin.rewardCatalog.name")}
              <input required maxLength={120} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input-field mt-2 w-full" />
            </label>
            <label className="block text-sm font-medium">{t("admin.rewardCatalog.rewardDescription")}
              <textarea rows={3} maxLength={1000} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="input-field mt-2 w-full resize-y" />
            </label>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-sm font-medium">{t("admin.rewardCatalog.pointsCost")}
                <input required type="number" min="1" step="1" value={form.points_cost} onChange={(e) => setForm({ ...form, points_cost: e.target.value })} className="input-field mt-2 w-full" />
              </label>
              <label className="block text-sm font-medium">{t("admin.rewardCatalog.sortOrder")}
                <input type="number" step="1" value={form.sort_order} onChange={(e) => setForm({ ...form, sort_order: e.target.value })} className="input-field mt-2 w-full" />
              </label>
            </div>
            <label className="block text-sm font-medium">{t("admin.rewardCatalog.product")}
              <select value={form.product_id} onChange={(e) => setForm({ ...form, product_id: e.target.value })} className="input-field mt-2 w-full">
                <option value="">{t("admin.rewardCatalog.noProduct")}</option>
                {products.map((product) => <option key={product.id} value={product.id}>{product.name}{product.is_active ? "" : ` (${t("admin.rewardCatalog.inactive")})`}</option>)}
              </select>
            </label>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.checked })} />{t("admin.rewardCatalog.active")}</label>
            <div className="flex justify-end gap-2 border-t border-border pt-4">
              <button type="button" disabled={saving} onClick={() => setModalOpen(false)} className="rounded-lg border border-border px-4 py-2 text-sm">{t("admin.rewardCatalog.cancel")}</button>
              <button type="submit" disabled={saving} className="rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">{t(saving ? "admin.rewardCatalog.saving" : "admin.rewardCatalog.save")}</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
