
import { Gamepad2, ArrowUp, Mail, MessageCircle } from 'lucide-react'

function Footer() {
    const quickLinks = [
        { name: 'Home', href: '#home' },
        { name: 'Diamonds', href: '#diamonds' },
        { name: 'How It Works', href: '#how-it-works' },
        { name: 'Track Order', href: '/track-order' },
    ]

    return (
        <footer className="border-t border-purple-500/20 bg-[#090411] text-gray-400">
            <div className="mx-auto max-w-7xl px-5 pb-8 pt-16">

                <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-3">

                    {/* Brand */}
                    <div>
                        <a href="#home" className="mb-5 inline-flex items-center gap-2">
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-600 text-white">
                                <Gamepad2 size={23} />
                            </div>

                            <span className="text-xl font-black tracking-wide text-white">
                                LMTH <span className="text-purple-400">SHOP</span>
                            </span>
                        </a>

                        <p className="max-w-xs text-sm leading-7">
                            Your gaming marketplace for MLBB diamond preorders.
                            Simple ordering, transparent payment instructions,
                            and manual order processing.
                        </p>
                    </div>

                    {/* Quick Links */}
                    <div>
                        <h3 className="mb-5 font-bold text-white">
                            Quick Links
                        </h3>

                        <ul className="space-y-3 text-sm">
                            {quickLinks.map((link) => (
                                <li key={link.name}>
                                    <a
                                        href={link.href}
                                        className="transition hover:text-purple-400"
                                    >
                                        {link.name}
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Support */}
                    <div>
                        <h3 className="mb-5 font-bold text-white">
                            Customer Support
                        </h3>

                        <p className="mb-4 text-sm leading-7">
                            Need help with your preorder? Contact our support team.
                        </p>

                        <div className="space-y-3 text-sm">
                            <p className="flex items-center gap-3">
                                <MessageCircle size={17} className="text-purple-400" />
                                Contact details coming soon
                            </p>

                            <p className="flex items-center gap-3">
                                <Mail size={17} className="text-purple-400" />
                                Support email coming soon
                            </p>
                        </div>
                    </div>

                </div>

                {/* Disclaimer */}
                <div className="mt-12 rounded-xl border border-purple-500/20 bg-purple-500/5 p-5">
                    <h4 className="mb-2 text-sm font-bold text-purple-300">
                        Preorder Information
                    </h4>

                    <p className="text-xs leading-6 text-gray-400">
                        LMTH SHOP operates as an independent third-party preorder
                        service and is not an official or authorized Mobile Legends:
                        Bang Bang seller. Payments are manually verified before
                        orders are processed. Order fulfillment is subject to
                        availability and confirmation.
                    </p>
                </div>

                {/* Bottom Bar */}
                <div className="mt-8 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-center sm:flex-row sm:text-left">
                    <p className="text-xs">
                        © {new Date().getFullYear()} LMTH SHOP. All rights reserved.
                    </p>

                    <a
                        href="#home"
                        className="flex items-center gap-2 text-xs transition hover:text-purple-400"
                    >
                        Back to top
                        <ArrowUp size={15} />
                    </a>
                </div>

            </div>
        </footer>
    )
}

export default Footer
