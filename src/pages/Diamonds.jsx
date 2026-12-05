
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Gem, ArrowRight, CheckCircle2 } from 'lucide-react'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'

const diamondOptions = [
    { id: 1, amount: 30, price: 4000 },
    { id: 2, amount: 50, price: 6500 },
    { id: 3, amount: 100, price: 12500 },
    { id: 4, amount: 150, price: 18500 },
    { id: 5, amount: 250, price: 30000 },
    { id: 6, amount: 300, price: 36000 },
    { id: 7, amount: 500, price: 59000 },
    { id: 8, amount: 1000, price: 115000 },
]

function Diamonds() {
    const navigate = useNavigate()
    const { t } = useTranslation()
    const [selected, setSelected] = useState(null)

    const formatPrice = (price) => {
        return `${price.toLocaleString('en-US')} MMK`
    }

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
                        MLBB <span className="text-brand">DIAMONDS</span>
                    </h1>

                    <p className="mt-3 text-sm text-muted">
                        {t('diamonds.selectDescription')}
                    </p>
                </div>

                {/* Game Information */}
                <div className="card mb-8 flex items-center gap-4 bg-surface-secondary p-5">
                    <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-brand text-white">
                        <Gem size={30} />
                    </div>

                    <div>
                        <h2 className="font-bold">
                            Mobile Legends: Bang Bang
                        </h2>
                        <p className="mt-1 text-xs text-muted">
                            {t('diamonds.preorder')}
                        </p>
                    </div>
                </div>

                {/* Diamond Selection */}
                <section>
                    <div className="mb-5 flex items-center justify-between">
                        <h2 className="text-lg font-bold">
                            {t('diamonds.selectAmount')}
                        </h2>

                        <span className="text-xs text-muted">
                            {t('diamonds.options', { count: diamondOptions.length })}
                        </span>
                    </div>

                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                        {diamondOptions.map((item) => {
                            const isSelected = selected?.id === item.id

                            return (
                                <button
                                    key={item.id}
                                    type="button"
                                    onClick={() => setSelected(item)}
                                    aria-pressed={isSelected}
                                    className={`relative rounded-xl border p-4 text-left transition duration-200 hover:-translate-y-1 ${isSelected
                                            ? 'border-brand bg-brand/10 ring-2 ring-brand/30'
                                            : 'border-theme bg-surface hover:border-brand'
                                        }`}
                                >
                                    {isSelected && (
                                        <CheckCircle2
                                            size={19}
                                            className="absolute right-3 top-3 text-brand"
                                        />
                                    )}

                                    <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-brand/10 text-brand">
                                        <Gem size={22} />
                                    </div>

                                    <p className="text-base font-extrabold">
                                        {item.amount.toLocaleString('en-US')}
                                    </p>

                                    <p className="text-xs text-muted">
                                        {t('diamonds.diamonds')}
                                    </p>

                                    <div className="mt-4 border-t border-theme pt-3">
                                        <p className="text-sm font-bold text-brand">
                                            {formatPrice(item.price)}
                                        </p>
                                    </div>
                                </button>
                            )
                        })}
                    </div>
                </section>

                {/* Selection Summary */}
                <div className="card mt-10 bg-surface-secondary p-5">
                    <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
                        <div>
                            <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                                {t('diamonds.yourSelection')}
                            </p>

                            {selected ? (
                                <>
                                    <h3 className="mt-2 text-xl font-black">
                                        {selected.amount.toLocaleString('en-US')} {t('diamonds.diamonds')}
                                    </h3>

                                    <p className="mt-1 text-sm font-bold text-brand">
                                        {formatPrice(selected.price)}
                                    </p>
                                </>
                            ) : (
                                <p className="mt-2 text-sm text-muted">
                                    {t('diamonds.selectPrompt')}
                                </p>
                            )}
                        </div>

                        <button
                            type="button"
                            disabled={!selected}
                            onClick={() => navigate('/checkout', {
                                state: { product: selected }
                            })}
                            className="btn-primary disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            {t('diamonds.continue')}
                            <ArrowRight size={18} />
                        </button>
                    </div>
                </div>

                {/* Notice */}
                <p className="mt-6 text-center text-xs leading-6 text-muted">
                    {t('diamonds.notice')}
                </p>

            </main>

            <Footer />
        </div>
    )
}

export default Diamonds
