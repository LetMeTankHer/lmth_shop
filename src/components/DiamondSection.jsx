import { useEffect, useState } from "react";
import { Gem, ArrowRight, Sparkles } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { getFeaturedProducts } from "../services/productService";

function DiamondSection() {
  const { t } = useTranslation();

  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    async function loadPackages() {
      try {
        const products = await getFeaturedProducts();
        setPackages(products);
      } catch (err) {
        console.error("Failed to load diamond packages:", err);
        setError(true);
      } finally {
        setLoading(false);
      }
    }

    loadPackages();
  }, []);

  const formatPrice = (price, currency) => {
    if (price == null) return null;

    return (
      new Intl.NumberFormat("en-US", {
        maximumFractionDigits: 0,
      }).format(price) + ` ${currency || "MMK"}`
    );
  };

  return (
    <section id="diamonds" className="bg-theme px-5 py-20 sm:py-24">
      <div className="mx-auto max-w-7xl">
        {/* Section heading */}
        <div className="mb-14 text-center">
          <div className="section-badge mb-4">
            <Gem size={16} />
            {t("diamondsSection.badge")}
          </div>

          <h2 className="text-3xl font-black text-content sm:text-5xl">
            {t("diamondsSection.title")}{" "}
            <span className="text-brand">
              {t("diamondsSection.titleAccent")}
            </span>
          </h2>

          <p className="mx-auto mt-5 max-w-xl text-muted">
            {t("diamondsSection.description")}
          </p>
        </div>

        {/* Package cards */}
        {loading ? (
          <p className="py-12 text-center text-muted">
            Loading diamond packages...
          </p>
        ) : error ? (
          <p className="py-12 text-center text-muted">
            Unable to load packages. Please try again later.
          </p>
        ) : packages.length === 0 ? (
          <p className="py-12 text-center text-muted">
            No diamond packages available right now.
          </p>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {packages.map((item) => (
              <div
                key={item.id}
                className="group card relative flex flex-col overflow-hidden border border-border p-5 transition-all duration-300 hover:-translate-y-2 hover:border-brand hover:shadow-xl"
              >
                {/* Featured badge */}
                {item.is_featured && (
                  <div className="absolute right-4 top-4 z-20 inline-flex max-w-[calc(100%-2rem)] items-center gap-1.5 rounded-full border border-brand/30 bg-brand/10 px-3 py-1.5 text-xs font-bold text-brand shadow-sm">
                    <Sparkles size={13} />
                    <span>{t("diamondsSection.featured")}</span>
                  </div>
                )}

                {/* Product image */}
                <div className="relative mb-6 flex h-48 w-full items-center justify-center overflow-hidden rounded-2xl bg-surface-secondary sm:h-52">
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-brand/10 via-transparent to-brand/5" />

                  {item.image_url ? (
                    <img
                      src={item.image_url}
                      alt={item.name}
                      loading="lazy"
                      className="relative z-[1] h-full w-full object-contain p-3 transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="relative z-[1] flex h-24 w-24 items-center justify-center rounded-3xl border border-brand/20 bg-brand/10 text-brand shadow-inner">
                      <Gem size={48} strokeWidth={1.5} />
                    </div>
                  )}
                </div>

                {/* Product information */}
                <div className="flex flex-1 flex-col">
                  <div>
                    <h3 className="text-xl font-extrabold text-content transition-colors group-hover:text-brand">
                      {item.name}
                    </h3>

                    {item.description && (
                      <p className="mt-2 min-h-10 text-sm leading-relaxed text-muted">
                        {item.description}
                      </p>
                    )}
                  </div>

                  {/* Diamond amount and price */}
                  <div className="my-6 rounded-2xl border border-border bg-surface-secondary p-5">
                    <p className="text-xs font-bold uppercase tracking-wider text-muted">
                      {t("diamondsSection.diamondAmount", "Diamonds")}
                    </p>

                    <div className="mt-2 flex items-center gap-2">
                      <Gem size={20} className="text-brand" />

                      <p className="text-3xl font-black tracking-tight text-content">
                        {item.diamond_amount?.toLocaleString("en-US") ?? "—"}
                      </p>
                    </div>

                    <div className="mt-4 border-t border-border pt-4">
                      <p className="text-xl font-extrabold text-brand">
                        {formatPrice(item.price, item.currency) ?? "—"}
                      </p>
                    </div>
                  </div>

                  {/* Action */}
                  <Link
                    to="/diamonds"
                    className="btn-primary mt-auto flex w-full items-center justify-center gap-2 rounded-xl py-3 font-bold transition-all duration-200 group-hover:shadow-lg"
                  >
                    {t("diamondsSection.viewPackages", "View Packages")}
                    <ArrowRight
                      size={18}
                      className="transition-transform duration-200 group-hover:translate-x-1"
                    />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export default DiamondSection;
