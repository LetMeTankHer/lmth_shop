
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
        <header className="sticky top-0 z-50 border-b border-gray-200 bg-white/90 backdrop-blur-xl dark:border-white/10 dark:bg-[#0b0615]/90">
            <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">

                {/* Brand */}
                <Link
                    to="/"
                    onClick={() => setMenuOpen(false)}
                    className="text-2xl font-black tracking-tight text-purple-700 dark:text-purple-400"
                >
                    LMTH<span className="text-gray-900 dark:text-white">SHOP.</span>
                </Link>

                {/* Desktop navigation */}
                <div className="hidden items-center gap-8 md:flex">
                    {links.map((link) => (
                        <Link
                            key={link.name}
                            to={link.href}
                            className={`text-sm font-medium transition hover:text-purple-600 dark:hover:text-purple-400 ${isActive(link.href)
                                ? 'text-purple-600 dark:text-purple-400'
                                : 'text-gray-600 dark:text-gray-300'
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
                        className="rounded-xl border border-gray-200 p-2 transition hover:bg-gray-100 dark:border-white/10 dark:hover:bg-white/10"
                        aria-label="Toggle theme"
                    >
                        {theme === 'dark' ? <Sun size={19} /> : <Moon size={19} />}
                    </button>

                    <button
                        onClick={() => setMenuOpen(!menuOpen)}
                        className="rounded-xl border border-gray-200 p-2 md:hidden dark:border-white/10"
                        aria-label="Toggle navigation"
                    >
                        {menuOpen ? <X size={20} /> : <Menu size={20} />}
                    </button>
                </div>
            </nav>

            {/* Mobile navigation */}
            {menuOpen && (
                <div className="border-t border-gray-200 px-5 py-4 md:hidden dark:border-white/10">
                    {links.map((link) => (
                        <Link
                            key={link.name}
                            to={link.href}
                            onClick={() => setMenuOpen(false)}
                            className="block py-3 text-sm font-medium text-gray-700 transition hover:text-purple-600 dark:text-gray-300 dark:hover:text-purple-400"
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
