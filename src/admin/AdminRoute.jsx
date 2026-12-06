
import { useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'

function AdminRoute({ children }) {
    const [status, setStatus] = useState('checking')

    useEffect(() => {
        let isMounted = true

        async function checkAdminAccess() {
            try {
                const {
                    data: { session },
                    error: sessionError,
                } = await supabase.auth.getSession()

                if (sessionError || !session) {
                    if (isMounted) setStatus('unauthenticated')
                    return
                }

                const { data, error } = await supabase.rpc('is_admin')

                if (error || data !== true) {
                    await supabase.auth.signOut()

                    if (isMounted) setStatus('denied')
                    return
                }

                if (isMounted) setStatus('allowed')
            } catch (error) {
                console.error('Admin access check failed:', error)

                if (isMounted) setStatus('denied')
            }
        }

        checkAdminAccess()

        return () => {
            isMounted = false
        }
    }, [])

    if (status === 'checking') {
        return (
            <div className="flex min-h-screen items-center justify-center">
                <p className="text-sm text-muted">
                    Checking admin access...
                </p>
            </div>
        )
    }

    if (status === 'unauthenticated') {
        return <Navigate to="/admin/login" replace />
    }

    if (status === 'denied') {
        return <Navigate to="/" replace />
    }

    return children
}

export default AdminRoute
