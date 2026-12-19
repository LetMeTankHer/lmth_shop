import { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Plus,
  Search,
  Package,
  Pencil,
  Star,
  Eye,
  EyeOff,
  X,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  ImagePlus,
} from "lucide-react";
import { supabase } from "../../lib/supabase";

const emptyForm = {
  name: "",
  slug: "",
  sku: "",
  description: "",
  product_type: "diamond_package",
  diamond_amount: "",
  reward_points: "0",
  price: "",
  currency: "MMK",
  image_url: "",
  category_id: "",
  is_featured: false,
  is_active: true,
  sort_order: "0",
};

function createSlug(value) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function formatPrice(price, currency = "MMK") {
  return `${Number(price).toLocaleString("en-US")} ${currency}`;
}

function AdminProducts() {
  const { t } = useTranslation();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError("");

    const { data, error: fetchError } = await supabase
      .from("products")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false });

    if (fetchError) {
      console.error("Products loading failed:", fetchError);
      setError("Unable to load products.");
    } else {
      setProducts(data || []);
    }

    setLoading(false);
  }, []);

  const fetchCategories = useCallback(async () => {
    const { data, error: categoryError } = await supabase
      .from("categories")
      .select("id, name")
      .eq("is_active", true)
      .order("sort_order", { ascending: true });

    if (categoryError) {
      console.error("Categories loading failed:", categoryError);
      return;
    }

    setCategories(data || []);
  }, []);

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, [fetchProducts, fetchCategories]);

  function openAddModal() {
    setEditingProduct(null);
    setForm({ ...emptyForm });
    setImageFile(null);
    setImagePreview("");
    setError("");
    setSuccess("");
    setModalOpen(true);
  }

  function openEditModal(product) {
    setEditingProduct(product);

    setForm({
      name: product.name || "",
      slug: product.slug || "",
      sku: product.sku || "",
      description: product.description || "",
      product_type: product.product_type || "diamond_package",
      diamond_amount: product.diamond_amount ?? "",
      reward_points: String(product.reward_points ?? 0),
      price: product.price ?? "",
      currency: product.currency || "MMK",
      image_url: product.image_url || "",
      category_id: product.category_id || "",
      is_featured: product.is_featured,
      is_active: product.is_active,
      sort_order: String(product.sort_order ?? 0),
    });

    setImageFile(null);
    setImagePreview(product.image_url || "");
    setError("");
    setSuccess("");
    setModalOpen(true);
  }

  function updateField(field, value) {
    setForm((current) => ({
      ...current,
      [field]: value,
      ...(field === "name" && !editingProduct
        ? { slug: createSlug(value) }
        : {}),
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

    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must not exceed 5 MB.");
      event.target.value = "";
      return;
    }

    setError("");

    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  }

  function removeImage() {
    setImageFile(null);
    setImagePreview("");
    updateField("image_url", "");
  }

  async function handleSave(event) {
    event.preventDefault();

    setError("");
    setSuccess("");

    const name = form.name.trim();
    const slug = createSlug(form.slug);
    const price = Number(form.price);

    const diamondAmount =
      form.diamond_amount === "" ? null : Number(form.diamond_amount);
    const rewardPoints = Number(form.reward_points);

    const sortOrder = Number(form.sort_order);

    if (!name || !slug) {
      setError("Product name and slug are required.");
      return;
    }

    if (form.price === "" || !Number.isFinite(price) || price < 0) {
      setError("Please enter a valid product price.");
      return;
    }

    if (
      form.product_type === "diamond_package" &&
      (!Number.isInteger(diamondAmount) || diamondAmount <= 0)
    ) {
      setError("Diamond amount must be a positive whole number.");
      return;
    }

    if (
      diamondAmount !== null &&
      (!Number.isInteger(diamondAmount) || diamondAmount <= 0)
    ) {
      setError("Diamond amount must be a positive whole number.");
      return;
    }

    if (!Number.isInteger(rewardPoints) || rewardPoints < 0) {
      setError("Reward points must be a whole number of zero or more.");
      return;
    }

    if (!Number.isInteger(sortOrder)) {
      setError("Sort order must be a whole number.");
      return;
    }

    if (
      !imageFile &&
      form.image_url.trim() &&
      !/^https?:\/\/.+/i.test(form.image_url.trim())
    ) {
      setError("Image URL must start with http:// or https://.");
      return;
    }

    setSaving(true);

    let uploadedPath = null;

    try {
      let imageUrl = form.image_url.trim() || null;

      // Upload image to Supabase Storage
      if (imageFile) {
        const extension = {
          "image/jpeg": "jpg",
          "image/png": "png",
          "image/webp": "webp",
        }[imageFile.type];

        const filePath = `products/${crypto.randomUUID()}.${extension}`;

        const { error: uploadError } = await supabase.storage
          .from("product-images")
          .upload(filePath, imageFile, {
            cacheControl: "3600",
            upsert: false,
            contentType: imageFile.type,
          });

        if (uploadError) throw uploadError;

        uploadedPath = filePath;

        const { data: publicUrlData } = supabase.storage
          .from("product-images")
          .getPublicUrl(filePath);

        imageUrl = publicUrlData.publicUrl;
      }

      const productData = {
        name,
        slug,
        sku: form.sku.trim() || null,
        description: form.description.trim() || null,
        product_type: form.product_type,
        diamond_amount: diamondAmount,
        reward_points: rewardPoints,
        price,
        currency: form.currency,
        image_url: imageUrl,
        category_id: form.category_id || null,
        is_featured: form.is_featured,
        is_active: form.is_active,
        sort_order: sortOrder,
        updated_at: new Date().toISOString(),
      };

      let result;

      if (editingProduct) {
        result = await supabase
          .from("products")
          .update(productData)
          .eq("id", editingProduct.id);
      } else {
        result = await supabase.from("products").insert(productData);
      }

      if (result.error) throw result.error;

      setModalOpen(false);
      setEditingProduct(null);
      setForm({ ...emptyForm });

      setImageFile(null);
      setImagePreview("");

      setSuccess(
        editingProduct
          ? "Product updated successfully."
          : "Product created successfully.",
      );

      await fetchProducts();
    } catch (err) {
      console.error("Product save failed:", err);

      // Clean up newly uploaded image if saving fails
      if (uploadedPath) {
        const { error: cleanupError } = await supabase.storage
          .from("product-images")
          .remove([uploadedPath]);

        if (cleanupError) {
          console.error("Image cleanup failed:", cleanupError);
        }
      }

      if (err.code === "23505") {
        setError("This product slug or SKU already exists.");
      } else {
        setError(err.message || "Unable to save product.");
      }
    } finally {
      setSaving(false);
    }
  }

  async function toggleProduct(product, field) {
    setError("");
    setSuccess("");

    const { error: updateError } = await supabase
      .from("products")
      .update({
        [field]: !product[field],
        updated_at: new Date().toISOString(),
      })
      .eq("id", product.id);

    if (updateError) {
      console.error("Product update failed:", updateError);
      setError(updateError.message || "Unable to update product.");
      return;
    }

    setSuccess(
      field === "is_active"
        ? product.is_active
          ? "Product deactivated."
          : "Product activated."
        : product.is_featured
          ? "Product removed from featured."
          : "Product marked as featured.",
    );

    await fetchProducts();
  }

  const filteredProducts = products.filter((product) => {
    const query = search.toLowerCase();

    const matchesSearch =
      product.name.toLowerCase().includes(query) ||
      (product.sku || "").toLowerCase().includes(query) ||
      product.slug.toLowerCase().includes(query);

    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "active" && product.is_active) ||
      (statusFilter === "inactive" && !product.is_active);

    return matchesSearch && matchesStatus;
  });

  const activeCount = products.filter((p) => p.is_active).length;
  const featuredCount = products.filter((p) => p.is_featured).length;

  return (
    <div className="space-y-6">
      {/* Page heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-content">{t("admin.products.title")}</h1>
          <p className="mt-1 text-muted">
            Manage your diamond packages and prices.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="btn-primary inline-flex items-center justify-center gap-2"
        >
          <Plus size={18} />
          Add Product
        </button>
      </div>

      {/* Feedback */}
      {error && !modalOpen && (
        <div className="flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-500">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {success && (
        <div className="flex items-center gap-2 rounded-xl border border-green-500/30 bg-green-500/10 p-3 text-sm text-green-600 dark:text-green-400">
          <CheckCircle2 size={18} />
          {success}
        </div>
      )}

      {/* Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="card p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted">{t("admin.products.total")}</p>
            <Package className="text-brand" size={20} />
          </div>
          <p className="mt-3 text-2xl font-bold text-content">
            {products.length}
          </p>
        </div>

        <div className="card p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted">{t("admin.products.active")}</p>
            <Eye className="text-green-500" size={20} />
          </div>
          <p className="mt-3 text-2xl font-bold text-content">{activeCount}</p>
        </div>

        <div className="card p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted">{t("admin.products.featured")}</p>
            <Star className="text-amber-500" size={20} />
          </div>
          <p className="mt-3 text-2xl font-bold text-content">
            {featuredCount}
          </p>
        </div>
      </div>

      {/* Search and filters */}
      <div className="card flex flex-col gap-3 p-4 sm:flex-row">
        <div className="relative flex-1">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-muted"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
              placeholder={t("admin.products.search")}
            className="input-field w-full pl-10"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="input-field sm:w-44"
        >
          <option value="all">{t("admin.products.all")}</option>
          <option value="active">{t("admin.products.active")}</option>
          <option value="inactive">{t("admin.products.inactive")}</option>
        </select>

        <button
          onClick={fetchProducts}
          disabled={loading}
          className="btn-secondary inline-flex items-center justify-center gap-2"
        >
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {/* Products table */}
      <div className="card overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center gap-3 p-12 text-muted">
            <RefreshCw size={20} className="animate-spin" />
            Loading products...
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="p-12 text-center">
            <Package size={36} className="mx-auto text-muted" />
            <p className="mt-3 font-semibold text-content">{t("admin.products.empty")}</p>
            <p className="mt-1 text-sm text-muted">
              Try another search or add a new product.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[750px] text-left text-sm">
              <thead className="bg-surface-secondary text-muted">
                <tr>
                  <th className="px-5 py-4 font-semibold">{t("admin.products.product")}</th>
                  <th className="px-5 py-4 font-semibold">{t("admin.products.diamonds")}</th>
                  <th className="px-5 py-4 font-semibold">{t("admin.products.price")}</th>
                  <th className="px-5 py-4 font-semibold">{t("admin.products.status")}</th>
                  <th className="px-5 py-4 text-right font-semibold">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-border">
                {filteredProducts.map((product) => (
                  <tr
                    key={product.id}
                    className="hover:bg-surface-secondary/50"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        {product.image_url ? (
                          <img
                            src={product.image_url}
                            alt={product.name}
                            className="h-11 w-11 rounded-lg object-cover"
                          />
                        ) : (
                          <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-surface-secondary text-brand">
                            <Package size={20} />
                          </div>
                        )}

                        <div>
                          <p className="font-semibold text-content">
                            {product.name}
                          </p>
                          <p className="text-xs text-muted">
                            {product.sku || product.slug}
                          </p>

                          {product.is_featured && (
                            <span className="mt-1 inline-flex items-center gap-1 text-xs text-amber-500">
                              <Star size={12} fill="currentColor" />
                              Featured
                            </span>
                          )}
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4 text-content">
                      {product.diamond_amount
                        ? `${Number(product.diamond_amount).toLocaleString()} 💎`
                        : "—"}
                    </td>

                    <td className="px-5 py-4 font-semibold text-content">
                      {formatPrice(product.price, product.currency)}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          product.is_active
                            ? "bg-green-500/10 text-green-600 dark:text-green-400"
                            : "bg-surface-secondary text-muted"
                        }`}
                      >
                        {product.is_active ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => toggleProduct(product, "is_featured")}
                          title={
                            product.is_featured
                              ? "Remove featured"
                              : "Mark featured"
                          }
                          className="rounded-lg p-2 text-muted transition hover:bg-surface-secondary hover:text-amber-500"
                        >
                          <Star
                            size={17}
                            fill={product.is_featured ? "currentColor" : "none"}
                          />
                        </button>

                        <button
                          onClick={() => openEditModal(product)}
                          title="Edit product"
                          className="rounded-lg p-2 text-muted transition hover:bg-surface-secondary hover:text-brand"
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          onClick={() => toggleProduct(product, "is_active")}
                          title={
                            product.is_active
                              ? "Deactivate product"
                              : "Activate product"
                          }
                          className="rounded-lg p-2 text-muted transition hover:bg-surface-secondary hover:text-brand"
                        >
                          {product.is_active ? (
                            <EyeOff size={17} />
                          ) : (
                            <Eye size={17} />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add/Edit modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-border bg-surface shadow-2xl">
            {/* Modal header */}
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-border bg-surface p-5">
              <div>
                <h2 className="text-lg font-bold text-content">
                  {editingProduct ? "Edit Product" : "Add Product"}
                </h2>
                <p className="mt-1 text-sm text-muted">
                  Enter your product information below.
                </p>
              </div>

              <button
                onClick={() => setModalOpen(false)}
                disabled={saving}
                className="rounded-lg p-2 text-muted hover:bg-surface-secondary"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-5 p-5">
              {error && (
                <div className="flex items-center gap-2 rounded-xl bg-red-500/10 p-3 text-sm text-red-500">
                  <AlertCircle size={18} />
                  {error}
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                {/* Product name */}
                <div className="sm:col-span-2">
                  <label className="mb-2 block text-sm font-medium text-content">
                    Product Name *
                  </label>
                  <input
                    required
                    value={form.name}
                    onChange={(e) => updateField("name", e.target.value)}
                    placeholder="e.g. 86 Diamonds"
                    className="input-field w-full"
                  />
                </div>

                {/* Slug */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-content">
                    Slug *
                  </label>
                  <input
                    required
                    value={form.slug}
                    onChange={(e) => updateField("slug", e.target.value)}
                    placeholder="86-diamonds"
                    className="input-field w-full"
                  />
                </div>

                {/* SKU */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-content">
                    SKU
                  </label>
                  <input
                    value={form.sku}
                    onChange={(e) => updateField("sku", e.target.value)}
                    placeholder="e.g. MLBB-086"
                    className="input-field w-full"
                  />
                </div>

                {/* Product type */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-content">
                    Product Type *
                  </label>
                  <select
                    value={form.product_type}
                    onChange={(e) =>
                      updateField("product_type", e.target.value)
                    }
                    className="input-field w-full"
                  >
                    <option value="diamond_package">{t("admin.products.diamondPackage")}</option>
                    <option value="other">{t("admin.products.other")}</option>
                  </select>
                </div>

                {/* Diamond amount */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-content">
                    Diamond Amount
                    {form.product_type === "diamond_package" && " *"}
                  </label>
                  <input
                    type="number"
                    min="1"
                    step="1"
                    required={form.product_type === "diamond_package"}
                    value={form.diamond_amount}
                    onChange={(e) =>
                      updateField("diamond_amount", e.target.value)
                    }
                    placeholder="e.g. 86"
                    className="input-field w-full"
                  />
                </div>

                {/* Price */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-content">
                    Price *
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    required
                    value={form.price}
                    onChange={(e) => updateField("price", e.target.value)}
                    placeholder="e.g. 3000"
                    className="input-field w-full"
                  />
                </div>

                {form.product_type === "diamond_package" && (
                  <div>
                    <label className="mb-2 block text-sm font-medium text-content">
                      {t("admin.products.rewardPoints")}
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="1"
                      value={form.reward_points}
                      onChange={(e) => updateField("reward_points", e.target.value)}
                      className="input-field w-full"
                    />
                    <p className="mt-1 text-xs text-muted">
                      {t("admin.products.rewardPointsHint")}
                    </p>
                  </div>
                )}

                {/* Currency */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-content">
                    Currency
                  </label>
                  <select
                    value={form.currency}
                    onChange={(e) => updateField("currency", e.target.value)}
                    className="input-field w-full"
                  >
                    <option value="MMK">MMK</option>
                  </select>
                </div>

                {/* Category */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-content">
                    Category
                  </label>
                  <select
                    value={form.category_id}
                    onChange={(e) => updateField("category_id", e.target.value)}
                    className="input-field w-full"
                  >
                    <option value="">{t("admin.products.noCategory")}</option>
                    {categories.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Product image upload */}
                <div className="sm:col-span-2">
                  <label className="mb-2 block text-sm font-medium text-content">
                    Product Image
                  </label>

                  <div className="space-y-3">
                    {imagePreview && (
                      <div className="relative w-fit">
                        <img
                          src={imagePreview}
                          alt="Product preview"
                          className="h-32 w-32 rounded-xl border border-border object-cover"
                        />

                        <button
                          type="button"
                          onClick={removeImage}
                          className="absolute -right-2 -top-2 rounded-full bg-red-500 p-1.5 text-white"
                          title="Remove image"
                        >
                          <X size={14} />
                        </button>
                      </div>
                    )}

                    <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-dashed border-border p-5 text-sm text-muted transition hover:border-brand hover:text-brand">
                      <ImagePlus size={20} />
                      {imageFile
                        ? "Choose another image"
                        : "Choose image from computer"}

                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handleImageChange}
                        className="hidden"
                      />
                    </label>

                    <p className="text-xs text-muted">
                      JPG, PNG or WebP. Maximum file size: 5 MB.
                    </p>

                    <div>
                      <label className="mb-2 block text-xs font-medium text-muted">
                        Or use an external image URL
                      </label>

                      <input
                        type="url"
                        value={form.image_url}
                        onChange={(e) => {
                          setImageFile(null);
                          setImagePreview(e.target.value);
                          updateField("image_url", e.target.value);
                        }}
                        placeholder="https://example.com/image.png"
                        className="input-field w-full"
                      />
                    </div>
                  </div>
                </div>

                {/* Description */}
                <div className="sm:col-span-2">
                  <label className="mb-2 block text-sm font-medium text-content">
                    Description
                  </label>
                  <textarea
                    rows={3}
                    value={form.description}
                    onChange={(e) => updateField("description", e.target.value)}
                    placeholder={t("admin.products.descriptionPlaceholder")}
                    className="input-field w-full resize-y"
                  />
                </div>

                {/* Sort order */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-content">
                    Sort Order
                  </label>
                  <input
                    type="number"
                    step="1"
                    value={form.sort_order}
                    onChange={(e) => updateField("sort_order", e.target.value)}
                    className="input-field w-full"
                  />
                </div>
              </div>

              {/* Checkboxes */}
              <div className="flex flex-wrap gap-5 border-t border-border pt-4">
                <label className="flex cursor-pointer items-center gap-2 text-sm text-content">
                  <input
                    type="checkbox"
                    checked={form.is_featured}
                    onChange={(e) =>
                      updateField("is_featured", e.target.checked)
                    }
                    className="h-4 w-4 accent-cyan-500"
                  />
                  Featured product
                </label>

                <label className="flex cursor-pointer items-center gap-2 text-sm text-content">
                  <input
                    type="checkbox"
                    checked={form.is_active}
                    onChange={(e) => updateField("is_active", e.target.checked)}
                    className="h-4 w-4 accent-cyan-500"
                  />
                  Active product
                </label>
              </div>

              {/* Modal actions */}
              <div className="flex flex-col-reverse gap-3 border-t border-border pt-4 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  disabled={saving}
                  className="btn-secondary"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="btn-primary inline-flex items-center justify-center gap-2"
                >
                  {saving && <RefreshCw size={16} className="animate-spin" />}

                  {saving
                    ? "Saving..."
                    : editingProduct
                      ? "Save Changes"
                      : "Create Product"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminProducts;
