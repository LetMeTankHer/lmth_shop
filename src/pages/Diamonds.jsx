
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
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

    const [selected, setSelected] = useState(null)

    const formatPrice = (price) => {
        return `${price.toLocaleString('en-US')} MMK`
    }

    return (
        <div className="min-h-screen bg-white text-gray-900 dark:bg-[#0b0615] dark:text-white">
            <Navbar />

            <main className="mx-auto max-w-6xl px-5 py-12 sm:py-16">

                {/* Page Heading */}
                <div className="mb-10">
                    <p className="mb-3 text-sm font-bold uppercase tracking-[0.2em] text-purple-500">
                        LMTH SHOP / MOBILE LEGENDS
                    </p>

                    <h1 className="text-3xl font-black sm:text-4xl">
                        MLBB <span className="text-purple-500">DIAMONDS</span>
                    </h1>

                    <p className="mt-3 text-sm text-gray-500 dark:text-gray-400">
                        Select your diamond amount to start your preorder.
                    </p>
                </div>

                {/* Game Information */}
                <div className="mb-8 flex items-center gap-4 rounded-2xl border border-purple-200 bg-purple-50 p-5 dark:border-purple-500/20 dark:bg-purple-500/10">
                    <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-purple-600 text-white">
                        <Gem size={30} />
                    </div>

                    <div>
                        <h2 className="font-bold">Mobile Legends: Bang Bang</h2>
                        <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                            Diamond Preorder
                        </p>
                    </div>
                </div>

                {/* Diamond Selection */}
                <section>
                    <div className="mb-5 flex items-center justify-between">
                        <h2 className="text-lg font-bold">
                            Select Diamond Amount
                        </h2>

                        <span className="text-xs text-gray-500">
                            {diamondOptions.length} options
                        </span>
                    </div>

                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                        {diamondOptions.map((item) => {
                            const isSelected = selected?.id === item.id

                            return (
                                <button
                                    key={item.id}
                                    onClick={() => setSelected(item)}
                                    className={`relative rounded-xl border p-4 text-left transition duration-200 hover:-translate-y-1 ${isSelected
                                        ? 'border-purple-500 bg-purple-50 ring-2 ring-purple-500/30 dark:bg-purple-500/15'
                                        : 'border-gray-200 bg-white hover:border-purple-300 dark:border-white/10 dark:bg-white/[0.03] dark:hover:border-purple-500/50'
                                        }`}
                                >
                                    {isSelected && (
                                        <CheckCircle2
                                            size={19}
                                            className="absolute right-3 top-3 text-purple-500"
                                        />
                                    )}

                                    <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-purple-100 text-purple-600 dark:bg-purple-500/15 dark:text-purple-400">
                                        <Gem size={22} />
                                    </div>

                                    <p className="text-base font-extrabold">
                                        {item.amount.toLocaleString('en-US')}
                                    </p>

                                    <p className="text-xs text-gray-500 dark:text-gray-400">
                                        Diamonds
                                    </p>

                                    <div className="mt-4 border-t border-gray-200 pt-3 dark:border-white/10">
                                        <p className="text-sm font-bold text-purple-600 dark:text-purple-400">
                                            {formatPrice(item.price)}
                                        </p>
                                    </div>
                                </button>
                            )
                        })}
                    </div>
                </section>

                {/* Selection Summary */}
                <div className="mt-10 rounded-2xl border border-gray-200 bg-gray-50 p-5 dark:border-white/10 dark:bg-white/[0.03]">
                    <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
                        <div>
                            <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                                Your Selection
                            </p>

                            {selected ? (
                                <>
                                    <h3 className="mt-2 text-xl font-black">
                                        {selected.amount.toLocaleString('en-US')} Diamonds
                                    </h3>

                                    <p className="mt-1 text-sm font-bold text-purple-500">
                                        {formatPrice(selected.price)}
                                    </p>
                                </>
                            ) : (
                                <p className="mt-2 text-sm text-gray-500">
                                    Please select a diamond amount.
                                </p>
                            )}
                        </div>

                        <button
                            disabled={!selected}
                            onClick={() => navigate('/checkout', {
                                state: { product: selected }
                            })}
                            className="flex items-center justify-center gap-2 rounded-xl bg-purple-600 px-6 py-3 font-bold text-white transition hover:bg-purple-700 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            Continue
                            <ArrowRight size={18} />
                        </button>
                    </div>
                </div>

                {/* Notice */}
                <p className="mt-6 text-center text-xs leading-6 text-gray-500">
                    This is a preorder service. Payment must be manually verified
                    before your order is processed.
                </p>

            </main>

            <Footer />
        </div>
    )
}

export default Diamonds
