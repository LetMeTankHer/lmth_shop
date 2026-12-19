import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Gem, ArrowRight, CheckCircle2 } from "lucide-react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { getDiamondProducts } from "../services/productService";

function Diamonds() {
  const navigate = useNavigate();
  const { t } = useTranslation();

  const [products, setProducts] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    async function loadProducts() {
      try {
        const data = await getDiamondProducts();
        setProducts(data);
      } catch (err) {
        console.error("Failed to load diamond products:", err);
        setError(true);
      } finally {
        setLoading(false);
      }
    }

    loadProducts();
  }, []);

  const formatPrice = (price, currency = "MMK") => {
    return `${Number(price).toLocaleString("en-US")} ${currency}`;
  };

  const handleContinue = () => {
    if (!selected) return;

    navigate("/checkout", {
      state: {
        product: {
          ...selected,
          amount: selected.diamond_amount,
        },
      },
    });
  };

  return (
    <div className="min-h-screen bg-theme text-content">
      <Navbar />

      <main className="mx-auto max-w-6xl px-5 py-18 sm:py-24">
        {/* Page Heading */}
        <div className="mb-10">
          <p className="mb-3 text-sm font-bold uppercase tracking-[0.2em] text-brand">
            LMTH SHOP / MOBILE LEGENDS
          </p>

          <h1 className="text-3xl font-black sm:text-4xl">
            MLBB <span className="text-brand">{t("diamonds.diamonds")}</span>
          </h1>

          <p className="mt-3 text-sm text-muted">
            {t("diamonds.selectDescription")}
          </p>
        </div>

        {/* Game Information */}
        <div className="card mb-8 flex items-center gap-4 bg-surface-secondary p-5">
          <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-brand text-white">
            <Gem size={30} />
          </div>

          <div>
            <h2 className="font-bold">Mobile Legends: Bang Bang</h2>
            <p className="mt-1 text-xs text-muted">{t("diamonds.preorder")}</p>
          </div>
        </div>

        {/* Diamond Selection */}
        <section>
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-lg font-bold">{t("diamonds.selectAmount")}</h2>

            <span className="text-xs text-muted">
              {t("diamonds.options", { count: products.length })}
            </span>
          </div>

          {loading ? (
            <p className="py-12 text-center text-muted">
              Loading diamond packages...
            </p>
          ) : error ? (
            <p className="py-12 text-center text-muted">
              Unable to load packages. Please try again later.
            </p>
          ) : products.length === 0 ? (
            <p className="py-12 text-center text-muted">
              No diamond packages available right now.
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {products.map((item) => {
                const isSelected = selected?.id === item.id;

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelected(item)}
                    aria-pressed={isSelected}
                    className={`group relative overflow-hidden rounded-2xl border p-3 text-left transition-all duration-200 hover:-translate-y-1 hover:shadow-lg sm:p-4 ${
                      isSelected
                        ? "border-brand bg-brand/10 ring-2 ring-brand/30"
                        : "border-border bg-surface hover:border-brand"
                    }`}
                  >
                    {/* Selected indicator */}
                    {isSelected && (
                      <CheckCircle2
                        size={20}
                        className="absolute right-3 top-3 z-10 rounded-full bg-surface text-brand"
                      />
                    )}

                    {/* Product image */}
                    <div className="relative mb-4 flex h-28 items-center justify-center overflow-hidden rounded-xl bg-surface-secondary sm:h-36">
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-brand/10 to-transparent" />

                      {item.image_url ? (
                        <img
                          src={item.image_url}
                          alt={item.name}
                          loading="lazy"
                          className="relative z-[1] h-full w-full object-contain p-2 transition-transform duration-300 group-hover:scale-105"
                        />
                      ) : (
                        <div className="relative z-[1] flex h-14 w-14 items-center justify-center rounded-2xl bg-brand/10 text-brand">
                          <Gem size={30} />
                        </div>
                      )}
                    </div>

                    {/* Product details */}
                    <h3 className="truncate text-sm font-bold text-content sm:text-base">
                      {item.name}
                    </h3>

                    <p className="mt-2 text-lg font-black text-content">
                      {Number(item.diamond_amount).toLocaleString("en-US")}
                    </p>

                    <p className="text-xs text-muted">
                      {t("diamonds.diamonds")}
                    </p>

                    <div className="mt-4 border-t border-border pt-3">
                      <p className="text-sm font-extrabold text-brand">
                        {formatPrice(item.price, item.currency)}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </section>

        {/* Selection Summary */}
        <div className="card mt-10 bg-surface-secondary p-5">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                {t("diamonds.yourSelection")}
              </p>

              {selected ? (
                <>
                  <h3 className="mt-2 text-xl font-black">
                    {Number(selected.diamond_amount).toLocaleString("en-US")}{" "}
                    {t("diamonds.diamonds")}
                  </h3>

                  <p className="mt-1 text-sm font-bold text-brand">
                    {formatPrice(selected.price, selected.currency)}
                  </p>
                </>
              ) : (
                <p className="mt-2 text-sm text-muted">
                  {t("diamonds.selectPrompt")}
                </p>
              )}
            </div>

            <button
              type="button"
              disabled={!selected}
              onClick={handleContinue}
              className="btn-primary flex items-center justify-center gap-2 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {t("diamonds.continue")}
              <ArrowRight size={18} />
            </button>
          </div>
        </div>

        {/* Notice */}
        <p className="mt-6 text-center text-xs leading-6 text-muted">
          {t("diamonds.notice")}
        </p>
      </main>

      <Footer />
    </div>
  );
}

export default Diamonds;
