
import { useState } from 'react'
import { useLocation, useNavigate, Link, Navigate } from 'react-router-dom'
import {
    Gem,
    ArrowLeft,
    ShieldCheck,
    CircleHelp,
    X,
    CheckCircle2,
} from 'lucide-react'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'

function Checkout() {
    const navigate = useNavigate()
    const location = useLocation()

    const [helpTopic, setHelpTopic] = useState(null)
    const [contactDetail, setContactDetail] = useState('')
    const [playerId, setPlayerId] = useState('')
    const [serverId, setServerId] = useState('')
    const [gameName, setGameName] = useState('')
    const [detailsConfirmed, setDetailsConfirmed] = useState(false)

    const [touched, setTouched] = useState({
        gameName: false,
        playerId: false,
        serverId: false,
    })

    const [attemptedSubmit, setAttemptedSubmit] = useState(false)

    const selected = location.state?.product

    const validGameName = gameName.trim() !== ''
    const validPlayerId = /^\d+$/.test(playerId.trim())
    const validServerId = /^\d+$/.test(serverId.trim())

    const validGameDetails =
        validGameName && validPlayerId && validServerId

    const showGameNameError = touched.gameName || attemptedSubmit
    const showPlayerIdError =
        touched.playerId || playerId.length > 0 || attemptedSubmit
    const showServerIdError =
        touched.serverId || serverId.length > 0 || attemptedSubmit

    const gameNameError = !validGameName
        ? 'Please enter your In-Game Name.'
        : ''

    const playerIdError = !playerId.trim()
        ? 'Please enter your Player ID.'
        : !validPlayerId
            ? 'Player ID must contain numbers only.'
            : ''

    const serverIdError = !serverId.trim()
        ? 'Please enter your Server / Zone ID.'
        : !validServerId
            ? 'Server ID must contain numbers only.'
            : ''

    const helpContent = {
        player: {
            title: 'Where can I find my Player ID?',
            description:
                'Open Mobile Legends: Bang Bang and tap your profile picture in the top-left corner. Your Player ID is displayed on your profile.',
            example: 'Example: 123456789',
        },
        server: {
            title: 'Where can I find my Server ID?',
            description:
                'Your Server ID (also called Zone ID) is displayed beside your Player ID, usually inside parentheses.',
            example: 'Example: (1234)',
        },
    }

    const updateAccountDetail = (setter, field, value) => {
        setter(value)
        setDetailsConfirmed(false)
        setTouched((current) => ({
            ...current,
            [field]: true,
        }))
    }

    const getInputClass = (hasError) =>
        `input-field ${hasError ? 'border-red-500 focus:border-red-500' : ''}`

    const HelpButton = ({ topic }) => (
        <button
            type="button"
            onClick={() => setHelpTopic(topic)}
            className="inline-flex items-center justify-center text-muted transition hover:text-brand"
            aria-label={`Help with ${topic === 'player' ? 'Player ID' : 'Server ID'}`}
        >
            <CircleHelp size={17} />
        </button>
    )

    const handleContinue = () => {
        setAttemptedSubmit(true)

        setTouched({
            gameName: true,
            playerId: true,
            serverId: true,
        })

        if (!validGameDetails || !detailsConfirmed) return

        navigate('/payment', {
            state: {
                product: selected,
                playerId: playerId.trim(),
                serverId: serverId.trim(),
                gameName: gameName.trim(),
                contactDetail: contactDetail.trim() || null,
            },
        })
    }

    if (!selected) {
        return <Navigate to="/diamonds" replace />
    }

    return (
        <div className="min-h-screen bg-theme text-content">
            <Navbar />

            <main className="mx-auto max-w-3xl px-5 py-10 pt-28 sm:py-14 sm:pt-32">

                <Link
                    to="/diamonds"
                    className="mb-7 inline-flex items-center gap-2 text-sm text-muted transition hover:text-brand"
                >
                    <ArrowLeft size={17} />
                    Back to Diamonds
                </Link>

                <div className="mb-7">
                    <p className="mb-3 text-sm font-bold uppercase tracking-widest text-brand">
                        LMTH SHOP / CHECKOUT
                    </p>

                    <h1 className="text-3xl font-black sm:text-4xl">
                        COMPLETE YOUR <span className="text-brand">PREORDER.</span>
                    </h1>

                    <p className="mt-3 text-sm text-muted">
                        Enter your game account information to continue.
                    </p>
                </div>

                <div className="space-y-5">

                    {/* Selected Product */}
                    <section className="card border-brand/20 bg-surface-secondary p-5">
                        <p className="mb-4 text-xs font-bold uppercase tracking-wider text-brand">
                            Your Selection
                        </p>

                        <div className="flex items-center justify-between gap-3">
                            <div className="flex items-center gap-3">
                                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand text-white">
                                    <Gem size={25} />
                                </div>

                                <div>
                                    <h2 className="font-bold">
                                        {selected.amount} Diamonds
                                    </h2>

                                    <p className="text-xs text-muted">
                                        Mobile Legends: Bang Bang
                                    </p>
                                </div>
                            </div>

                            <p className="text-lg font-black text-brand">
                                {selected.price.toLocaleString('en-US')} MMK
                            </p>
                        </div>
                    </section>

                    {/* Game Information */}
                    <section className="card p-5 sm:p-6">
                        <h2 className="mb-2 text-lg font-bold">
                            01. Game Account Information
                        </h2>

                        <p className="mb-5 text-xs text-muted">
                            Enter the details from your Mobile Legends profile.
                        </p>

                        <div className="space-y-4">

                            {/* In-Game Name */}
                            <div>
                                <label className="mb-2 block text-sm font-medium">
                                    In-Game Name (IGN) <span className="text-red-500">*</span>
                                </label>

                                <input
                                    type="text"
                                    value={gameName}
                                    onChange={(e) =>
                                        updateAccountDetail(setGameName, 'gameName', e.target.value)
                                    }
                                    onBlur={() =>
                                        setTouched((current) => ({ ...current, gameName: true }))
                                    }
                                    placeholder="Enter your in-game name"
                                    className={getInputClass(showGameNameError && !!gameNameError)}
                                />

                                {showGameNameError && gameNameError ? (
                                    <p className="mt-2 text-xs text-red-500">
                                        {gameNameError}
                                    </p>
                                ) : (
                                    <p className="mt-2 text-xs text-muted">
                                        Enter the name displayed on your Mobile Legends profile.
                                    </p>
                                )}
                            </div>

                            {/* Player ID */}
                            <div>
                                <div className="mb-2 flex items-center gap-2">
                                    <label className="text-sm font-medium">
                                        Player ID <span className="text-red-500">*</span>
                                    </label>

                                    <HelpButton topic="player" />
                                </div>

                                <input
                                    type="text"
                                    inputMode="numeric"
                                    value={playerId}
                                    onChange={(e) =>
                                        updateAccountDetail(setPlayerId, 'playerId', e.target.value)
                                    }
                                    onBlur={() =>
                                        setTouched((current) => ({ ...current, playerId: true }))
                                    }
                                    placeholder="e.g. 123456789"
                                    className={getInputClass(showPlayerIdError && !!playerIdError)}
                                />

                                {showPlayerIdError && playerIdError ? (
                                    <p className="mt-2 text-xs text-red-500">
                                        {playerIdError}
                                    </p>
                                ) : (
                                    <p className="mt-2 text-xs text-muted">
                                        Enter your numeric Player ID.
                                    </p>
                                )}
                            </div>

                            {/* Server ID */}
                            <div>
                                <div className="mb-2 flex items-center gap-2">
                                    <label className="text-sm font-medium">
                                        Server / Zone ID <span className="text-red-500">*</span>
                                    </label>

                                    <HelpButton topic="server" />
                                </div>

                                <input
                                    type="text"
                                    inputMode="numeric"
                                    value={serverId}
                                    onChange={(e) =>
                                        updateAccountDetail(setServerId, 'serverId', e.target.value)
                                    }
                                    onBlur={() =>
                                        setTouched((current) => ({ ...current, serverId: true }))
                                    }
                                    placeholder="e.g. 1234"
                                    className={getInputClass(showServerIdError && !!serverIdError)}
                                />

                                {showServerIdError && serverIdError ? (
                                    <p className="mt-2 text-xs text-red-500">
                                        {serverIdError}
                                    </p>
                                ) : (
                                    <p className="mt-2 text-xs text-muted">
                                        Enter the number inside the parentheses.
                                    </p>
                                )}
                            </div>

                        </div>
                    </section>

                    {/* Contact Information */}
                    <section className="card p-5 sm:p-6">
                        <h2 className="mb-2 text-base font-bold">
                            02. Contact Information
                        </h2>

                        <label className="mb-2 block text-sm font-medium">
                            Contact Link <span className="font-normal text-muted">(Optional)</span>
                        </label>

                        <input
                            type="text"
                            value={contactDetail}
                            onChange={(e) => setContactDetail(e.target.value)}
                            placeholder="Messenger / Telegram link or email"
                            className="input-field"
                        />

                        <p className="mt-2 text-xs text-muted">
                            Share a contact link or email if you'd like us to reach you when necessary.
                        </p>
                    </section>

                    {/* Security Notice */}
                    <div className="flex gap-3 rounded-xl bg-surface-secondary p-4">
                        <ShieldCheck className="shrink-0 text-brand" size={22} />

                        <p className="text-xs leading-6 text-muted">
                            Double-check your Player ID and Server ID before continuing.
                            Never share your game password or OTP.
                            Payment will be manually verified before processing.
                        </p>
                    </div>

                    {/* Account Confirmation */}
                    <div>
                        <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-brand/20 bg-brand/5 p-4">
                            <input
                                type="checkbox"
                                checked={detailsConfirmed}
                                onChange={(e) => setDetailsConfirmed(e.target.checked)}
                                className="mt-1 h-4 w-4 shrink-0 accent-cyan-600"
                            />

                            <span className="text-sm leading-relaxed">
                                <span className="font-bold">
                                    I confirm that my game account details are correct.
                                </span>

                                <span className="mt-1 block text-xs text-muted">
                                    I have checked my In-Game Name, Player ID, and Server ID.
                                </span>
                            </span>
                        </label>

                        {attemptedSubmit && !detailsConfirmed && (
                            <p className="mt-2 text-xs text-red-500">
                                Please confirm your game account details before continuing.
                            </p>
                        )}
                    </div>

                    {/* Continue Button */}
                    <button
                        type="button"
                        onClick={handleContinue}
                        className="btn-primary flex w-full items-center justify-center gap-2 py-4"
                    >
                        {detailsConfirmed && validGameDetails && (
                            <CheckCircle2 size={19} />
                        )}
                        Continue to Payment
                    </button>

                    <p className="text-center text-xs text-muted">
                        {!validGameDetails
                            ? 'Please correct the highlighted fields to continue.'
                            : !detailsConfirmed
                                ? 'Please confirm your account details to continue.'
                                : 'Your details look good. You can continue to payment.'}
                    </p>

                </div>
            </main>

            {/* Help Popup */}
            {helpTopic && (
                <div
                    className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-5 backdrop-blur-sm"
                    onClick={() => setHelpTopic(null)}
                >
                    <div
                        className="w-full max-w-md rounded-2xl border border-theme bg-surface p-6 text-content shadow-2xl"
                        onClick={(event) => event.stopPropagation()}
                    >
                        <div className="mb-5 flex items-center justify-between">
                            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand/10 text-brand">
                                <CircleHelp size={23} />
                            </div>

                            <button
                                type="button"
                                onClick={() => setHelpTopic(null)}
                                className="rounded-lg p-2 text-muted transition hover:bg-surface-secondary hover:text-brand"
                                aria-label="Close help"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <h3 className="text-xl font-bold">
                            {helpContent[helpTopic].title}
                        </h3>

                        <p className="mt-3 text-sm leading-7 text-muted">
                            {helpContent[helpTopic].description}
                        </p>

                        <div className="mt-5 rounded-xl border border-brand/20 bg-brand/5 p-4">
                            <p className="text-xs font-semibold text-brand">
                                EXAMPLE
                            </p>

                            <p className="mt-2 font-bold text-content">
                                {helpContent[helpTopic].example}
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={() => setHelpTopic(null)}
                            className="btn-primary mt-6 w-full py-3"
                        >
                            Got it
                        </button>
                    </div>
                </div>
            )}

            <Footer />
        </div>
    )
}

export default Checkout
