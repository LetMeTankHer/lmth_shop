
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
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
    const { t } = useTranslation()

    const steps = [
        {
            title: t('trackOrder.steps.submitted'),
            description: t('trackOrder.steps.submittedDescription'),
            status: 'done',
        },
        {
            title: t('trackOrder.steps.verification'),
            description: t('trackOrder.steps.verificationDescription'),
            status: 'current',
        },
        {
            title: t('trackOrder.steps.processing'),
            description: t('trackOrder.steps.processingDescription'),
            status: 'upcoming',
        },
        {
            title: t('trackOrder.steps.completed'),
            description: t('trackOrder.steps.completedDescription'),
            status: 'upcoming',
        },
    ]

    return (
        <section className="card mt-6 p-5">
            <div className="mb-5 flex items-center justify-between gap-3">
                <h2 className="font-bold">{t('trackOrder.preview.orderDetails')}</h2>
                <span className="rounded-full bg-brand/10 px-3 py-1 text-xs font-bold text-brand">
                    {t('trackOrder.preview.previewOnly')}
                </span>
            </div>

            <div className="flex items-center justify-between gap-3">
                <div>
                    <p className="text-xs text-muted">{t('trackOrder.preview.orderNumber')}</p>
                    <p className="mt-1 font-bold">LMTH-12345678</p>
                </div>
                <Package size={24} className="text-brand" />
            </div>

            <div className="my-5 border-t border-theme" />

            <div className="grid grid-cols-2 gap-4">
                <div>
                    <p className="text-xs text-muted">{t('trackOrder.preview.package')}</p>
                    <p className="mt-1 text-sm font-bold">100 {t('trackOrder.preview.diamonds')}</p>
                </div>
                <div>
                    <p className="text-xs text-muted">{t('trackOrder.preview.totalAmount')}</p>
                    <p className="mt-1 text-sm font-bold">12,500 MMK</p>
                </div>
                <div>
                    <p className="text-xs text-muted">{t('trackOrder.preview.playerId')}</p>
                    <p className="mt-1 text-sm font-bold">123456789</p>
                </div>
                <div>
                    <p className="text-xs text-muted">{t('trackOrder.preview.serverId')}</p>
                    <p className="mt-1 text-sm font-bold">1234</p>
                </div>
            </div>

            <div className="my-5 border-t border-theme" />

            <div className="space-y-4">
                <div>
                    <p className="mb-2 text-xs font-semibold text-muted">
                        {t('trackOrder.preview.paymentStatus')}
                    </p>
                    <span className="inline-flex rounded-full bg-amber-400/10 px-3 py-1.5 text-xs font-bold text-amber-500">
                        {t('trackOrder.preview.pendingVerification')}
                    </span>
                </div>

                <div>
                    <p className="mb-2 text-xs font-semibold text-muted">
                        {t('trackOrder.preview.preorderStatus')}
                    </p>
                    <span className="inline-flex rounded-full bg-surface-secondary px-3 py-1.5 text-xs font-bold text-muted">
                        {t('trackOrder.preview.pending')}
                    </span>
                </div>
            </div>

            <div className="my-5 border-t border-theme" />

            <h3 className="mb-5 font-bold">{t('trackOrder.preview.orderProgress')}</h3>

            <div className="space-y-5">
                {steps.map((step) => (
                    <div key={step.title} className="flex gap-3">
                        <div className="mt-0.5 shrink-0">
                            {step.status === 'done' ? (
                                <CheckCircle2 size={21} className="text-green-500" />
                            ) : step.status === 'current' ? (
                                <Clock3 size={21} className="text-amber-500" />
                            ) : (
                                <Circle size={21} className="text-muted opacity-40" />
                            )}
                        </div>

                        <div>
                            <p className={`text-sm font-bold ${step.status === 'upcoming'
                                ? 'text-muted opacity-50'
                                : 'text-content'
                                }`}>
                                {step.title}
                            </p>
                            <p className="mt-1 text-xs leading-relaxed text-muted">
                                {step.description}
                            </p>
                        </div>
                    </div>
                ))}
            </div>

            <div className="mt-5 rounded-xl bg-brand/5 p-4">
                <p className="text-xs font-bold text-brand">
                    {t('trackOrder.preview.adminUpdate')}
                </p>
                <p className="mt-1 text-sm text-muted">
                    {t('trackOrder.preview.adminUpdateDescription')}
                </p>
            </div>

            <p className="mt-4 text-center text-xs text-muted">
                {t('trackOrder.preview.designNotice')}
            </p>
        </section>
    )
}

