
import { useEffect, useState } from 'react'
import { Gem, ArrowRight, Sparkles } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { getFeaturedProducts } from '../services/productService'

function DiamondSection() {
    const { t } = useTranslation()

    const [packages, setPackages] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(false)

    useEffect(() => {
        async function loadPackages() {
            try {
                const products = await getFeaturedProducts()
                setPackages(products)
            } catch (err) {
                console.error('Failed to load diamond packages:', err)
                setError(true)
            } finally {
                setLoading(false)
            }
        }

        loadPackages()
    }, [])

    const formatPrice = (price, currency) => {
        if (price == null) return null

        return new Intl.NumberFormat('en-US', {
            maximumFractionDigits: 0,
        }).format(price) + ` ${currency || 'MMK'}`
    }

    return (
        <section id="diamonds" className="bg-theme px-5 py-24">
            <div className="mx-auto max-w-7xl">

                {/* Section heading */}
                <div className="mb-14 text-center">
                    <div className="section-badge mb-4">
                        <Gem size={16} />
                        {t('diamondsSection.badge')}
                    </div>

                    <h2 className="text-3xl font-black text-content sm:text-5xl">
                        {t('diamondsSection.title')}{' '}
                        <span className="text-brand">
                            {t('diamondsSection.titleAccent')}
                        </span>
                    </h2>

                    <p className="mx-auto mt-5 max-w-xl text-muted">
                        {t('diamondsSection.description')}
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
                    <div className="grid gap-7 md:grid-cols-3">
                        {packages.map((item) => (
                            <div
                                key={item.id}
                                className={`card relative hover:-translate-y-2 ${item.is_featured ? 'card-featured' : ''
                                    }`}
                            >
                                {item.is_featured && (
                                    <div className="featured-badge">
                                        <Sparkles size={13} />
                                        {t('diamondsSection.featured')}
                                    </div>
                                )}

                                <div className="mb-7 flex h-14 w-14 items-center justify-center rounded-2xl bg-surface-secondary text-brand">
                                    <Gem size={28} />
                                </div>

                                <h3 className="text-xl font-bold">
                                    {item.name}
                                </h3>

                                <p className="mt-2 text-sm text-muted">
                                    {item.description || ''}
                                </p>

                                <div className="my-7 rounded-xl bg-surface-secondary p-4">
                                    <p className="text-sm font-semibold text-brand">
                                        {t('diamondsSection.diamondAmount')}
                                    </p>

                                    <p className="mt-2 text-2xl font-bold text-content">
                                        {item.diamond_amount?.toLocaleString('en-US') ?? '—'}
                                    </p>

                                    <p className="mt-3 text-sm font-semibold text-content">
                                        {formatPrice(item.price, item.currency) ?? t('diamondsSection.priceNote')}
                                    </p>
                                </div>

                                <Link
                                    to="/diamonds"
                                    className="btn-primary flex w-full items-center justify-center gap-2"
                                >
                                    {t('diamondsSection.viewPackages', 'View Packages')}
                                    <ArrowRight size={18} />
                                </Link>
                            </div>
                        ))}
                    </div>
                )}

                <p className="mt-8 text-center text-sm text-muted">
                    {t('diamondsSection.footerNote')}
                </p>
            </div>
        </section>
    )
}

export default DiamondSection
