
import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
    Search,
    Hash,
    UserRound,
    Server,
    ShieldCheck,
    ArrowRight,
    Package,
    CheckCircle2,
    Clock3,
    Circle,
} from 'lucide-react'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'


function OrderResultPreview() {
    const steps = [
        {
            title: 'Order Submitted',
            description: 'Your preorder request has been received.',
            status: 'done',
        },
        {
            title: 'Payment Verification',
            description: 'Your payment is waiting to be checked.',
            status: 'current',
        },
        {
            title: 'Preorder Processing',
            description: 'Your order will be processed after payment verification.',
            status: 'upcoming',
        },
        {
            title: 'Completed',
            description: 'Your preorder has been fulfilled.',
            status: 'upcoming',
        },
    ]

    return (
        <section className="mt-6 rounded-2xl border border-gray-200 p-5 dark:border-white/10">
            <div className="mb-5 flex items-center justify-between gap-3">
                <h2 className="font-bold">Order Details</h2>
                <span className="rounded-full bg-purple-100 px-3 py-1 text-xs font-bold text-purple-700 dark:bg-purple-500/15 dark:text-purple-300">
                    Preview Only
                </span>
            </div>

            <div className="flex items-center justify-between gap-3">
                <div>
                    <p className="text-xs text-gray-500">Order Number</p>
                    <p className="mt-1 font-bold">LMTH-12345678</p>
                </div>
                <Package size={24} className="text-purple-500" />
            </div>

            <div className="my-5 border-t border-gray-200 dark:border-white/10" />

            <div className="grid grid-cols-2 gap-4">
                <div>
                    <p className="text-xs text-gray-500">Package</p>
                    <p className="mt-1 text-sm font-bold">100 Diamonds</p>
                </div>
                <div>
                    <p className="text-xs text-gray-500">Total Amount</p>
                    <p className="mt-1 text-sm font-bold">12,500 MMK</p>
                </div>
                <div>
                    <p className="text-xs text-gray-500">Player ID</p>
                    <p className="mt-1 text-sm font-bold">123456789</p>
                </div>
                <div>
                    <p className="text-xs text-gray-500">Server ID</p>
                    <p className="mt-1 text-sm font-bold">1234</p>
                </div>
            </div>

            <div className="my-5 border-t border-gray-200 dark:border-white/10" />

            <div className="space-y-4">
                <div>
                    <p className="mb-2 text-xs font-semibold text-gray-500">
                        PAYMENT STATUS
                    </p>
                    <span className="inline-flex rounded-full bg-amber-100 px-3 py-1.5 text-xs font-bold text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">
                        Pending Verification
                    </span>
                </div>

                <div>
                    <p className="mb-2 text-xs font-semibold text-gray-500">
                        PREORDER STATUS
                    </p>
                    <span className="inline-flex rounded-full bg-gray-100 px-3 py-1.5 text-xs font-bold text-gray-700 dark:bg-white/10 dark:text-gray-300">
                        Pending
                    </span>
                </div>
            </div>

            <div className="my-5 border-t border-gray-200 dark:border-white/10" />

            <h3 className="mb-5 font-bold">Order Progress</h3>

            <div className="space-y-5">
                {steps.map((step) => (
                    <div key={step.title} className="flex gap-3">
                        <div className="mt-0.5 shrink-0">
                            {step.status === 'done' ? (
                                <CheckCircle2
                                    size={21}
                                    className="text-green-500"
                                />
                            ) : step.status === 'current' ? (
                                <Clock3
                                    size={21}
                                    className="text-amber-500"
                                />
                            ) : (
                                <Circle
                                    size={21}
                                    className="text-gray-300 dark:text-gray-600"
                                />
                            )}
                        </div>

                        <div>
                            <p className={`text-sm font-bold ${step.status === 'upcoming'
                                ? 'text-gray-400'
                                : ''
                                }`}>
                                {step.title}
                            </p>
                            <p className="mt-1 text-xs leading-relaxed text-gray-500">
                                {step.description}
                            </p>
                        </div>
                    </div>
                ))}
            </div>

            <div className="mt-5 rounded-xl bg-purple-50 p-4 dark:bg-purple-500/10">
                <p className="text-xs font-bold text-purple-700 dark:text-purple-300">
                    Admin Update
                </p>
                <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">
                    Your payment is waiting for manual verification. Thank you for your patience!
                </p>
            </div>

            <p className="mt-4 text-center text-xs text-gray-400">
                This is a design preview, not a real customer order.
            </p>
        </section>
    )
}


