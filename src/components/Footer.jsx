
import { Link } from 'react-router-dom'
import {
    Gamepad2,
    ArrowUp,
    Mail,
    MessageCircle,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'

function Footer() {
    const { t } = useTranslation()

    const quickLinks = [
        { name: t('footer.home'), href: '/' },
        { name: t('footer.diamonds'), href: '/diamonds' },
        { name: t('footer.trackOrder'), href: '/track-order' },
    ]

    return (
        <footer className="border-t border-theme bg-surface text-content">
            <div className="mx-auto max-w-7xl px-5 py-14">
                <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-3">

                    {/* Brand */}
                    <div>
                        <Link
                            to="/"
                            className="mb-5 inline-flex items-center gap-3"
                        >
                            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand text-white">
                                <Gamepad2 size={24} />
                            </div>

                            <span className="text-xl font-black tracking-wide">
                                LMTH <span className="text-brand">SHOP</span>
                            </span>
                        </Link>

                        <p className="max-w-sm text-sm leading-7 text-muted">
                            {t('footer.brandDescription')}
                        </p>
                    </div>

                    {/* Quick Links */}
                    <div>
                        <h3 className="mb-5 text-lg font-bold">
                            {t('footer.quickLinks')}
                        </h3>

                        <ul className="space-y-3">
                            {quickLinks.map((link) => (
                                <li key={link.href}>
                                    <Link
                                        to={link.href}
                                        className="inline-flex items-center gap-2 text-sm font-semibold text-muted transition-all duration-200 hover:translate-x-1 hover:text-brand"
                                    >
                                        {link.name}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>


                    {/* Customer Support */}
                    <div>
                        <h3 className="mb-5 text-lg font-bold">
                            {t('footer.customerSupport')}
                        </h3>

                        <div className="space-y-4">
                            <p className="text-sm leading-6 text-muted">
                                {t('footer.supportDescription')}
                            </p>

                            {/* Email */}
                            <a
                                href="mailto:support@letmetankher.shop"
                                className="flex items-center gap-3 text-sm text-muted transition-colors hover:text-brand"
                            >
                                <Mail size={18} className="shrink-0 text-brand" />
                                <span>support@letmetankher.shop</span>
                            </a>

                            {/* Telegram */}
                            <a
                                href="https://t.me/YOUR_TELEGRAM_USERNAME"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-3 text-sm text-muted transition-colors hover:text-brand"
                            >
                                <MessageCircle size={18} className="shrink-0 text-brand" />
                                <span>Telegram</span>
                            </a>

                            {/* Viber */}
                            <a
                                href="viber://chat?number=YOUR_VIBER_NUMBER"
                                className="flex items-center gap-3 text-sm text-muted transition-colors hover:text-brand"
                            >
                                <MessageCircle size={18} className="shrink-0 text-brand" />
                                <span>Viber</span>
                            </a>

                        </div>
                    </div>

                </div>

                {/* Disclaimer */}
                <div className="mt-12 rounded-xl border border-theme bg-surface-secondary p-5">
                    <p className="text-xs leading-6 text-muted">
                        <strong className="text-brand">
                            {t('footer.importantNotice')}
                        </strong>{' '}
                        {t('footer.disclaimer')}
                    </p>
                </div>

                {/* Bottom Bar */}
                <div className="mt-8 flex flex-col items-center justify-between gap-4 border-t border-theme pt-6 sm:flex-row">
                    <p className="text-xs text-muted">
                        © {new Date().getFullYear()} LMTH SHOP. {t('footer.allRightsReserved')}
                    </p>

                    <Link
                        to="/"
                        className="inline-flex items-center gap-2 text-sm font-semibold text-brand transition-all duration-200 hover:-translate-y-0.5 hover:opacity-75"
                    >
                        {t('footer.backToHome')}
                        <ArrowUp size={16} />
                    </Link>
                </div>
            </div>
        </footer>
    )
}

export default Footer
