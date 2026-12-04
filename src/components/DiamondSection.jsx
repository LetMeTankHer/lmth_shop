
import { Gem, ArrowRight, Sparkles } from 'lucide-react'

const packages = [
    {
        id: 1,
        name: 'Starter Pack',
        diamonds: 'Diamond amount TBD',
        description: 'A small package to get started.',
        price: null,
    },
    {
        id: 2,
        name: 'Popular Pack',
        diamonds: 'Diamond amount TBD',
        description: 'One of our featured packages.',
        price: null,
        popular: true,
    },
    {
        id: 3,
        name: 'Premium Pack',
        diamonds: 'Diamond amount TBD',
        description: 'A larger package for your game.',
        price: null,
    },
]

function DiamondSection() {
    return (
        <section id="diamonds" className="px-5 py-24">
            <div className="mx-auto max-w-7xl">

                {/* Section heading */}
                <div className="mb-14 text-center">
                    <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-purple-100 px-4 py-2 text-sm font-semibold text-purple-700 dark:bg-purple-500/10 dark:text-purple-300">
                        <Gem size={16} />
                        MLBB Diamond Preorder
                    </div>

                    <h2 className="text-3xl font-black text-gray-950 sm:text-5xl dark:text-white">
                        CHOOSE YOUR <span className="text-purple-600 dark:text-purple-400">PACKAGE.</span>
                    </h2>

                    <p className="mx-auto mt-5 max-w-xl text-gray-600 dark:text-gray-400">
                        Find your preferred diamond package and place your preorder
                        through LMTH SHOP.
                    </p>
                </div>

                {/* Package cards */}
                <div className="grid gap-7 md:grid-cols-3">
                    {packages.map((item) => (
                        <div
                            key={item.id}
                            className={`relative rounded-2xl border p-7 transition duration-300 hover:-translate-y-2 ${item.popular
                                ? 'border-purple-500 bg-purple-50 shadow-xl shadow-purple-500/10 dark:bg-purple-500/10'
                                : 'border-gray-200 bg-white dark:border-white/10 dark:bg-white/[0.03]'
                                }`}
                        >
                            {item.popular && (
                                <div className="absolute -top-3 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-full bg-purple-600 px-4 py-1.5 text-xs font-bold text-white">
                                    <Sparkles size={13} />
                                    FEATURED
                                </div>
                            )}

                            <div className="mb-7 flex h-14 w-14 items-center justify-center rounded-2xl bg-purple-100 text-purple-700 dark:bg-purple-500/15 dark:text-purple-400">
                                <Gem size={28} />
                            </div>

                            <h3 className="text-xl font-bold text-gray-950 dark:text-white">
                                {item.name}
                            </h3>

                            <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                                {item.description}
                            </p>

                            <div className="my-7 rounded-xl bg-gray-100 p-4 dark:bg-white/5">
                                <p className="text-sm font-semibold text-purple-700 dark:text-purple-300">
                                    {item.diamonds}
                                </p>
                                <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                                    Price set by LMTH SHOP admin
                                </p>
                            </div>

                            <button
                                disabled
                                className="flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-xl bg-purple-600 px-5 py-3.5 font-bold text-white opacity-60"
                            >
                                Preorder Coming Soon
                                <ArrowRight size={18} />
                            </button>
                        </div>
                    ))}
                </div>

                <p className="mt-8 text-center text-sm text-gray-500 dark:text-gray-400">
                    Package availability and prices will be updated by LMTH SHOP.
                </p>
            </div>
        </section>
    )
}

export default DiamondSection