function TrackOrder() {
    const [searchType, setSearchType] = useState('order')
    const [orderNumber, setOrderNumber] = useState('')
    const [trackingCode, setTrackingCode] = useState('')
    const [playerId, setPlayerId] = useState('')
    const [serverId, setServerId] = useState('')
    const [message, setMessage] = useState('')

    const handleSearch = (event) => {
        event.preventDefault()
        setMessage('')

        if (searchType === 'order') {
            if (!orderNumber.trim() || !trackingCode.trim()) {
                setMessage('Please enter your Order Number and Tracking Code.')
                return
            }
        } else {
            if (!playerId.trim() || !serverId.trim()) {
                setMessage('Please enter your Player ID and Server ID.')
                return
            }

            if (!/^\d+$/.test(playerId.trim()) || !/^\d+$/.test(serverId.trim())) {
                setMessage('Player ID and Server ID must contain numbers only.')
                return
            }
        }

        setMessage('Order tracking will be available once the database is connected.')
    }

    const changeSearchType = (type) => {
        setSearchType(type)
        setMessage('')
    }

    return (
        <div className="min-h-screen bg-white text-gray-900 dark:bg-[#0b0615] dark:text-white">
            <Navbar />

            <main className="mx-auto max-w-2xl px-5 py-12 sm:py-16">
                <div className="text-center">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-purple-100 text-purple-600 dark:bg-purple-500/15 dark:text-purple-400">
                        <Package size={27} />
                    </div>

                    <p className="mt-5 text-sm font-bold uppercase tracking-widest text-purple-500">
                        Order Tracking
                    </p>

                    <h1 className="mt-2 text-3xl font-black sm:text-4xl">
                        Track Your Order
                    </h1>

                    <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-gray-500 dark:text-gray-400">
                        Check your MLBB diamond preorder status anytime.
                    </p>
                </div>

                <section className="mt-9 rounded-2xl border border-gray-200 p-5 sm:p-6 dark:border-white/10">
                    <h2 className="font-bold">Choose a Search Method</h2>
                    <p className="mt-1 text-xs text-gray-500">
                        Select how you want to find your order.
                    </p>

                    <div className="mt-5 grid grid-cols-2 gap-3">
                        <button
                            type="button"
                            onClick={() => changeSearchType('order')}
                            className={`flex items-center justify-center gap-2 rounded-xl border p-3 text-sm font-bold transition ${searchType === 'order'
                                ? 'border-purple-500 bg-purple-50 text-purple-700 dark:bg-purple-500/10 dark:text-purple-300'
                                : 'border-gray-200 text-gray-500 hover:border-purple-300 dark:border-white/10'
                                }`}
                        >
                            <Hash size={17} />
                            Order Number
                        </button>

                        <button
                            type="button"
                            onClick={() => changeSearchType('player')}
                            className={`flex items-center justify-center gap-2 rounded-xl border p-3 text-sm font-bold transition ${searchType === 'player'
                                ? 'border-purple-500 bg-purple-50 text-purple-700 dark:bg-purple-500/10 dark:text-purple-300'
                                : 'border-gray-200 text-gray-500 hover:border-purple-300 dark:border-white/10'
                                }`}
                        >
                            <UserRound size={17} />
                            Player ID
                        </button>
                    </div>

                    <form onSubmit={handleSearch} className="mt-6 space-y-4">
                        {searchType === 'order' ? (
                            <>
                                <div>
                                    <label className="mb-2 block text-sm font-semibold">
                                        Order Number
                                    </label>
                                    <input
                                        type="text"
                                        value={orderNumber}
                                        onChange={(event) => setOrderNumber(event.target.value)}
                                        placeholder="Example: LMTH-12345678"
                                        className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-purple-500 dark:border-white/10 dark:bg-white/5"
                                    />
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-semibold">
                                        Private Tracking Code
                                    </label>
                                    <input
                                        type="text"
                                        value={trackingCode}
                                        onChange={(event) => setTrackingCode(event.target.value)}
                                        placeholder="Enter your tracking code"
                                        className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-purple-500 dark:border-white/10 dark:bg-white/5"
                                    />
                                    <p className="mt-2 text-xs text-gray-500">
                                        You received this code on your order confirmation page.
                                    </p>
                                </div>
                            </>
                        ) : (
                            <>
                                <div>
                                    <label className="mb-2 flex items-center gap-2 text-sm font-semibold">
                                        <UserRound size={16} className="text-purple-500" />
                                        Player ID
                                    </label>
                                    <input
                                        type="text"
                                        inputMode="numeric"
                                        value={playerId}
                                        onChange={(event) => setPlayerId(event.target.value)}
                                        placeholder="Enter your MLBB Player ID"
                                        className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-purple-500 dark:border-white/10 dark:bg-white/5"
                                    />
                                </div>

                                <div>
                                    <label className="mb-2 flex items-center gap-2 text-sm font-semibold">
                                        <Server size={16} className="text-purple-500" />
                                        Server ID (Zone ID)
                                    </label>
                                    <input
                                        type="text"
                                        inputMode="numeric"
                                        value={serverId}
                                        onChange={(event) => setServerId(event.target.value)}
                                        placeholder="Enter your Server ID"
                                        className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-purple-500 dark:border-white/10 dark:bg-white/5"
                                    />
                                </div>
                            </>
                        )}

                        {message && (
                            <p className="rounded-xl bg-purple-50 p-3 text-sm text-purple-700 dark:bg-purple-500/10 dark:text-purple-300">
                                {message}
                            </p>
                        )}

                        <button
                            type="submit"
                            className="flex w-full items-center justify-center gap-2 rounded-xl bg-purple-600 px-6 py-4 text-sm font-bold text-white transition hover:bg-purple-700"
                        >
                            <Search size={18} />
                            Search My Orders
                        </button>
                    </form>
                </section>

                <div className="mt-5 flex gap-3 rounded-xl border border-gray-200 p-4 dark:border-white/10">
                    <ShieldCheck size={21} className="shrink-0 text-purple-500" />
                    <div>
                        <p className="text-sm font-bold">Your information is protected</p>
                        <p className="mt-1 text-xs leading-relaxed text-gray-500">
                            Order Number searches require your private Tracking Code. Player ID searches will only show basic order status, not payment receipts or private contact details.
                        </p>
                    </div>
                </div>

                <OrderResultPreview />

                <p className="mt-7 text-center text-sm text-gray-500">
                    Haven't placed an order yet?{' '}
                    <Link
                        to="/diamonds"
                        className="font-bold text-purple-600 hover:text-purple-500 dark:text-purple-400"
                    >
                        Browse Diamonds
                        <ArrowRight size={14} className="ml-1 inline" />
                    </Link>
                </p>
            </main>

            <Footer />
        </div>
    )
}

export default TrackOrder
