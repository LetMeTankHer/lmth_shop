
import { useLocation, Link, Navigate } from 'react-router-dom'
import {
    CheckCircle2,
    Copy,
    Gem,
    Clock,
    ShieldCheck,
    Package,
    ArrowRight,
} from 'lucide-react'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'

function OrderConfirmation() {
    const location = useLocation()
    const order = location.state

    if (
        !order?.product ||
        !order?.orderNumber ||
        !order?.trackingCode ||
        !order?.gameName ||
        !order?.playerId ||
        !order?.serverId
    ) {
        return <Navigate to="/diamonds" replace />
    }

    const copyText = async (value) => {
        try {
            await navigator.clipboard.writeText(value)
            alert('Copied!')
        } catch {
            alert('Unable to copy. Please copy it manually.')
        }
    }

    const formatPrice = (price) =>
        `${Number(price).toLocaleString('en-US')} MMK`

    return (
        <div className="min-h-screen bg-theme text-content">
            <Navbar />

            <main className="mx-auto max-w-2xl px-5 py-12 pt-28 sm:py-16 sm:pt-32">

                {/* Success Heading */}
                <div className="text-center">
                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-green-600 dark:bg-green-500/15 dark:text-green-400">
                        <CheckCircle2 size={36} />
                    </div>

                    <p className="mt-5 text-sm font-bold uppercase tracking-widest text-brand">
                        Submission Received
                    </p>

                    <h1 className="mt-2 text-3xl font-black sm:text-4xl">
                        Thank You!
                    </h1>

                    <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted">
                        Your payment proof has been submitted. Please wait while we manually verify your payment.
                    </p>
                </div>

                {/* Order Number */}
                <section className="card mt-9 border-brand/20 bg-brand/5 p-5">
                    <p className="text-center text-xs font-bold uppercase tracking-widest text-brand">
                        Your Order Number
                    </p>

                    <div className="mt-2 flex items-center justify-center gap-3">
                        <p className="text-xl font-black tracking-wide">
                            {order.orderNumber}
                        </p>

                        <button
                            type="button"
                            onClick={() => copyText(order.orderNumber)}
                            className="rounded-lg p-2 text-brand transition hover:bg-brand/10"
                            aria-label="Copy order number"
                        >
                            <Copy size={17} />
                        </button>
                    </div>
                </section>

                {/* Tracking Code */}
                <section className="card mt-4 p-5">
                    <div className="flex items-center gap-2">
                        <ShieldCheck size={19} className="text-brand" />
                        <h2 className="font-bold">Your Private Tracking Code</h2>
                    </div>

                    <p className="mt-2 text-xs leading-relaxed text-muted">
                        Keep this code safe. You'll need it together with your Order Number to check your order status later.
                    </p>

                    <div className="mt-4 flex items-center justify-between gap-3 rounded-xl bg-surface-secondary p-3">
                        <p className="break-all font-mono text-sm font-bold tracking-wider">
                            {order.trackingCode}
                        </p>

                        <button
                            type="button"
                            onClick={() => copyText(order.trackingCode)}
                            className="shrink-0 rounded-lg border border-theme p-2 text-muted transition hover:border-brand hover:text-brand"
                            aria-label="Copy tracking code"
                        >
                            <Copy size={16} />
                        </button>
                    </div>

                    <p className="mt-3 text-xs text-amber-600 dark:text-amber-400">
                        Do not share your private tracking code with anyone.
                    </p>
                </section>

                {/* Order Details */}
                <section className="card mt-4 p-5">
                    <div className="mb-4 flex items-center gap-2">
                        <Package size={19} className="text-brand" />
                        <h2 className="font-bold">Order Details</h2>
                    </div>

                    <div className="flex items-center justify-between gap-3">
                        <div>
                            <p className="font-bold">
                                {order.product.amount} Diamonds
                            </p>

                            <p className="mt-1 text-xs text-muted">
                                Mobile Legends: Bang Bang
                            </p>
                        </div>

                        <p className="font-black text-brand">
                            {formatPrice(order.product.price)}
                        </p>
                    </div>

                    <div className="my-4 border-t border-theme" />

                    <div className="space-y-3 text-sm">
                        <div className="flex justify-between gap-3">
                            <span className="text-muted">In-Game Name</span>
                            <span className="text-right font-semibold">
                                {order.gameName}
                            </span>
                        </div>

                        <div className="flex justify-between gap-3">
                            <span className="text-muted">Player ID</span>
                            <span className="font-semibold">
                                {order.playerId}
                            </span>
                        </div>

                        <div className="flex justify-between gap-3">
                            <span className="text-muted">Server ID</span>
                            <span className="font-semibold">
                                {order.serverId}
                            </span>
                        </div>

                        <div className="flex justify-between gap-3">
                            <span className="text-muted">Payment Method</span>
                            <span className="font-semibold">
                                {order.paymentMethod}
                            </span>
                        </div>
                    </div>
                </section>

                {/* Status */}
                <section className="card mt-4 p-5">
                    <h2 className="mb-4 font-bold">Current Status</h2>

                    <div className="space-y-4">
                        <div className="flex items-start gap-3">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-amber-100 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400">
                                <Clock size={18} />
                            </div>

                            <div>
                                <p className="text-sm font-bold">
                                    Pending Payment Verification
                                </p>

                                <p className="mt-1 text-xs text-muted">
                                    We will check your payment manually.
                                </p>
                            </div>
                        </div>

                        <div className="flex items-start gap-3">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-surface-secondary text-muted">
                                <Gem size={18} />
                            </div>

                            <div>
                                <p className="text-sm font-bold">
                                    Not Yet Processing
                                </p>

                                <p className="mt-1 text-xs text-muted">
                                    Your preorder will begin after payment verification.
                                </p>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Navigation */}
                <div className="mt-6 space-y-3">
                    <Link
                        to="/track-order"
                        state={{
                            orderNumber: order.orderNumber,
                            trackingCode: order.trackingCode,
                        }}
                        className="btn-primary w-full py-4 text-sm"
                    >
                        Track Your Order
                        <ArrowRight size={18} />
                    </Link>

                    <Link
                        to="/"
                        className="block rounded-xl border border-theme px-6 py-3 text-center text-sm font-bold transition hover:border-brand hover:bg-surface-secondary"
                    >
                        Back to Home
                    </Link>
                </div>

                <p className="mt-6 text-center text-xs leading-relaxed text-muted">
                    Please save your Order Number and Tracking Code. You'll need both to check your preorder later.
                </p>
            </main>

            <Footer />
        </div>
    )
}

export default OrderConfirmation
