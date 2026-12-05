
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { AlertCircle, Home, ArrowLeft } from 'lucide-react'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'

function NotFound() {
    const { t } = useTranslation()

    return (
        <div className="flex min-h-screen flex-col bg-theme text-content">
            <Navbar />

            <main className="flex flex-1 items-center justify-center px-5 py-20 pt-28">
                <div className="w-full max-w-lg text-center">
                    <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-3xl bg-brand/10 text-brand">
                        <AlertCircle size={42} />
                    </div>

                    <p className="text-sm font-bold tracking-[0.3em] text-brand">
                        ERROR 404
                    </p>

                    <h1 className="mt-4 text-4xl font-black sm:text-5xl">
                        {t('notFound.title')}
                    </h1>

                    <p className="mx-auto mt-5 max-w-md leading-7 text-muted">
                        {t('notFound.description')}
                    </p>

                    <div className="mt-8 flex flex-wrap justify-center gap-3">
                        <Link to="/" className="btn-primary">
                            <Home size={18} />
                            {t('notFound.backHome')}
                        </Link>

                        <button
                            type="button"
                            onClick={() => window.history.back()}
                            className="inline-flex items-center gap-2 rounded-xl border border-theme px-6 py-3 font-bold transition hover:border-brand hover:bg-surface-secondary"
                        >
                            <ArrowLeft size={18} />
                            {t('notFound.goBack')}
                        </button>
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    )
}

export default NotFound
