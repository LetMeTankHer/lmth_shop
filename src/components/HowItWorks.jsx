
import {
    ShoppingBag,
    CreditCard,
    ClipboardCheck,
    Gamepad2,
    ArrowRight,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'

const steps = [
    {
        number: '01',
        title: 'choosePackage',
        description: 'choosePackageDescription',
        icon: ShoppingBag,
    },
    {
        number: '02',
        title: 'placePreorder',
        description: 'placePreorderDescription',
        icon: Gamepad2,
    },
    {
        number: '03',
        title: 'makePayment',
        description: 'makePaymentDescription',
        icon: CreditCard,
    },
    {
        number: '04',
        title: 'verification',
        description: 'verificationDescription',
        icon: ClipboardCheck,
    },
]

function HowItWorks() {
    const { t } = useTranslation()

    return (
        <section
            id="how-it-works"
            className="relative overflow-hidden bg-theme px-5 py-24"
        >
            {/* Cyan glow */}
            <div className="pointer-events-none absolute left-1/2 top-1/2 h-96 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand/5 blur-[120px]" />

            <div className="relative mx-auto max-w-7xl">

                {/* Heading */}
                <div className="mb-16 text-center">
                    <div className="section-badge mb-4">
                        <ClipboardCheck size={16} />
                        {t('howItWorks.badge')}
                    </div>

                    <h2 className="text-3xl font-black text-content sm:text-5xl">
                        {t('howItWorks.title')}{' '}
                        <span className="text-brand">
                            {t('howItWorks.titleAccent')}
                        </span>
                    </h2>

                    <p className="mx-auto mt-5 max-w-xl text-muted">
                        {t('howItWorks.description')}
                    </p>
                </div>

                {/* Steps */}
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                    {steps.map((step) => {
                        const Icon = step.icon

                        return (
                            <div
                                key={step.number}
                                className="card group p-7 transition-all duration-300 hover:-translate-y-2 hover:border-brand hover:shadow-xl hover:shadow-brand/5"
                            >
                                <div className="mb-7 flex items-center justify-between">
                                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-surface-secondary text-brand transition-all duration-300 group-hover:bg-brand group-hover:text-white">
                                        <Icon size={27} />
                                    </div>

                                    <span className="text-3xl font-black text-muted opacity-30">
                                        {step.number}
                                    </span>
                                </div>

                                <h3 className="text-lg font-bold text-content">
                                    {t(`howItWorks.steps.${step.title}`)}
                                </h3>

                                <p className="mt-3 text-sm leading-7 text-muted">
                                    {t(`howItWorks.steps.${step.description}`)}
                                </p>
                            </div>
                        )
                    })}
                </div>

                {/* Tracking banner */}
                <div className="card mt-12 flex flex-col items-center justify-between gap-5 bg-surface-secondary p-7 sm:flex-row">
                    <div>
                        <h3 className="text-lg font-bold text-content">
                            {t('howItWorks.trackingTitle')}
                        </h3>

                        <p className="mt-2 text-sm text-muted">
                            {t('howItWorks.trackingDescription')}
                        </p>
                    </div>

                    <Link
                        to="/track-order"
                        className="btn-primary shrink-0"
                    >
                        {t('howItWorks.trackButton')}
                        <ArrowRight size={18} />
                    </Link>
                </div>
            </div>
        </section>
    )
}

export default HowItWorks
