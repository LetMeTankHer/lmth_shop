
import { useState } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import AdminSidebar from '../components/AdminSidebar'
import AdminHeader from '../components/AdminHeader'

const pageTitles = {
    '/admin': 'Dashboard',
    '/admin/orders': 'Orders',
    '/admin/products': 'Products',
    '/admin/payment-methods': 'Payment Methods',
}

function AdminLayout() {
    const [sidebarOpen, setSidebarOpen] = useState(false)
    const location = useLocation()
    const navigate = useNavigate()

    const pageTitle = pageTitles[location.pathname] || 'Administration'

    async function handleLogout() {
        const { error } = await supabase.auth.signOut()

        if (error) {
            console.error('Logout failed:', error.message)
            alert('Unable to sign out. Please try again.')
            return
        }

        navigate('/admin/login', { replace: true })
    }

    return (
        <div className="min-h-screen bg-theme text-content">
            <AdminSidebar
                isOpen={sidebarOpen}
                onClose={() => setSidebarOpen(false)}
                onLogout={handleLogout}
            />

            <div className="min-h-screen lg:pl-72">
                <AdminHeader
                    title={pageTitle}
                    onMenuClick={() => setSidebarOpen(true)}
                />

                <main className="p-4 sm:p-6 lg:p-8">
                    <Outlet />
                </main>
            </div>
        </div>
    )
}

export default AdminLayout
