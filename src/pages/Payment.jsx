
import { useState } from 'react'
import { useLocation, useNavigate, Navigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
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
        icon: Wallet,
        accountName: 'Your KBZPay Account Name',
        phone: '09 XXX XXX XXX',
    },
    {
        id: 'wavepay',
        icon: Smartphone,
        accountName: 'Your WavePay Account Name',
        phone: '09 XXX XXX XXX',
    },
]

function Payment() {
    const { t } = useTranslation()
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
        missingRequirements.push('selectMethod')
    }

    if (!paymentProof) {
        missingRequirements.push('uploadProof')
    }

    if (!purchaseConfirmed) {
        missingRequirements.push('confirmPurchase')
    }

    if (!preorderAcknowledged) {
        missingRequirements.push('acknowledgePreorder')
    }

    const handleFileChange = (event) => {
        const file = event.target.files?.[0]
        if (!file) return

        const allowedTypes = ['image/jpeg', 'image/png', 'image/webp']

        if (!allowedTypes.includes(file.type)) {
            alert(t('payment.alerts.invalidFileType'))
            event.target.value = ''
            return
        }

        if (file.size > 5 * 1024 * 1024) {
            alert(t('payment.alerts.fileTooLarge'))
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
            alert(t('payment.alerts.selectMethod'))
            return
        }

        if (!paymentProof) {
            alert(t('payment.alerts.uploadProof'))
            return
        }

        if (!purchaseConfirmed || !preorderAcknowledged) {
            alert(t('payment.alerts.confirmStatements'))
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
                paymentMethod: t(`payment.methods.${activeMethod.id}`),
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
                    {t('payment.backToCheckout')}
                </button>

                {/* Page Heading */}
                <div className="mb-8">
                    <p className="text-sm font-bold uppercase tracking-widest text-brand">
                        {t('payment.finalStep')}
                    </p>

                    <h1 className="mt-2 text-3xl font-black sm:text-4xl">
                        {t('payment.title')}
                    </h1>

                    <p className="mt-3 text-sm text-muted">
                        {t('payment.description')}
                    </p>
                </div>

                <div className="space-y-5">

                    {/* Order Summary */}
                    <section className="card bg-surface-secondary p-5">
                        <div className="mb-4 flex items-center gap-2">
                            <Gem size={19} className="text-brand" />
                            <h2 className="font-bold">
                                {t('payment.orderSummary')}
                            </h2>
                        </div>

                        <div className="flex items-center justify-between gap-4">
                            <div>
                                <p className="font-bold">
                                    {product.amount} {t('payment.diamonds')}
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
                                    {t('payment.gameName')}
                                </span>

                                <span className="break-all text-right font-semibold">
                                    {order.gameName}
                                </span>
                            </div>

                            <div className="flex items-center justify-between gap-3 text-sm">
                                <span className="text-muted">
                                    {t('payment.playerId')}
                                </span>

                                <span className="font-semibold">
                                    {order.playerId}
                                </span>
                            </div>

                            <div className="flex items-center justify-between gap-3 text-sm">
                                <span className="text-muted">
                                    {t('payment.serverId')}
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
                                {t('payment.chooseMethod')}
                            </h2>

                            <p className="mt-1 text-xs text-muted">
                                {t('payment.chooseMethodDescription')}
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
                                                {t(`payment.methods.${method.id}`)}
                                            </p>

                                            <p className="mt-1 text-xs text-muted">
                                                {t('payment.mobilePayment')}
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
                                {t('payment.selectMethodHint')}
                            </p>
                        )}
                    </section>

                    {/* Selected Payment Details */}
                    {activeMethod && (
                        <section className="card border-brand/30 bg-brand/5 p-5">

                            <div className="mb-5">
                                <p className="text-xs font-bold uppercase tracking-widest text-brand">
                                    {t('payment.paymentInstructions')}
                                </p>

                                <h2 className="mt-1 text-xl font-black">
                                    {t('payment.payWith', {
                                        method: t(`payment.methods.${activeMethod.id}`),
                                    })}
                                </h2>

                                <p className="mt-2 text-sm text-muted">
                                    {t('payment.sendExactAmount')}
                                </p>
                            </div>

                            {/* Account Details */}
                            <div className="grid grid-cols-2 gap-4 rounded-xl border border-theme bg-surface p-4">

                                <div className="min-w-0">
                                    <p className="text-xs text-muted">
                                        {t('payment.accountName')}
                                    </p>

                                    <p className="mt-1 break-words text-sm font-bold">
                                        {activeMethod.accountName}
                                    </p>
                                </div>

                                <div className="min-w-0">
                                    <p className="text-xs text-muted">
                                        {t('payment.phoneNumber')}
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
                                            aria-label={t('payment.copyPhoneNumber')}
                                            title={t('payment.copyPhoneNumber')}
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
                                    {t('payment.qrLabels', {
                                        method: t(`payment.methods.${activeMethod.id}`),
                                    })}
                                </p>

                                <div className="mx-auto mt-3 flex aspect-square w-40 max-w-full flex-col items-center justify-center rounded-xl bg-surface-secondary text-muted">
                                    <QrCode size={55} />

                                    <p className="mt-2 text-xs">
                                        {t('payment.qrPlaceholder')}
                                    </p>
                                </div>

                                <p className="mt-3 text-xs text-muted">
                                    {t('payment.qrNotice')}
                                </p>
                            </div>

                            {/* Amount */}
                            <div className="mt-4 flex items-center justify-between rounded-xl bg-brand/10 p-4">
                                <span className="text-sm font-semibold">
                                    {t('payment.amountToPay')}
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
                                {t('payment.uploadReceipt')}
                            </h2>

                            <p className="mt-1 text-xs text-muted">
                                {t('payment.uploadReceiptDescription')}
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
                                    {t('payment.clickToUpload')}
                                </p>

                                <p className="mt-2 text-xs text-muted">
                                    {t('payment.fileRequirements')}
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
                                    alt={t('payment.receiptPreview')}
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
                                        aria-label={t('payment.removeReceipt')}
                                        title={t('payment.removeReceipt')}
                                    >
                                        <X size={17} />
                                    </button>
                                </div>
                            </div>
                        )}

                        {!paymentProof && (
                            <p className="mt-3 text-xs text-amber-600 dark:text-amber-400">
                                {t('payment.receiptRequired')}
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
                            {t('payment.verificationNotice')}
                        </p>
                    </div>

                    {/* Purchase Confirmation */}
                    <section className="card border-brand/20 bg-brand/5 p-5">

                        <div className="mb-4">
                            <h2 className="font-bold">
                                {t('payment.confirmPreorder')}
                            </h2>

                            <p className="mt-1 text-xs text-muted">
                                {t('payment.confirmPreorderDescription')}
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
                                        {t('payment.purchaseConfirmation')}
                                    </span>

                                    <span className="mt-1 block text-xs text-muted">
                                        {t('payment.totalAmount', {
                                            amount: formatPrice(product.price),
                                        })}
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
                                        {t('payment.preorderAcknowledgement')}
                                    </span>

                                    <span className="mt-1 block text-xs text-muted">
                                        {t('payment.receiptDoesNotGuarantee')}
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
                            {t('payment.submitPreorder')}
                        </span>
                    </button>

                    {/* Completion Checklist */}
                    {missingRequirements.length > 0 ? (
                        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-500/20 dark:bg-amber-500/5">
                            <p className="mb-2 text-sm font-bold text-amber-700 dark:text-amber-400">
                                {t('payment.almostThere')}
                            </p>

                            <ul className="space-y-2">
                                {missingRequirements.map((item) => (
                                    <li
                                        key={item}
                                        className="flex items-start gap-2 text-xs text-amber-700 dark:text-amber-300"
                                    >
                                        <span>•</span>
                                        {t(`payment.requirements.${item}`)}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ) : (
                        <p className="text-center text-sm font-medium text-green-600 dark:text-green-400">
                            <CheckCircle2 size={16} className="mr-1 inline" />
                            {t('payment.everythingReady')}
                        </p>
                    )}

                    <p className="text-center text-xs text-muted">
                        {t('payment.submitNotice')}
                    </p>

                </div>
            </main>

            <Footer />
        </div>
    )
}

export default Payment
