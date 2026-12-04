
import { ArrowRight, Gamepad2, ShieldCheck, Zap } from 'lucide-react'

function Hero() {
    return (
        <section
            id="home"
            className="relative overflow-hidden px-5 py-24 sm:py-32"
        >
            {/* Background glow */}
            <div className="pointer-events-none absolute -left-40 top-10 h-96 w-96 rounded-full bg-purple-500/10 blur-[120px]" />
            <div className="pointer-events-none absolute -right-40 bottom-0 h-96 w-96 rounded-full bg-violet-500/10 blur-[120px]" />

            <div className="relative mx-auto max-w-7xl">
                <div className="max-w-3xl">
                    <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-purple-500/20 bg-purple-500/10 px-4 py-2 text-sm font-medium text-purple-700 dark:text-purple-300">
                        <Gamepad2 size={16} />
                        Your Gaming Marketplace
                    </div>

                    <h1 className="text-5xl font-black leading-[1.1] tracking-tight text-gray-950 sm:text-7xl dark:text-white">
                        LEVEL UP
                        <br />
                        YOUR <span className="text-purple-600 dark:text-purple-400">GAME.</span>
                    </h1>

                    <p className="mt-7 max-w-xl text-base leading-8 text-gray-600 sm:text-lg dark:text-gray-400">
                        Your destination for Mobile Legends diamond preorder packages.
                        Choose your package, place your preorder, and track its progress
                        with LMTH SHOP.
                    </p>

                    <div className="mt-9 flex flex-wrap gap-4">
                        <a
                            href="#diamonds"
                            className="inline-flex items-center gap-2 rounded-xl bg-purple-600 px-6 py-4 font-bold text-white transition hover:bg-purple-700"
                        >
                            Explore Packages
                            <ArrowRight size={19} />
                        </a>

                        <a
                            href="#how-it-works"
                            className="rounded-xl border border-gray-300 px-6 py-4 font-semibold text-gray-800 transition hover:bg-gray-100 dark:border-white/15 dark:text-white dark:hover:bg-white/10"
                        >
                            How It Works
                        </a>
                    </div>

                    <div className="mt-12 flex flex-wrap gap-7">
                        <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                            <ShieldCheck size={19} className="text-purple-600 dark:text-purple-400" />
                            Manual payment verification
                        </div>

                        <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                            <Zap size={19} className="text-purple-600 dark:text-purple-400" />
                            Easy preorder tracking
                        </div>
                    </div>
                </div>
            </div>
        </section>
    )
}

export default Hero
