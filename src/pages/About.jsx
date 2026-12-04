
import {
    Gamepad2,
    ShoppingBag,
    CreditCard,
    ShieldCheck,
    Clock,
    Info,
    ArrowRight,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'

function About() {
    const features = [
        {
            icon: ShoppingBag,
            title: 'Easy Preordering',
            description:
                'Choose your preferred MLBB diamond package and submit your preorder in just a few steps.',
        },
        {
            icon: CreditCard,
            title: 'Manual Payment',
            description:
                'Pay using one of our available payment methods. Payment instructions will be displayed after checkout.',
        },
        {
            icon: ShieldCheck,
            title: 'Payment Verification',
            description:
                'Our team manually checks submitted payment proofs before moving an order forward.',
        },
        {
            icon: Clock,
            title: 'Order Tracking',
            description:
                'Use your order number and private tracking code to check your preorder status.',
        },
    ]

    return (
        <div className="min-h-screen bg-white text-gray-900 transition-colors duration-300 dark:bg-[#0b0615] dark:text-white">
            <Navbar />

            <main>
                {/* Hero */}
                <section className="relative overflow-hidden border-b border-gray-200 dark:border-white/10">
                    <div className="pointer-events-none absolute -left-32 top-10 h-72 w-72 rounded-full bg-purple-500/20 blur-[120px]" />
                    <div className="pointer-events-none absolute -right-32 bottom-0 h-72 w-72 rounded-full bg-fuchsia-500/10 blur-[120px]" />

                    <div className="relative mx-auto max-w-5xl px-5 py-20 text-center sm:py-28">
                        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl border border-purple-500/20 bg-purple-500/10 text-purple-600 dark:text-purple-400">
                            <Gamepad2 size={32} />
                        </div>

                        <p className="mb-4 text-sm font-bold uppercase tracking-[0.25em] text-purple-600 dark:text-purple-400">
                            Get to Know Us
                        </p>

                        <h1 className="text-4xl font-black tracking-tight sm:text-6xl">
                            ABOUT <span className="text-purple-600 dark:text-purple-400">LMTH SHOP.</span>
                        </h1>

                        <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-gray-600 dark:text-gray-400 sm:text-lg">
                            Your convenient place to preorder Mobile Legends:
                            Bang Bang diamonds. Simple ordering, clear payment
                            instructions, and transparent order updates.
                        </p>
                    </div>
                </section>

                {/* Introduction */}
                <section className="mx-auto max-w-5xl px-5 py-16 sm:py-20">
                    <div className="grid gap-10 md:grid-cols-2 md:items-center">
                        <div>
                            <p className="mb-3 text-sm font-bold uppercase tracking-widest text-purple-600 dark:text-purple-400">
                                Who We Are
                            </p>

                            <h2 className="text-3xl font-black sm:text-4xl">
                                Gaming should be simple.
                            </h2>

                            <p className="mt-5 leading-8 text-gray-600 dark:text-gray-400">
                                LMTH SHOP is an independent third-party preorder
                                service for Mobile Legends: Bang Bang diamond
                                packages. We aim to make the ordering process
                                straightforward by providing package options,
                                payment instructions, and order tracking in one place.
                            </p>

                            <p className="mt-4 leading-8 text-gray-600 dark:text-gray-400">
                                Customers can place a preorder, submit their
                                payment proof, and follow their order status
                                while our team handles verification and processing.
                            </p>

                            <Link
                                to="/diamonds"
                                className="mt-7 inline-flex items-center gap-2 rounded-xl bg-purple-600 px-6 py-3 font-bold text-white transition hover:bg-purple-700"
                            >
                                Browse Packages
                                <ArrowRight size={18} />
                            </Link>
                        </div>

                        <div className="rounded-3xl border border-purple-200 bg-purple-50 p-8 dark:border-purple-500/20 dark:bg-white/[0.03]">
                            <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-purple-600/10 text-purple-600 dark:text-purple-400">
                                <Gamepad2 size={25} />
                            </div>

                            <h3 className="text-xl font-bold">
                                LEVEL UP YOUR GAME.
                            </h3>

                            <p className="mt-3 leading-7 text-gray-600 dark:text-gray-400">
                                Our goal is to provide a clear and convenient
                                preorder experience, with no confusing steps
                                or hidden payment instructions.
                            </p>
                        </div>
                    </div>
                </section>

                {/* How it works */}
                <section className="border-y border-gray-200 bg-gray-50 dark:border-white/10 dark:bg-white/[0.02]">
                    <div className="mx-auto max-w-5xl px-5 py-16 sm:py-20">
                        <div className="mx-auto mb-12 max-w-2xl text-center">
                            <p className="mb-3 text-sm font-bold uppercase tracking-widest text-purple-600 dark:text-purple-400">
                                Our Process
                            </p>
                            <h2 className="text-3xl font-black sm:text-4xl">
                                How LMTH SHOP Works
                            </h2>
                            <p className="mt-4 text-gray-600 dark:text-gray-400">
                                Here's what happens after you place your preorder.
                            </p>
                        </div>

                        <div className="grid gap-5 sm:grid-cols-2">
                            {features.map((feature, index) => {
                                const Icon = feature.icon

                                return (
                                    <div
                                        key={feature.title}
                                        className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-white/10 dark:bg-[#130c20]"
                                    >
                                        <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400">
                                            <Icon size={22} />
                                        </div>

                                        <p className="mb-2 text-xs font-bold tracking-widest text-purple-600 dark:text-purple-400">
                                            STEP 0{index + 1}
                                        </p>

                                        <h3 className="text-lg font-bold">
                                            {feature.title}
                                        </h3>

                                        <p className="mt-2 text-sm leading-7 text-gray-600 dark:text-gray-400">
                                            {feature.description}
                                        </p>
                                    </div>
                                )
                            })}
                        </div>
                    </div>
                </section>

                {/* Important notice */}
                <section className="mx-auto max-w-5xl px-5 py-16 sm:py-20">
                    <div className="rounded-2xl border border-amber-300/50 bg-amber-50 p-6 dark:border-amber-400/20 dark:bg-amber-400/[0.06] sm:p-8">
                        <div className="flex items-start gap-4">
                            <div className="mt-1 text-amber-600 dark:text-amber-400">
                                <Info size={24} />
                            </div>

                            <div>
                                <h2 className="text-lg font-bold">
                                    Important Information
                                </h2>

                                <ul className="mt-4 space-y-3 text-sm leading-7 text-gray-700 dark:text-gray-300">
                                    <li>
                                        • LMTH SHOP is an independent third-party
                                        preorder service and is not affiliated
                                        with, endorsed by, or authorized by
                                        MOONTON or Mobile Legends: Bang Bang.
                                    </li>
                                    <li>
                                        • All payments are manually checked.
                                        Uploading a payment screenshot does not
                                        automatically confirm your payment.
                                    </li>
                                    <li>
                                        • Orders are processed after payment
                                        verification. Processing times may vary.
                                    </li>
                                    <li>
                                        • Always enter the correct Player ID and
                                        Server ID when placing an order.
                                    </li>
                                    <li>
                                        • Never share your game password, OTP,
                                        or account login details with anyone.
                                    </li>
                                </ul>
                            </div>
                        </div>
                    </div>
                </section>

                {/* CTA */}
                <section className="mx-auto max-w-5xl px-5 pb-20">
                    <div className="rounded-3xl bg-gradient-to-br from-purple-700 to-purple-950 px-6 py-12 text-center text-white sm:px-12">
                        <h2 className="text-3xl font-black sm:text-4xl">
                            READY TO GET STARTED?
                        </h2>
                        <p className="mx-auto mt-4 max-w-xl text-purple-100">
                            Explore our available diamond packages and place
                            your preorder whenever you're ready.
                        </p>

                        <Link
                            to="/diamonds"
                            className="mt-7 inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 font-bold text-purple-700 transition hover:bg-purple-50"
                        >
                            Explore Packages
                            <ArrowRight size={18} />
                        </Link>
                    </div>
                </section>
            </main>

            <Footer />
        </div>
    )
}

export default About
