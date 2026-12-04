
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
        <section id="diamonds" className="bg-theme px-5 py-24">
            <div className="mx-auto max-w-7xl">

                {/* Section heading */}
                <div className="mb-14 text-center">
                    <div className="section-badge mb-4">
                        <Gem size={16} />
                        MLBB Diamond Preorder
                    </div>

                    <h2 className="text-3xl font-black text-content sm:text-5xl">
                        CHOOSE YOUR{' '}
                        <span className="text-brand">PACKAGE.</span>
                    </h2>

                    <p className="mx-auto mt-5 max-w-xl text-muted">
                        Find your preferred diamond package and place your preorder
                        through LMTH SHOP.
                    </p>
                </div>

                {/* Package cards */}
                <div className="grid gap-7 md:grid-cols-3">
                    {packages.map((item) => (
                        <div
                            key={item.id}
                            className={`card relative hover:-translate-y-2 ${item.popular ? 'card-featured' : ''
                                }`}
                        >
                            {item.popular && (
                                <div className="featured-badge">
                                    <Sparkles size={13} />
                                    FEATURED
                                </div>
                            )}

                            <div className="mb-7 flex h-14 w-14 items-center justify-center rounded-2xl bg-surface-secondary text-brand">
                                <Gem size={28} />
                            </div>

                            <h3 className="text-xl font-bold">
                                {item.name}
                            </h3>

                            <p className="mt-2 text-sm text-muted">
                                {item.description}
                            </p>

                            <div className="my-7 rounded-xl bg-surface-secondary p-4">
                                <p className="text-sm font-semibold text-brand">
                                    {item.diamonds}
                                </p>

                                <p className="mt-2 text-sm text-muted">
                                    Price set by LMTH SHOP admin
                                </p>
                            </div>

                            <button
                                disabled
                                className="btn-primary w-full"
                            >
                                Preorder Coming Soon
                                <ArrowRight size={18} />
                            </button>
                        </div>
                    ))}
                </div>

                <p className="mt-8 text-center text-sm text-muted">
                    Package availability and prices will be updated by LMTH SHOP.
                </p>
            </div>
        </section>
    )
}

export default DiamondSection
