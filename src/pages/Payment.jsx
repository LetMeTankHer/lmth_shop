
import { useEffect, useState } from 'react'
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
import { getActivePaymentMethods } from '../services/paymentMethodService'
import { supabase } from '../lib/supabase'

const paymentMethodIcons = {
    kbzpay: Wallet,
    wavepay: Smartphone,
}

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

    const [paymentMethods, setPaymentMethods] = useState([])
    const [methodsLoading, setMethodsLoading] = useState(true)
    const [methodsError, setMethodsError] = useState('')
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [submitError, setSubmitError] = useState('')
    const [orderResult, setOrderResult] = useState(null)
    const [uploadComplete, setUploadComplete] = useState(false)
    const [showSuccessConfirmation, setShowSuccessConfirmation] = useState(false)
    const [orderAttemptStarted, setOrderAttemptStarted] = useState(false)

    const product = order?.product

    // Keep the same idempotency key for retries of this checkout in this tab.
    const checkoutIdentity = [
        product?.id || '',
        order?.gameName || '',
        order?.playerId || '',
        order?.serverId || '',
        order?.contactDetail || '',
    ].join('|')

    const checkoutStorageKey = product?.id
        ? `lmth_checkout_attempt_${encodeURIComponent(checkoutIdentity)}`
        : null

    useEffect(() => {
        let isMounted = true

        async function loadPaymentMethods() {
            try {
                setMethodsLoading(true)
                setMethodsError('')

                const methods = await getActivePaymentMethods()

                if (isMounted) {
                    setPaymentMethods(methods)

                    if (checkoutStorageKey) {
                        const savedAttempt = sessionStorage.getItem(checkoutStorageKey)

                        if (savedAttempt) {
                            try {
                                const parsedAttempt = JSON.parse(savedAttempt)

                                if (
                                    parsedAttempt.paymentMethodCode &&
                                    methods.some(
                                        (method) => method.code === parsedAttempt.paymentMethodCode
                                    )
                                ) {
                                    setSelectedMethod(parsedAttempt.paymentMethodCode)
                                    setOrderAttemptStarted(true)
                                } else {
                                    sessionStorage.removeItem(checkoutStorageKey)
                                }
                            } catch {
                                sessionStorage.removeItem(checkoutStorageKey)
                            }
                        }
                    }
                }
            } catch (error) {
                console.error('Failed to load payment methods:', error)

                if (isMounted) {
                    setMethodsError(
                        'Unable to load payment methods. Please try again.'
                    )
                }
            } finally {
                if (isMounted) {
                    setMethodsLoading(false)
                }
            }
        }

        loadPaymentMethods()

        return () => {
            isMounted = false
        }
    }, [checkoutStorageKey])

    // Clean up temporary image previews.
    useEffect(() => {
        return () => {
            if (previewUrl) {
                URL.revokeObjectURL(previewUrl)
            }
        }
    }, [previewUrl])

    const activeMethod = paymentMethods.find(
        (method) => method.code === selectedMethod
    )

    const getQrImageUrl = (path) => {
        if (!path) return ''

        const { data } = supabase.storage
            .from('payment-method-images')
            .getPublicUrl(path)

        return data.publicUrl
    }

    const formatPrice = (price) =>
        `${Number(price).toLocaleString('en-US')} MMK`

    const missingRequirements = []

    if (!selectedMethod || !activeMethod) {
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

        const allowedTypes = [
            'image/jpeg',
            'image/png',
            'image/webp',
        ]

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

        setPaymentProof(file)
        setPreviewUrl(URL.createObjectURL(file))
    }

    const removeFile = () => {
        setPaymentProof(null)
        setPreviewUrl('')

        const input = document.getElementById('payment-proof')
        if (input) input.value = ''
    }

    const handleSubmit = async () => {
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

        if (!product?.id || !checkoutStorageKey) {
            setSubmitError('Product information is missing. Please return to the shop and try again.')
            return
        }

        setIsSubmitting(true)
        setSubmitError('')

        try {
            let currentOrder = orderResult

            // Create the order once. Retries reuse the same order.
            if (!currentOrder) {
                let savedAttempt = null
                const savedValue = sessionStorage.getItem(checkoutStorageKey)

                if (savedValue) {
                    try {
                        savedAttempt = JSON.parse(savedValue)
                    } catch {
                        sessionStorage.removeItem(checkoutStorageKey)
                    }
                }

                if (
                    savedAttempt &&
                    savedAttempt.paymentMethodId !== activeMethod.id
                ) {
                    throw new Error(
                        'A previous order attempt uses a different payment method. Please use the originally selected method to continue.'
                    )
                }

                const idempotencyKey =
                    savedAttempt?.idempotencyKey || crypto.randomUUID()

                if (!savedAttempt) {
                    savedAttempt = {
                        idempotencyKey,
                        paymentMethodId: activeMethod.id,
                        paymentMethodCode: activeMethod.code,
                    }

                    sessionStorage.setItem(
                        checkoutStorageKey,
                        JSON.stringify(savedAttempt)
                    )
                }

                setOrderAttemptStarted(true)

                const { data: createdOrder, error: createError } =
                    await supabase.functions.invoke('create-order', {
                        body: {
                            productId: product.id,
                            paymentMethodId: activeMethod.id,
                            idempotencyKey,
                            gameName: order.gameName,
                            playerId: order.playerId,
                            serverId: order.serverId,
                            contactDetail: order.contactDetail || null,
                        },
                    })

                if (createError) {
                    throw new Error(
                        createdOrder?.error ||
                        createError.message ||
                        'Unable to create your order. Please try again.'
                    )
                }

                if (
                    !createdOrder?.success ||
                    !createdOrder?.orderId ||
                    !createdOrder?.orderNumber ||
                    !createdOrder?.trackingCode
                ) {
                    throw new Error(
                        createdOrder?.error || 'The order could not be confirmed.'
                    )
                }

                currentOrder = createdOrder
                setOrderResult(createdOrder)
            }

            // Upload the receipt only after the order exists.
            const formData = new FormData()
            formData.append('orderNumber', currentOrder.orderNumber)
            formData.append('trackingCode', currentOrder.trackingCode)
            formData.append('file', paymentProof)

            const { data: uploadData, error: uploadError } =
                await supabase.functions.invoke('upload-payment-proof', {
                    body: formData,
                })

            if (uploadError) {
                throw new Error(
                    uploadData?.error ||
                    uploadError.message ||
                    'Your order was created, but the receipt upload failed. Please try again.'
                )
            }

            if (!uploadData?.success) {
                throw new Error(
                    uploadData?.error ||
                    'Your order was created, but the receipt upload could not be confirmed.'
                )
            }

            setUploadComplete(true)
            setOrderAttemptStarted(true)
            setShowSuccessConfirmation(true)
        } catch (error) {
            console.error('Checkout submission failed:', error)
            setSubmitError(
                error instanceof Error
                    ? error.message
                    : 'Something went wrong. Please try again.'
            )
        } finally {
            setIsSubmitting(false)
        }
    }

    // Continue to the existing Order Confirmation page.
    const handleContinueToConfirmation = () => {
        if (!orderResult) return

        navigate('/order-confirmation', {
            replace: true,
            state: {
                product: {
                    ...product,
                    amount: product.amount ?? product.diamond_amount,
                },
                orderNumber: orderResult.orderNumber,
                trackingCode: orderResult.trackingCode,
                gameName: order.gameName,
                playerId: order.playerId,
                serverId: order.serverId,
                paymentMethod: activeMethod?.name || '',
            },
        })
    }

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

            <main className="mx-auto max-w-2xl px-4 pb-16 pt-28 sm:px-6 sm:pt-32">

                {/* Back Button */}
                <button
                    type="button"
                    onClick={() => navigate(-1)}
                    className="mb-7 inline-flex items-center gap-2 rounded-lg text-sm font-medium text-muted transition hover:text-brand"
                >
                    <ArrowLeft size={17} />
                    {t('payment.backToCheckout')}
                </button>

                {/* Page Heading */}
                <header className="mb-8">
                    <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand sm:text-sm">
                        {t('payment.finalStep')}
                    </p>

                    <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">
                        {t('payment.title')}
                    </h1>

                    <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted">
                        {t('payment.description')}
                    </p>
                </header>

                <div className="space-y-5">

                    {/* Order Summary */}
                    <section className="card bg-surface-secondary p-4 sm:p-5">
                        <div className="mb-4 flex items-center gap-2">
                            <Gem size={19} className="shrink-0 text-brand" />

                            <h2 className="text-base font-bold">
                                {t('payment.orderSummary')}
                            </h2>
                        </div>

                        <div className="flex items-center justify-between gap-4">
                            <div className="min-w-0">
                                <p className="text-base font-bold">
                                    {product.amount} {t('payment.diamonds')}
                                </p>

                                <p className="mt-1 text-xs text-muted">
                                    Mobile Legends: Bang Bang
                                </p>
                            </div>

                            <p className="shrink-0 text-lg font-black text-brand sm:text-xl">
                                {formatPrice(product.price)}
                            </p>
                        </div>

                        <div className="mt-4 space-y-3 border-t border-theme pt-4">
                            {[
                                {
                                    label: t('payment.gameName'),
                                    value: order.gameName,
                                },
                                {
                                    label: t('payment.playerId'),
                                    value: order.playerId,
                                },
                                {
                                    label: t('payment.serverId'),
                                    value: order.serverId,
                                },
                            ].map((item) => (
                                <div
                                    key={item.label}
                                    className="flex items-start justify-between gap-4 text-sm"
                                >
                                    <span className="shrink-0 text-muted">
                                        {item.label}
                                    </span>

                                    <span className="break-all text-right font-semibold">
                                        {item.value}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </section>

                    {/* Payment Method Selection */}
                    <section className="card p-4 sm:p-5">
                        <div className="mb-4">
                            <h2 className="text-base font-bold">
                                {t('payment.chooseMethod')}
                            </h2>

                            <p className="mt-1 text-xs leading-relaxed text-muted">
                                {t('payment.chooseMethodDescription')}
                            </p>
                        </div>

                        {methodsLoading && (
                            <p className="py-4 text-center text-sm text-muted">
                                Loading payment methods...
                            </p>
                        )}

                        {methodsError && (
                            <p className="rounded-xl bg-red-500/10 p-3 text-sm text-red-500">
                                {methodsError}
                            </p>
                        )}

                        {!methodsLoading &&
                            !methodsError &&
                            paymentMethods.length === 0 && (
                                <p className="rounded-xl bg-surface-secondary p-4 text-sm text-muted">
                                    No payment methods are currently available.
                                </p>
                            )}

                        {!methodsLoading &&
                            !methodsError &&
                            paymentMethods.length > 0 && (
                                <div className="grid grid-cols-2 gap-3">
                                    {paymentMethods.map((method) => {
                                        const Icon =
                                            paymentMethodIcons[method.code] || Wallet

                                        const isSelected =
                                            selectedMethod === method.code

                                        return (
                                            <button
                                                key={method.id}
                                                type="button"
                                                onClick={() => {
                                                    if (!orderAttemptStarted) {
                                                        setSelectedMethod(method.code)
                                                    }
                                                }}
                                                disabled={orderAttemptStarted}
                                                className={`relative flex min-w-0 items-center gap-2.5 rounded-xl border p-3 text-left transition-all disabled:cursor-not-allowed disabled:opacity-70 sm:gap-3 sm:p-4 ${isSelected
                                                    ? 'border-brand bg-brand/10 shadow-sm shadow-brand/10'
                                                    : 'border-theme bg-surface hover:border-brand/50 hover:bg-surface-secondary'
                                                    }`}
                                            >
                                                <div
                                                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${isSelected
                                                        ? 'bg-brand text-white'
                                                        : 'bg-brand/10 text-brand'
                                                        }`}
                                                >
                                                    <Icon size={20} />
                                                </div>

                                                <div className="min-w-0">
                                                    <p className="truncate text-sm font-bold">
                                                        {method.name}
                                                    </p>

                                                    <p className="mt-1 text-[11px] text-muted sm:text-xs">
                                                        {t('payment.mobilePayment')}
                                                    </p>
                                                </div>

                                                {isSelected && (
                                                    <CheckCircle2
                                                        size={17}
                                                        className="absolute right-2 top-2 text-brand"
                                                    />
                                                )}
                                            </button>
                                        )
                                    })}
                                </div>
                            )}

                        {!selectedMethod && !methodsLoading && (
                            <p className="mt-3 text-xs text-amber-600 dark:text-amber-400">
                                {t('payment.selectMethodHint')}
                            </p>
                        )}
                    </section>

                    {/* Selected Payment Details */}
                    {activeMethod && (
                        <section className="card border-brand/30 bg-brand/5 p-4 sm:p-5">

                            <div className="mb-5">
                                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-brand sm:text-xs">
                                    {t('payment.paymentInstructions')}
                                </p>

                                <h2 className="mt-2 text-lg font-black sm:text-xl">
                                    {t('payment.payWith', {
                                        method: activeMethod.name,
                                    })}
                                </h2>

                                <p className="mt-2 text-sm leading-relaxed text-muted">
                                    {t('payment.sendExactAmount')}
                                </p>
                            </div>

                            {/* Account Details */}
                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                <div className="min-w-0 rounded-xl border border-theme bg-surface p-4">
                                    <p className="text-xs font-medium text-muted">
                                        {t('payment.accountName')}
                                    </p>

                                    <p className="mt-2 break-words text-sm font-bold">
                                        {activeMethod.account_name || 'Not provided'}
                                    </p>
                                </div>

                                <div className="min-w-0 rounded-xl border border-theme bg-surface p-4">
                                    <p className="text-xs font-medium text-muted">
                                        {t('payment.phoneNumber')}
                                    </p>

                                    <div className="mt-1.5 flex items-center justify-between gap-2">
                                        <p className="min-w-0 break-all text-sm font-bold">
                                            {activeMethod.account_number || 'Not provided'}
                                        </p>

                                        {activeMethod.account_number && (
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    navigator.clipboard?.writeText(
                                                        activeMethod.account_number
                                                    )
                                                }}
                                                className="shrink-0 rounded-lg border border-theme p-2 text-muted transition hover:border-brand hover:text-brand"
                                                aria-label={t('payment.copyPhoneNumber')}
                                                title={t('payment.copyPhoneNumber')}
                                            >
                                                <Copy size={15} />
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {activeMethod.instructions && (
                                <p className="mt-4 text-sm leading-relaxed text-muted">
                                    {activeMethod.instructions}
                                </p>
                            )}

                            {/* QR Code */}
                            <div className="mt-6">
                                <div className="mb-3 flex items-center justify-between gap-3">
                                    <p className="text-sm font-bold">
                                        {activeMethod.name} QR Code
                                    </p>

                                    <span className="rounded-full bg-brand/10 px-3 py-1 text-xs font-semibold text-brand">
                                        Scan to pay
                                    </span>
                                </div>

                                {activeMethod.qr_image_path ? (
                                    <div className="flex justify-center">
                                        <img
                                            src={getQrImageUrl(activeMethod.qr_image_path)}
                                            alt={`${activeMethod.name} payment QR code`}
                                            className="block aspect-square w-full max-w-[320px] rounded-2xl object-contain"
                                            onError={(event) => {
                                                event.currentTarget.style.display = 'none'
                                                event.currentTarget.nextElementSibling?.classList.remove('hidden')
                                            }}
                                        />

                                        <div className="hidden aspect-square w-full max-w-[320px] items-center justify-center rounded-2xl bg-surface-secondary text-muted">
                                            <QrCode size={64} />
                                        </div>
                                    </div>
                                ) : (
                                    <div className="mx-auto flex aspect-square w-full max-w-[320px] items-center justify-center rounded-2xl bg-surface-secondary text-muted">
                                        <QrCode size={64} />
                                    </div>
                                )}
                            </div>

                            {/* Amount */}
                            <div className="mt-5 flex items-center justify-between gap-3 rounded-xl bg-brand/10 p-4">
                                <span className="text-sm font-semibold">
                                    {t('payment.amountToPay')}
                                </span>

                                <span className="shrink-0 text-lg font-black text-brand sm:text-xl">
                                    {formatPrice(product.price)}
                                </span>
                            </div>
                        </section>
                    )}

                    {/* Upload Payment Proof */}
                    <section className="card p-4 sm:p-5">
                        <div className="mb-4">
                            <h2 className="text-base font-bold">
                                {t('payment.uploadReceipt')}
                            </h2>

                            <p className="mt-1 text-xs leading-relaxed text-muted">
                                {t('payment.uploadReceiptDescription')}
                            </p>
                        </div>

                        {!previewUrl ? (
                            <label
                                htmlFor="payment-proof"
                                className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-theme px-4 py-8 text-center transition hover:border-brand hover:bg-brand/5 sm:py-10"
                            >
                                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-brand/10 text-brand">
                                    <Upload size={21} />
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
                            <div className="overflow-hidden rounded-xl border border-theme bg-surface">
                                <img
                                    src={previewUrl}
                                    alt={t('payment.receiptPreview')}
                                    className="max-h-80 w-full object-contain"
                                />

                                <div className="flex items-center justify-between gap-3 border-t border-theme p-3">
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
                                        className="shrink-0 rounded-lg p-2 text-red-500 transition hover:bg-red-500/10"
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
                    <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-500/20 dark:bg-amber-500/5">
                        <ShieldCheck
                            size={20}
                            className="mt-0.5 shrink-0 text-amber-600 dark:text-amber-400"
                        />

                        <p className="text-xs leading-relaxed text-amber-800 dark:text-amber-200">
                            {t('payment.verificationNotice')}
                        </p>
                    </div>

                    {/* Purchase Confirmation */}
                    <section className="card border-brand/20 bg-brand/5 p-4 sm:p-5">
                        <div className="mb-5">
                            <h2 className="text-base font-bold">
                                {t('payment.confirmPreorder')}
                            </h2>

                            <p className="mt-1 text-xs leading-relaxed text-muted">
                                {t('payment.confirmPreorderDescription')}
                            </p>
                        </div>

                        <div className="space-y-4">
                            <label className="flex cursor-pointer items-start gap-3">
                                <input
                                    type="checkbox"
                                    checked={purchaseConfirmed}
                                    onChange={(e) =>
                                        setPurchaseConfirmed(e.target.checked)
                                    }
                                    className="mt-1 h-4 w-4 shrink-0 accent-cyan-600"
                                />

                                <span className="text-sm leading-relaxed">
                                    <span className="font-semibold">
                                        {t('payment.purchaseConfirmation')}
                                    </span>

                                    <span className="mt-1 block text-xs leading-relaxed text-muted">
                                        {t('payment.totalAmount', {
                                            amount: formatPrice(product.price),
                                        })}
                                    </span>
                                </span>
                            </label>

                            <div className="border-t border-theme" />

                            <label className="flex cursor-pointer items-start gap-3">
                                <input
                                    type="checkbox"
                                    checked={preorderAcknowledged}
                                    onChange={(e) =>
                                        setPreorderAcknowledged(e.target.checked)
                                    }
                                    className="mt-1 h-4 w-4 shrink-0 accent-cyan-600"
                                />

                                <span className="text-sm leading-relaxed">
                                    <span className="font-semibold">
                                        {t('payment.preorderAcknowledgement')}
                                    </span>

                                    <span className="mt-1 block text-xs leading-relaxed text-muted">
                                        {t('payment.receiptDoesNotGuarantee')}
                                    </span>
                                </span>
                            </label>
                        </div>
                    </section>

                    {/* Final Submit Button */}
                    <button
                        type="button"
                        disabled={
                            missingRequirements.length > 0 ||
                            methodsLoading ||
                            !!methodsError ||
                            isSubmitting ||
                            uploadComplete
                        }
                        onClick={handleSubmit}
                        className="btn-primary w-full rounded-xl py-4 text-sm font-bold transition disabled:cursor-not-allowed disabled:opacity-40"
                    >
                        <span className="flex items-center justify-center gap-2">
                            <CheckCircle2 size={19} />
                            {isSubmitting
                                ? 'Processing...'
                                : uploadComplete
                                    ? 'Payment proof submitted'
                                    : orderResult
                                        ? 'Retry payment proof upload'
                                        : t('payment.submitPreorder')}
                        </span>
                    </button>

                    {/* Submission Error */}
                    {submitError && (
                        <div
                            role="alert"
                            className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm leading-relaxed text-red-700 dark:border-red-500/20 dark:bg-red-500/5 dark:text-red-300"
                        >
                            {submitError}

                            {orderResult && !uploadComplete && (
                                <p className="mt-2 text-xs">
                                    Your order has already been created. Keep this page open and retry the receipt upload.
                                </p>
                            )}
                        </div>
                    )}

                    {/* Simple Success Confirmation */}
                    {showSuccessConfirmation && orderResult && (
                        <div className="rounded-xl border border-green-500/30 bg-green-500/5 p-4">
                            <div className="flex items-start gap-3">
                                <CheckCircle2
                                    size={20}
                                    className="mt-0.5 shrink-0 text-green-500"
                                />

                                <div className="min-w-0 flex-1">
                                    <h2 className="text-sm font-bold">
                                        Preorder submitted successfully!
                                    </h2>

                                    <p className="mt-1 text-xs leading-relaxed text-muted">
                                        Your payment screenshot has been submitted.
                                        Your payment will be verified manually.
                                    </p>

                                    <button
                                        type="button"
                                        onClick={handleContinueToConfirmation}
                                        className="btn-primary mt-4 w-full rounded-lg py-3 text-sm font-bold"
                                    >
                                        Continue
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Completion Checklist */}
                    {missingRequirements.length > 0 ? (
                        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-500/20 dark:bg-amber-500/5">
                            <p className="mb-3 text-sm font-bold text-amber-700 dark:text-amber-400">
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

                    <p className="px-4 text-center text-xs leading-relaxed text-muted">
                        {t('payment.submitNotice')}
                    </p>
                </div>
            </main>

            <Footer />
        </div>
    )
}

export default Payment
