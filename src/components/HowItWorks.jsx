
import { ShoppingBag, CreditCard, ClipboardCheck, Gamepad2, ArrowRight } from 'lucide-react'

const steps = [
    {
        number: '01',
        title: 'Choose Your Package',
        description: 'Browse our available MLBB diamond packages and select the one you want.',
        icon: ShoppingBag,
    },
    {
        number: '02',
        title: 'Place Your Preorder',
        description: 'Enter your Player ID, Zone ID and contact information to submit your order.',
        icon: Gamepad2,
    },
    {
        number: '03',
        title: 'Make Your Payment',
        description: 'Follow the payment instructions and upload your transaction screenshot.',
        icon: CreditCard,
    },
    {
        number: '04',
        title: 'Verification & Fulfillment',
        description: 'We manually verify your payment and process your preorder. Track its progress anytime.',
        icon: ClipboardCheck,
    },
]

function HowItWorks() {
    return (
        <section
            id="how-it-works"
            className="relative overflow-hidden px-5 py-24"
        >
            <div className="pointer-events-none absolute left-1/2 top-1/2 h-96 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full bg-purple-500/5 blur-[120px]" />

            <div className="relative mx-auto max-w-7xl">
                {/* Heading */}
                <div className="mb-16 text-center">
                    <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-purple-100 px-4 py-2 text-sm font-semibold text-purple-700 dark:bg-purple-500/10 dark:text-purple-300">
                        <ClipboardCheck size={16} />
                        Simple Process
                    </div>

                    <h2 className="text-3xl font-black text-gray-950 sm:text-5xl dark:text-white">
                        HOW IT <span className="text-purple-600 dark:text-purple-400">WORKS.</span>
                    </h2>

                    <p className="mx-auto mt-5 max-w-xl text-gray-600 dark:text-gray-400">
                        Placing your MLBB diamond preorder is simple.
                        Just follow these four steps.
                    </p>
                </div>

                {/* Steps */}
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                    {steps.map((step) => {
                        const Icon = step.icon

                        return (
                            <div
                                key={step.number}
                                className="group rounded-2xl border border-gray-200 bg-white p-7 transition duration-300 hover:-translate-y-2 hover:border-purple-400 hover:shadow-xl hover:shadow-purple-500/5 dark:border-white/10 dark:bg-white/[0.03] dark:hover:border-purple-500/50"
                            >
                                <div className="mb-7 flex items-center justify-between">
                                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-purple-100 text-purple-700 transition group-hover:bg-purple-600 group-hover:text-white dark:bg-purple-500/15 dark:text-purple-400">
                                        <Icon size={27} />
                                    </div>

                                    <span className="text-3xl font-black text-gray-200 dark:text-white/10">
                                        {step.number}
                                    </span>
                                </div>

                                <h3 className="text-lg font-bold text-gray-950 dark:text-white">
                                    {step.title}
                                </h3>

                                <p className="mt-3 text-sm leading-7 text-gray-600 dark:text-gray-400">
                                    {step.description}
                                </p>
                            </div>
                        )
                    })}
                </div>

                {/* Tracking note */}
                <div className="mt-12 flex flex-col items-center justify-between gap-5 rounded-2xl border border-purple-200 bg-purple-50 p-7 sm:flex-row dark:border-purple-500/20 dark:bg-purple-500/[0.06]">
                    <div>
                        <h3 className="text-lg font-bold text-gray-950 dark:text-white">
                            Want to check your preorder?
                        </h3>

                        <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                            Use your order number and private tracking code.
                            No customer account required.
                        </p>
                    </div>

                    <a
                        href="/track-order"
                        className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-purple-600 px-5 py-3 font-bold text-white transition hover:bg-purple-700"
                    >
                        Track Your Order
                        <ArrowRight size={18} />
                    </a>
                </div>
            </div>
        </section>
    )
}

export default HowItWorks
