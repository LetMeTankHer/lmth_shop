
import { useState } from 'react'
import { useLocation, useNavigate, Navigate } from 'react-router-dom'
import {
    Gem,
    ArrowLeft,
    ShieldCheck,
    Upload,
    Image as ImageIcon,
    X,
    Smartphone,
    Wallet,
    QrCode,
    CheckCircle2,
    Copy,
} from 'lucide-react'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'

const paymentMethods = [
    {
        id: 'kbzpay',
        name: 'KBZPay',
        icon: Wallet,
        accountName: 'Your KBZPay Account Name',
        phone: '09 XXX XXX XXX',
        qrLabel: 'KBZPay QR Code',
    },
    {
        id: 'wavepay',
        name: 'WavePay',
        icon: Smartphone,
        accountName: 'Your WavePay Account Name',
        phone: '09 XXX XXX XXX',
        qrLabel: 'WavePay QR Code',
    },
]

function Payment() {
    const location = useLocation()
    const navigate = useNavigate()
    const order = location.state

    const [selectedMethod, setSelectedMethod] = useState('')
    const [paymentProof, setPaymentProof] = useState(null)
    const [previewUrl, setPreviewUrl] = useState('')
    const [purchaseConfirmed, setPurchaseConfirmed] = useState(false)
    const [preorderAcknowledged, setPreorderAcknowledged] = useState(false)

    const product = order?.product

    const activeMethod = paymentMethods.find(
        (method) => method.id === selectedMethod
    )

    const formatPrice = (price) =>
        `${Number(price).toLocaleString('en-US')} MMK`

    const missingRequirements = []

    if (!selectedMethod) {
        missingRequirements.push('Select a payment method.')
    }

    if (!paymentProof) {
        missingRequirements.push('Upload your payment screenshot.')
    }

    if (!purchaseConfirmed) {
        missingRequirements.push('Confirm that you want to purchase this package.')
    }

    if (!preorderAcknowledged) {
        missingRequirements.push('Acknowledge the preorder and manual verification terms.')
    }

    const handleFileChange = (event) => {
        const file = event.target.files?.[0]
        if (!file) return

        const allowedTypes = ['image/jpeg', 'image/png', 'image/webp']

        if (!allowedTypes.includes(file.type)) {
            alert('Please upload a JPG, PNG, or WEBP image.')
            event.target.value = ''
            return
        }

        if (file.size > 5 * 1024 * 1024) {
            alert('Image must be smaller than 5 MB.')
            event.target.value = ''
            return
        }

        if (previewUrl) {
            URL.revokeObjectURL(previewUrl)
        }

        setPaymentProof(file)
        setPreviewUrl(URL.createObjectURL(file))
    }

    const removeFile = () => {
        if (previewUrl) {
            URL.revokeObjectURL(previewUrl)
        }

        setPaymentProof(null)
        setPreviewUrl('')

        const input = document.getElementById('payment-proof')
        if (input) input.value = ''
    }

    const handleSubmit = () => {
        if (!selectedMethod || !activeMethod) {
            alert('Please select a payment method.')
            return
        }

        if (!paymentProof) {
            alert('Please upload your payment screenshot.')
            return
        }

        if (!purchaseConfirmed || !preorderAcknowledged) {
            alert('Please confirm both statements before submitting.')
            return
        }

        const orderNumber = `LMTH-${Date.now().toString().slice(-8)}`

        const trackingCode = crypto.randomUUID()
            .replaceAll('-', '')
            .slice(0, 12)
            .toUpperCase()

        navigate('/order-confirmation', {
            state: {
                product,
                gameName: order.gameName,
                playerId: order.playerId,
                serverId: order.serverId,
                contactDetail: order.contactDetail,
                paymentMethod: activeMethod.name,
                orderNumber,
                trackingCode,
            },
        })
    }

    // Protect the Payment page
    if (
        !product ||
        !order?.playerId ||
        !order?.serverId ||
        !order?.gameName
    ) {
        return <Navigate to="/diamonds" replace />
    }

    return (
        <div className="min-h-screen bg-theme text-content">
            <Navbar />

            <main className="mx-auto max-w-3xl px-5 py-10 pt-28 sm:py-14 sm:pt-32">

                {/* Back Button */}
                <button
                    type="button"
                    onClick={() => navigate(-1)}
                    className="mb-7 inline-flex items-center gap-2 text-sm font-medium text-muted transition hover:text-brand"
                >
                    <ArrowLeft size={17} />
                    Back to Checkout
                </button>

                {/* Page Heading */}
                <div className="mb-8">
                    <p className="text-sm font-bold uppercase tracking-widest text-brand">
                        Final Step
                    </p>

                    <h1 className="mt-2 text-3xl font-black sm:text-4xl">
                        Complete Your Payment
                    </h1>

                    <p className="mt-3 text-sm text-muted">
                        Select a payment method and upload your payment receipt.
                    </p>
                </div>

                <div className="space-y-5">

                    {/* Order Summary */}
                    <section className="card bg-surface-secondary p-5">
                        <div className="mb-4 flex items-center gap-2">
                            <Gem size={19} className="text-brand" />
                            <h2 className="font-bold">Order Summary</h2>
                        </div>

                        <div className="flex items-center justify-between gap-4">
                            <div>
                                <p className="font-bold">
                                    {product.amount} Diamonds
                                </p>

                                <p className="mt-1 text-xs text-muted">
                                    Mobile Legends: Bang Bang
                                </p>
                            </div>

                            <p className="text-lg font-black text-brand">
                                {formatPrice(product.price)}
                            </p>
                        </div>

                        <div className="mt-4 space-y-3 border-t border-theme pt-4">

                            <div className="flex items-center justify-between gap-3 text-sm">
                                <span className="text-muted">
                                    In-Game Name
                                </span>

                                <span className="break-all text-right font-semibold">
                                    {order.gameName}
                                </span>
                            </div>

                            <div className="flex items-center justify-between gap-3 text-sm">
                                <span className="text-muted">
                                    Player ID
                                </span>

                                <span className="font-semibold">
                                    {order.playerId}
                                </span>
                            </div>

                            <div className="flex items-center justify-between gap-3 text-sm">
                                <span className="text-muted">
                                    Server ID
                                </span>

                                <span className="font-semibold">
                                    {order.serverId}
                                </span>
                            </div>

                        </div>
                    </section>

                    {/* Payment Method Selection */}
                    <section className="card p-5">
                        <div className="mb-4">
                            <h2 className="font-bold">
                                Choose Payment Method
                            </h2>

                            <p className="mt-1 text-xs text-muted">
                                Select how you want to pay.
                            </p>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            {paymentMethods.map((method) => {
                                const Icon = method.icon
                                const isSelected = selectedMethod === method.id

                                return (
                                    <button
                                        key={method.id}
                                        type="button"
                                        onClick={() => setSelectedMethod(method.id)}
                                        className={`relative flex items-center gap-3 rounded-xl border p-4 text-left transition ${isSelected
                                                ? 'border-brand bg-brand/5'
                                                : 'border-theme hover:border-brand/50'
                                            }`}
                                    >
                                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand/10 text-brand">
                                            <Icon size={21} />
                                        </div>

                                        <div>
                                            <p className="text-sm font-bold">
                                                {method.name}
                                            </p>

                                            <p className="mt-1 text-xs text-muted">
                                                Mobile payment
                                            </p>
                                        </div>

                                        {isSelected && (
                                            <CheckCircle2
                                                size={18}
                                                className="absolute right-2 top-2 text-brand"
                                            />
                                        )}
                                    </button>
                                )
                            })}
                        </div>

                        {!selectedMethod && (
                            <p className="mt-3 text-xs text-amber-600 dark:text-amber-400">
                                Please select a payment method to see the payment instructions.
                            </p>
                        )}
                    </section>

                    {/* Selected Payment Details */}
                    {activeMethod && (
                        <section className="card border-brand/30 bg-brand/5 p-5">

                            <div className="mb-5">
                                <p className="text-xs font-bold uppercase tracking-widest text-brand">
                                    Payment Instructions
                                </p>

                                <h2 className="mt-1 text-xl font-black">
                                    Pay with {activeMethod.name}
                                </h2>

                                <p className="mt-2 text-sm text-muted">
                                    Send the exact amount below to the account details provided.
                                </p>
                            </div>

                            {/* Account Details */}
                            <div className="grid grid-cols-2 gap-4 rounded-xl border border-theme bg-surface p-4">

                                <div className="min-w-0">
                                    <p className="text-xs text-muted">
                                        Account Name
                                    </p>

                                    <p className="mt-1 break-words text-sm font-bold">
                                        {activeMethod.accountName}
                                    </p>
                                </div>

                                <div className="min-w-0">
                                    <p className="text-xs text-muted">
                                        Phone Number
                                    </p>

                                    <div className="mt-1 flex items-center gap-2">
                                        <p className="min-w-0 break-all text-sm font-bold">
                                            {activeMethod.phone}
                                        </p>

                                        <button
                                            type="button"
                                            onClick={() => {
                                                navigator.clipboard?.writeText(activeMethod.phone)
                                            }}
                                            className="shrink-0 rounded-lg border border-theme p-2 text-muted transition hover:border-brand hover:text-brand"
                                            aria-label="Copy phone number"
                                        >
                                            <Copy size={15} />
                                        </button>
                                    </div>
                                </div>

                            </div>

                            {/* QR Code */}
                            <div className="mt-4 rounded-xl border border-dashed border-brand/40 bg-surface p-5 text-center">

                                <QrCode
                                    size={34}
                                    className="mx-auto text-brand"
                                />

                                <p className="mt-3 text-sm font-bold">
                                    {activeMethod.qrLabel}
                                </p>

                                <div className="mx-auto mt-3 flex aspect-square w-40 max-w-full flex-col items-center justify-center rounded-xl bg-surface-secondary text-muted">
                                    <QrCode size={55} />

                                    <p className="mt-2 text-xs">
                                        QR code placeholder
                                    </p>
                                </div>

                                <p className="mt-3 text-xs text-muted">
                                    Your actual payment QR code will be added here.
                                </p>
                            </div>

                            {/* Amount */}
                            <div className="mt-4 flex items-center justify-between rounded-xl bg-brand/10 p-4">
                                <span className="text-sm font-semibold">
                                    Amount to Pay
                                </span>

                                <span className="text-lg font-black text-brand">
                                    {formatPrice(product.price)}
                                </span>
                            </div>

                        </section>
                    )}

                    {/* Upload Payment Proof */}
                    <section className="card p-5">

                        <div className="mb-4">
                            <h2 className="font-bold">
                                Upload Payment Receipt
                            </h2>

                            <p className="mt-1 text-xs text-muted">
                                After making your payment, upload a screenshot of the receipt.
                            </p>
                        </div>

                        {!previewUrl ? (
                            <label
                                htmlFor="payment-proof"
                                className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-theme px-4 py-9 text-center transition hover:border-brand"
                            >
                                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-brand/10 text-brand">
                                    <Upload size={22} />
                                </div>

                                <p className="text-sm font-bold">
                                    Click to upload your receipt
                                </p>

                                <p className="mt-2 text-xs text-muted">
                                    JPG, PNG or WEBP · Maximum 5 MB
                                </p>

                                <input
                                    id="payment-proof"
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp"
                                    onChange={handleFileChange}
                                    className="hidden"
                                />
                            </label>
                        ) : (
                            <div className="relative overflow-hidden rounded-xl border border-theme">

                                <img
                                    src={previewUrl}
                                    alt="Payment receipt preview"
                                    className="max-h-72 w-full object-contain"
                                />

                                <div className="flex items-center justify-between gap-3 p-3">
                                    <div className="flex min-w-0 items-center gap-2">
                                        <ImageIcon
                                            size={17}
                                            className="shrink-0 text-brand"
                                        />

                                        <p className="truncate text-xs font-medium">
                                            {paymentProof?.name}
                                        </p>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={removeFile}
                                        className="rounded-lg p-2 text-red-500 transition hover:bg-red-500/10"
                                        aria-label="Remove uploaded receipt"
                                    >
                                        <X size={17} />
                                    </button>
                                </div>
                            </div>
                        )}

                        {!paymentProof && (
                            <p className="mt-3 text-xs text-amber-600 dark:text-amber-400">
                                A payment screenshot is required before you can submit your preorder.
                            </p>
                        )}

                    </section>

                    {/* Verification Notice */}
                    <div className="flex gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-500/20 dark:bg-amber-500/5">
                        <ShieldCheck
                            size={20}
                            className="shrink-0 text-amber-600 dark:text-amber-400"
                        />

                        <p className="text-xs leading-relaxed text-amber-800 dark:text-amber-200">
                            Your payment will be manually verified. Uploading a receipt does not automatically confirm your payment. Your order will be processed after the payment is received and verified.
                        </p>
                    </div>

                    {/* Purchase Confirmation */}
                    <section className="card border-brand/20 bg-brand/5 p-5">

                        <div className="mb-4">
                            <h2 className="font-bold">
                                Confirm Your Preorder
                            </h2>

                            <p className="mt-1 text-xs text-muted">
                                Please read and confirm before placing your order.
                            </p>
                        </div>

                        <div className="space-y-4">

                            <label className="flex cursor-pointer items-start gap-3">
                                <input
                                    type="checkbox"
                                    checked={purchaseConfirmed}
                                    onChange={(e) => setPurchaseConfirmed(e.target.checked)}
                                    className="mt-1 h-4 w-4 shrink-0 accent-cyan-600"
                                />

                                <span className="text-sm leading-relaxed">
                                    <span className="font-semibold">
                                        I confirm that I want to purchase this preorder package at the displayed price.
                                    </span>

                                    <span className="mt-1 block text-xs text-muted">
                                        Total amount: {formatPrice(product.price)}
                                    </span>
                                </span>
                            </label>

                            <label className="flex cursor-pointer items-start gap-3">
                                <input
                                    type="checkbox"
                                    checked={preorderAcknowledged}
                                    onChange={(e) => setPreorderAcknowledged(e.target.checked)}
                                    className="mt-1 h-4 w-4 shrink-0 accent-cyan-600"
                                />

                                <span className="text-sm leading-relaxed">
                                    <span className="font-semibold">
                                        I understand that this is a preorder and my payment must be manually verified before processing.
                                    </span>

                                    <span className="mt-1 block text-xs text-muted">
                                        Uploading a payment receipt does not guarantee payment verification.
                                    </span>
                                </span>
                            </label>

                        </div>
                    </section>

                    {/* Final Submit Button */}
                    <button
                        type="button"
                        disabled={missingRequirements.length > 0}
                        onClick={handleSubmit}
                        className="btn-primary w-full py-4 text-sm disabled:cursor-not-allowed disabled:opacity-40"
                    >
                        <span className="flex items-center justify-center gap-2">
                            <CheckCircle2 size={19} />
                            Confirm Preorder & Submit Payment
                        </span>
                    </button>

                    {/* Completion Checklist */}
                    {missingRequirements.length > 0 ? (
                        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-500/20 dark:bg-amber-500/5">
                            <p className="mb-2 text-sm font-bold text-amber-700 dark:text-amber-400">
                                Almost there! Please complete:
                            </p>

                            <ul className="space-y-2">
                                {missingRequirements.map((item) => (
                                    <li
                                        key={item}
                                        className="flex items-start gap-2 text-xs text-amber-700 dark:text-amber-300"
                                    >
                                        <span>•</span>
                                        {item}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ) : (
                        <p className="text-center text-sm font-medium text-green-600 dark:text-green-400">
                            <CheckCircle2 size={16} className="mr-1 inline" />
                            Everything is ready. You can submit your preorder!
                        </p>
                    )}

                    <p className="text-center text-xs text-muted">
                        By submitting, you confirm your preorder and payment information.
                    </p>

                </div>
            </main>

            <Footer />
        </div>
    )
}

export default Payment
