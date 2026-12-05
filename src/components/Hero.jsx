
import { ArrowRight, Gamepad2, ShieldCheck, Zap } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import heroCharacter from '../assets/hero-character1.png'

function Hero() {
    const { t } = useTranslation()

    return (
        <section
            id="home"
            className="relative isolate flex min-h-[90svh] items-center overflow-hidden bg-theme px-5 pb-20 pt-28 sm:pb-32 sm:pt-36"
        >
            {/* Background image */}
            <img
                src={heroCharacter}
                alt=""
                aria-hidden="true"
                className="absolute inset-0 -z-20 h-full w-full object-cover object-center"
            />

            {/* Readability overlay */}
            <div className="hero-overlay absolute inset-0 -z-10" />

            {/* Cyan glow */}
            <div className="hero-glow pointer-events-none absolute -right-20 top-20 -z-10 h-96 w-96 rounded-full blur-[120px]" />

            {/* Content */}
            <div className="relative mx-auto w-full max-w-7xl">
                <div className="max-w-2xl">

                    {/* Badge */}
                    <div className="section-badge mb-7">
                        <Gamepad2 size={16} />
                        {t('hero.badge')}
                    </div>

                    {/* Heading */}
                    <h1 className="text-5xl font-black leading-[1.1] tracking-tight text-white sm:text-7xl">
                        {t('hero.titleLine1')}
                        <br />
                        {t('hero.titleLine2')}{' '}
                        <span className="text-brand">
                            {t('hero.titleAccent')}
                        </span>
                    </h1>

                    {/* Description */}
                    <p className="mt-7 max-w-xl text-base leading-8 text-white/80 sm:text-lg">
                        {t('hero.description')}
                    </p>

                    {/* Buttons */}
                    <div className="mt-9 flex flex-wrap gap-4">
                        <Link to="/diamonds" className="btn-primary">
                            {t('hero.explorePackages')}
                            <ArrowRight size={19} />
                        </Link>

                        <Link to="/about" className="btn-hero-secondary">
                            {t('hero.learnAboutUs')}
                        </Link>
                    </div>

                    {/* Features */}
                    <div className="mt-12 flex flex-wrap gap-7">
                        <div className="flex items-center gap-2 text-sm text-white/80">
                            <ShieldCheck size={19} className="text-brand" />
                            {t('hero.paymentVerification')}
                        </div>

                        <div className="flex items-center gap-2 text-sm text-white/80">
                            <Zap size={19} className="text-brand" />
                            {t('hero.orderTracking')}
                        </div>
                    </div>

                </div>
            </div>
        </section>
    )
}

export default Hero