function TrackOrder() {
    const { t } = useTranslation()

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
                setMessage(t('trackOrder.messages.orderFieldsRequired'))
                return
            }
        } else {
            if (!playerId.trim() || !serverId.trim()) {
                setMessage(t('trackOrder.messages.playerFieldsRequired'))
                return
            }

            if (
                !/^\d+$/.test(playerId.trim()) ||
                !/^\d+$/.test(serverId.trim())
            ) {
                setMessage(t('trackOrder.messages.numericOnly'))
                return
            }
        }

        setMessage(t('trackOrder.messages.databaseUnavailable'))
    }

    const changeSearchType = (type) => {
        setSearchType(type)
        setMessage('')
    }

    return (
        <div className="min-h-screen bg-theme text-content">
            <Navbar />

            <main className="mx-auto max-w-2xl px-5 py-16 sm:py-24">
                <div className="text-center">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand/10 text-brand">
                        <Package size={27} />
                    </div>

                    <p className="mt-5 text-sm font-bold uppercase tracking-widest text-brand">
                        {t('trackOrder.badge')}
                    </p>

                    <h1 className="mt-2 text-3xl font-black sm:text-4xl">
                        {t('trackOrder.title')}
                    </h1>

                    <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted">
                        {t('trackOrder.description')}
                    </p>
                </div>

                <section className="card mt-9 p-5 sm:p-6">
                    <h2 className="font-bold">{t('trackOrder.chooseMethod')}</h2>
                    <p className="mt-1 text-xs text-muted">
                        {t('trackOrder.chooseMethodDescription')}
                    </p>

                    <div className="mt-5 grid grid-cols-2 gap-3">
                        <button
                            type="button"
                            onClick={() => changeSearchType('order')}
                            className={`flex items-center justify-center gap-2 rounded-xl border p-3 text-sm font-bold transition ${searchType === 'order'
                                ? 'border-brand bg-brand/10 text-brand'
                                : 'border-theme text-muted hover:border-brand'
                                }`}
                        >
                            <Hash size={17} />
                            {t('trackOrder.orderNumberTab')}
                        </button>

                        <button
                            type="button"
                            onClick={() => changeSearchType('player')}
                            className={`flex items-center justify-center gap-2 rounded-xl border p-3 text-sm font-bold transition ${searchType === 'player'
                                ? 'border-brand bg-brand/10 text-brand'
                                : 'border-theme text-muted hover:border-brand'
                                }`}
                        >
                            <UserRound size={17} />
                            {t('trackOrder.playerIdTab')}
                        </button>
                    </div>

                    <form onSubmit={handleSearch} className="mt-6 space-y-4">
                        {searchType === 'order' ? (
                            <>
                                <div>
                                    <label className="mb-2 block text-sm font-semibold">
                                        {t('trackOrder.orderNumberLabel')}
                                    </label>
                                    <input
                                        type="text"
                                        value={orderNumber}
                                        onChange={(event) => setOrderNumber(event.target.value)}
                                        placeholder={t('trackOrder.orderNumberPlaceholder')}
                                        className="input-field"
                                    />
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-semibold">
                                        {t('trackOrder.trackingCodeLabel')}
                                    </label>
                                    <input
                                        type="text"
                                        value={trackingCode}
                                        onChange={(event) => setTrackingCode(event.target.value)}
                                        placeholder={t('trackOrder.trackingCodePlaceholder')}
                                        className="input-field"
                                    />
                                    <p className="mt-2 text-xs text-muted">
                                        {t('trackOrder.trackingCodeHint')}
                                    </p>
                                </div>
                            </>
                        ) : (
                            <>
                                <div>
                                    <label className="mb-2 flex items-center gap-2 text-sm font-semibold">
                                        <UserRound size={16} className="text-brand" />
                                        {t('trackOrder.playerIdLabel')}
                                    </label>
                                    <input
                                        type="text"
                                        inputMode="numeric"
                                        value={playerId}
                                        onChange={(event) => setPlayerId(event.target.value)}
                                        placeholder={t('trackOrder.playerIdPlaceholder')}
                                        className="input-field"
                                    />
                                </div>

                                <div>
                                    <label className="mb-2 flex items-center gap-2 text-sm font-semibold">
                                        <Server size={16} className="text-brand" />
                                        {t('trackOrder.serverIdLabel')}
                                    </label>
                                    <input
                                        type="text"
                                        inputMode="numeric"
                                        value={serverId}
                                        onChange={(event) => setServerId(event.target.value)}
                                        placeholder={t('trackOrder.serverIdPlaceholder')}
                                        className="input-field"
                                    />
                                </div>
                            </>
                        )}

                        {message && (
                            <p className="rounded-xl bg-brand/10 p-3 text-sm text-brand">
                                {message}
                            </p>
                        )}

                        <button type="submit" className="btn-primary w-full">
                            <Search size={18} />
                            {t('trackOrder.searchButton')}
                        </button>
                    </form>
                </section>

                <div className="mt-5 flex gap-3 rounded-xl border border-theme bg-surface p-4">
                    <ShieldCheck size={21} className="shrink-0 text-brand" />
                    <div>
                        <p className="text-sm font-bold">
                            {t('trackOrder.privacyTitle')}
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-muted">
                            {t('trackOrder.privacyDescription')}
                        </p>
                    </div>
                </div>

                <OrderResultPreview />

                <p className="mt-7 text-center text-sm text-muted">
                    {t('trackOrder.noOrderYet')}{' '}
                    <Link
                        to="/diamonds"
                        className="font-bold text-brand transition-colors hover:text-brand-hover"
                    >
                        {t('trackOrder.browseDiamonds')}
                        <ArrowRight size={14} className="ml-1 inline" />
                    </Link>
                </p>
            </main>

            <Footer />
        </div>
    )
}

export default TrackOrder
