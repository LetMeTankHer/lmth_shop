
import {
    Sun,
    Moon,
    Menu,
    X,
    ChevronDown,
    Languages,
} from 'lucide-react'

import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useTheme } from '../context/ThemeContext'
import { useTranslation } from 'react-i18next'

function Navbar() {
    const { theme, toggleTheme } = useTheme()
    const { t, i18n } = useTranslation()

    const [menuOpen, setMenuOpen] = useState(false)
    const [languageOpen, setLanguageOpen] = useState(false)

    const location = useLocation()

    // Temporary until Supabase authentication is connected.
    const user = null

    const currentLanguage = i18n.resolvedLanguage || i18n.language

    const changeLanguage = (language) => {
        i18n.changeLanguage(language)
        setLanguageOpen(false)
    }

    const links = [
        { name: t('nav.home'), href: '/' },
        { name: t('nav.diamonds'), href: '/diamonds' },
        { name: t('nav.trackOrder'), href: '/track-order' },
        { name: t('nav.about'), href: '/about' },
    ]

    const isActive = (href) => location.pathname === href

    const closeMenu = () => {
        setMenuOpen(false)
        setLanguageOpen(false)
    }

    return (
        <header className="fixed top-0 z-50 w-full border-b border-theme bg-surface/85 backdrop-blur-xl">
            <nav className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5 lg:px-8">

                {/* Logo */}
                <Link
                    to="/"
                    onClick={closeMenu}
                    className="shrink-0 text-2xl font-black tracking-tight text-content"
                >
                    LMTH<span className="text-brand">.</span>
                    <span className="ml-1 text-sm font-semibold tracking-normal text-muted">
                        SHOP
                    </span>
                </Link>

                {/* Desktop navigation */}
                <div className="hidden items-center gap-8 lg:flex">
                    {links.map((link) => (
                        <Link
                            key={link.href}
                            to={link.href}
                            className={`text-sm font-medium transition-colors ${isActive(link.href)
                                    ? 'text-brand'
                                    : 'text-muted hover:text-brand'
                                }`}
                        >
                            {link.name}
                        </Link>
                    ))}
                </div>

                {/* Desktop actions */}
                <div className="hidden items-center gap-3 lg:flex">

                    {/* Language dropdown */}
                    <div className="relative">
                        <button
                            onClick={() => setLanguageOpen(!languageOpen)}
                            aria-expanded={languageOpen}
                            aria-label={t('navbar.language')}
                            className="flex items-center gap-2 rounded-full px-3 py-2 text-sm font-medium text-content transition hover:bg-surface-secondary"
                        >
                            <Languages size={19} className="text-brand" />

                            <span>
                                {currentLanguage === 'my' ? 'မြန်မာ' : 'English'}
                            </span>

                            <ChevronDown
                                size={15}
                                className={`transition-transform ${languageOpen ? 'rotate-180' : ''
                                    }`}
                            />
                        </button>

                        {languageOpen && (
                            <div className="absolute right-0 top-full mt-2 w-36 overflow-hidden rounded-xl border border-theme bg-surface p-1 shadow-xl">

                                <button
                                    onClick={() => changeLanguage('en')}
                                    className={`w-full rounded-lg px-3 py-2 text-left text-sm transition hover:bg-surface-secondary ${currentLanguage === 'en'
                                            ? 'font-semibold text-brand'
                                            : 'text-content'
                                        }`}
                                >
                                    English
                                </button>

                                <button
                                    onClick={() => changeLanguage('my')}
                                    className={`w-full rounded-lg px-3 py-2 text-left text-sm transition hover:bg-surface-secondary ${currentLanguage === 'my'
                                            ? 'font-semibold text-brand'
                                            : 'text-content'
                                        }`}
                                >
                                    မြန်မာ
                                </button>

                            </div>
                        )}
                    </div>

                    {/* Theme toggle */}
                    <button
                        onClick={toggleTheme}
                        aria-label={t('navbar.toggleTheme')}
                        className="flex h-10 w-10 items-center justify-center rounded-full text-content transition hover:bg-surface-secondary"
                    >
                        {theme === 'dark'
                            ? <Sun size={19} />
                            : <Moon size={19} />
                        }
                    </button>

                    {/* Customer account actions */}
                    {user ? (
                        <div className="flex items-center gap-3">

                            <Link
                                to="/my-orders"
                                className="text-sm font-medium text-muted transition hover:text-brand"
                            >
                                {t('navbar.myOrders')}
                            </Link>

                            <Link
                                to="/my-account"
                                className="text-sm font-medium text-muted transition hover:text-brand"
                            >
                                {t('navbar.myAccount')}
                            </Link>

                            <button className="rounded-full border border-theme px-4 py-2 text-sm font-semibold text-content transition hover:border-brand hover:text-brand">
                                {t('navbar.logOut')}
                            </button>

                        </div>
                    ) : (
                        <div className="flex items-center gap-2">

                            <Link
                                to="/log-in"
                                className="rounded-full px-4 py-2 text-sm font-semibold text-content transition hover:bg-surface-secondary"
                            >
                                {t('navbar.logIn')}
                            </Link>

                            <Link
                                to="/sign-up"
                                className="rounded-full bg-brand px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-brand-hover"
                            >
                                {t('navbar.signUp')}
                            </Link>

                        </div>
                    )}
                </div>

                {/* Mobile menu button */}
                <button
                    onClick={() => setMenuOpen(!menuOpen)}
                    aria-label={
                        menuOpen
                            ? t('navbar.closeMenu')
                            : t('navbar.openMenu')
                    }
                    aria-expanded={menuOpen}
                    className="flex h-10 w-10 items-center justify-center rounded-full text-content transition hover:bg-surface-secondary lg:hidden"
                >
                    {menuOpen
                        ? <X size={23} />
                        : <Menu size={23} />
                    }
                </button>

            </nav>

            {/* Mobile menu */}
            {menuOpen && (
                <div className="border-t border-theme bg-surface px-5 pb-6 pt-4 lg:hidden">

                    {/* Navigation links */}
                    <div className="flex flex-col gap-1">
                        {links.map((link) => (
                            <Link
                                key={link.href}
                                to={link.href}
                                onClick={closeMenu}
                                className={`rounded-xl px-4 py-3 text-sm font-medium transition ${isActive(link.href)
                                        ? 'bg-brand/10 text-brand'
                                        : 'text-content hover:bg-surface-secondary'
                                    }`}
                            >
                                {link.name}
                            </Link>
                        ))}
                    </div>

                    <div className="my-4 border-t border-theme" />

                    {/* Mobile language selector */}
                    <div className="flex items-center justify-between px-2 py-2">

                        <span className="flex items-center gap-2 text-sm font-medium text-muted">
                            <Languages size={19} className="text-brand" />
                            {t('navbar.language')}
                        </span>

                        <div className="flex items-center gap-2">

                            <button
                                onClick={() => changeLanguage('en')}
                                className={`rounded-full px-3 py-1.5 text-sm ${currentLanguage === 'en'
                                        ? 'bg-brand/10 font-semibold text-brand'
                                        : 'text-muted'
                                    }`}
                            >
                                EN
                            </button>

                            <button
                                onClick={() => changeLanguage('my')}
                                className={`rounded-full px-3 py-1.5 text-sm ${currentLanguage === 'my'
                                        ? 'bg-brand/10 font-semibold text-brand'
                                        : 'text-muted'
                                    }`}
                            >
                                မြန်မာ
                            </button>

                        </div>
                    </div>

                    {/* Mobile theme toggle */}
                    <div className="flex items-center justify-between px-2 py-3">

                        <span className="text-sm font-medium text-muted">
                            {t('navbar.appearance')}
                        </span>

                        <button
                            onClick={toggleTheme}
                            aria-label={t('navbar.toggleTheme')}
                            className="flex h-10 w-10 items-center justify-center rounded-full bg-surface-secondary text-content transition hover:text-brand"
                        >
                            {theme === 'dark'
                                ? <Sun size={19} />
                                : <Moon size={19} />
                            }
                        </button>

                    </div>

                    <div className="my-3 border-t border-theme" />

                    {/* Mobile account actions */}
                    {user ? (
                        <div className="flex flex-col gap-2">

                            <Link
                                to="/my-orders"
                                onClick={closeMenu}
                                className="rounded-xl px-4 py-3 text-sm font-medium text-content hover:bg-surface-secondary"
                            >
                                {t('navbar.myOrders')}
                            </Link>

                            <Link
                                to="/my-account"
                                onClick={closeMenu}
                                className="rounded-xl px-4 py-3 text-sm font-medium text-content hover:bg-surface-secondary"
                            >
                                {t('navbar.myAccount')}
                            </Link>

                            <button
                                onClick={closeMenu}
                                className="rounded-full border border-theme px-4 py-3 text-sm font-semibold text-content"
                            >
                                {t('navbar.logOut')}
                            </button>

                        </div>
                    ) : (
                        <div className="flex gap-3">

                            <Link
                                to="/log-in"
                                onClick={closeMenu}
                                className="flex-1 rounded-full border border-theme py-3 text-center text-sm font-semibold text-content transition hover:border-brand"
                            >
                                {t('navbar.logIn')}
                            </Link>

                            <Link
                                to="/sign-up"
                                onClick={closeMenu}
                                className="flex-1 rounded-full bg-brand py-3 text-center text-sm font-bold text-white transition hover:bg-brand-hover"
                            >
                                {t('navbar.signUp')}
                            </Link>

                        </div>
                    )}

                </div>
            )}

        </header>
    )
}

export default Navbar
