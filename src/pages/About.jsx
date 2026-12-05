
import { useTranslation } from 'react-i18next'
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
    const { t } = useTranslation()

    const features = [
        {
            icon: ShoppingBag,
            title: t('about.features.easyPreordering.title'),
            description: t('about.features.easyPreordering.description'),
        },
        {
            icon: CreditCard,
            title: t('about.features.manualPayment.title'),
            description: t('about.features.manualPayment.description'),
        },
        {
            icon: ShieldCheck,
            title: t('about.features.paymentVerification.title'),
            description: t('about.features.paymentVerification.description'),
        },
        {
            icon: Clock,
            title: t('about.features.orderTracking.title'),
            description: t('about.features.orderTracking.description'),
        },
    ]

    const notices = t('about.notices', { returnObjects: true })

    return (
        <div className="min-h-screen bg-theme text-content transition-colors duration-300">
            <Navbar />

            <main>
                {/* Hero */}
                <section className="relative overflow-hidden border-b border-theme">
                    <div className="pointer-events-none absolute -left-32 top-10 h-72 w-72 rounded-full bg-brand/10 blur-[120px]" />
                    <div className="pointer-events-none absolute -right-32 bottom-0 h-72 w-72 rounded-full bg-brand/5 blur-[120px]" />

                    <div className="relative mx-auto max-w-5xl px-5 py-20 text-center sm:py-28">
                        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl border border-brand/20 bg-brand/10 text-brand">
                            <Gamepad2 size={32} />
                        </div>

                        <p className="section-badge mx-auto mb-5">
                            {t('about.badge')}
                        </p>

                        <h1 className="text-4xl font-black tracking-tight sm:text-6xl">
                            {t('about.heroTitle')} <span className="text-brand">{t('about.heroAccent')}</span>
                        </h1>

                        <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-muted sm:text-lg">
                            {t('about.heroDescription')}
                        </p>
                    </div>
                </section>

                {/* Introduction */}
                <section className="mx-auto max-w-5xl px-5 py-16 sm:py-20">
                    <div className="grid gap-10 md:grid-cols-2 md:items-center">
                        <div>
                            <p className="mb-3 text-sm font-bold uppercase tracking-widest text-brand">
                                {t('about.intro.badge')}
                            </p>

                            <h2 className="text-3xl font-black sm:text-4xl">
                                {t('about.intro.title')}
                            </h2>

                            <p className="mt-5 leading-8 text-muted">
                                {t('about.intro.description1')}
                            </p>

                            <p className="mt-4 leading-8 text-muted">
                                {t('about.intro.description2')}
                            </p>

                            <Link to="/diamonds" className="btn-primary mt-7">
                                {t('about.intro.browsePackages')}
                                <ArrowRight size={18} />
                            </Link>
                        </div>

                        <div className="card rounded-3xl bg-surface-secondary p-8">
                            <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-brand/10 text-brand">
                                <Gamepad2 size={25} />
                            </div>

                            <h3 className="text-xl font-bold">
                                {t('about.mission.title')}
                            </h3>

                            <p className="mt-3 leading-7 text-muted">
                                {t('about.mission.description')}
                            </p>
                        </div>
                    </div>
                </section>

                {/* How it works */}
                <section className="border-y border-theme bg-surface-secondary/40">
                    <div className="mx-auto max-w-5xl px-5 py-16 sm:py-20">
                        <div className="mx-auto mb-12 max-w-2xl text-center">
                            <p className="mb-3 text-sm font-bold uppercase tracking-widest text-brand">
                                {t('about.process.badge')}
                            </p>

                            <h2 className="text-3xl font-black sm:text-4xl">
                                {t('about.process.title')}
                            </h2>

                            <p className="mt-4 text-muted">
                                {t('about.process.description')}
                            </p>
                        </div>

                        <div className="grid gap-5 sm:grid-cols-2">
                            {features.map((feature, index) => {
                                const Icon = feature.icon

                                return (
                                    <div
                                        key={feature.title}
                                        className="card p-6 transition-all duration-300 hover:-translate-y-1 hover:border-brand hover:shadow-lg hover:shadow-brand/5"
                                    >
                                        <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl bg-brand/10 text-brand">
                                            <Icon size={22} />
                                        </div>

                                        <p className="mb-2 text-xs font-bold tracking-widest text-brand">
                                            {t('about.process.step')} 0{index + 1}
                                        </p>

                                        <h3 className="text-lg font-bold">
                                            {feature.title}
                                        </h3>

                                        <p className="mt-2 text-sm leading-7 text-muted">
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
                    <div className="rounded-2xl border border-amber-400/30 bg-amber-400/5 p-6 sm:p-8">
                        <div className="flex items-start gap-4">
                            <div className="mt-1 text-amber-500">
                                <Info size={24} />
                            </div>

                            <div>
                                <h2 className="text-lg font-bold">
                                    {t('about.noticeTitle')}
                                </h2>

                                <ul className="mt-4 space-y-3 text-sm leading-7 text-muted">
                                    {Array.isArray(notices) && notices.map((notice, index) => (
                                        <li key={index}>
                                            • {notice}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>
                    </div>
                </section>

                {/* CTA */}
                <section className="mx-auto max-w-5xl px-5 pb-20">
                    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-cyan-600 to-cyan-950 px-6 py-12 text-center text-white sm:px-12">
                        <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-white/10 blur-3xl" />

                        <div className="relative">
                            <h2 className="text-3xl font-black sm:text-4xl">
                                {t('about.cta.title')}
                            </h2>

                            <p className="mx-auto mt-4 max-w-xl text-cyan-50">
                                {t('about.cta.description')}
                            </p>

                            <Link
                                to="/diamonds"
                                className="mt-7 inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 font-bold text-cyan-700 transition-all duration-200 hover:-translate-y-0.5 hover:bg-cyan-50"
                            >
                                {t('about.cta.button')}
                                <ArrowRight size={18} />
                            </Link>
                        </div>
                    </div>
                </section>
            </main>

            <Footer />
        </div>
    )
}

export default About
