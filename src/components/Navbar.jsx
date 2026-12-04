
import { Sun, Moon, Menu, X } from 'lucide-react'
import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useTheme } from '../context/ThemeContext'

function Navbar() {
    const { theme, toggleTheme } = useTheme()
    const [menuOpen, setMenuOpen] = useState(false)
    const location = useLocation()

    const links = [
        { name: 'Home', href: '/' },
        { name: 'Diamonds', href: '/diamonds' },
        { name: 'Track Order', href: '/track-order' },
        { name: 'About', href: '/about' },
    ]

    const isActive = (href) => location.pathname === href

    return (
        <header className="navbar-glass fixed left-0 top-0 z-50 w-full">
            <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">

                {/* Brand */}
                <Link
                    to="/"
                    onClick={() => setMenuOpen(false)}
                    className="text-2xl font-black tracking-tight transition-colors duration-200"
                >
                    <span className="text-brand">LMTH</span>
                    <span className="text-content">SHOP.</span>
                </Link>

                {/* Desktop navigation */}
                <div className="hidden items-center gap-8 md:flex">
                    {links.map((link) => (
                        <Link
                            key={link.name}
                            to={link.href}
                            className={`text-sm font-medium transition-all duration-200 ease-out hover:-translate-y-0.5 hover:text-brand ${isActive(link.href)
                                ? 'text-brand'
                                : 'text-muted'
                                }`}
                        >
                            {link.name}
                        </Link>
                    ))}
                </div>

                {/* Actions */}
                <div className="flex items-center gap-3">
                    <button
                        onClick={toggleTheme}
                        className="rounded-xl border border-theme bg-surface-secondary p-2 text-content transition-colors duration-200 hover:border-brand hover:text-brand"
                        aria-label="Toggle theme"
                    >
                        {theme === 'dark'
                            ? <Sun size={19} />
                            : <Moon size={19} />
                        }
                    </button>

                    <button
                        onClick={() => setMenuOpen(!menuOpen)}
                        className="rounded-xl border border-theme bg-surface-secondary p-2 text-content transition-colors duration-200 hover:border-brand hover:text-brand md:hidden"
                        aria-label="Toggle navigation"
                        aria-expanded={menuOpen}
                    >
                        {menuOpen ? <X size={20} /> : <Menu size={20} />}
                    </button>
                </div>
            </nav>

            {/* Mobile navigation */}
            {menuOpen && (
                <div className="border-t border-theme bg-surface px-5 py-4 md:hidden">
                    {links.map((link) => (
                        <Link
                            key={link.name}
                            to={link.href}
                            onClick={() => setMenuOpen(false)}
                            className={`block py-3 text-sm font-medium transition-all duration-200 hover:translate-x-0.5 hover:text-brand ${isActive(link.href)
                                ? 'text-brand'
                                : 'text-content'
                                }`}
                        >
                            {link.name}
                        </Link>
                    ))}
                </div>
            )}
        </header>
    )
}

export default Navbar
