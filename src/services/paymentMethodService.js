
import { supabase } from '../lib/supabase'

export async function getActivePaymentMethods() {
    const { data, error } = await supabase
        .from('payment_methods')
        .select(`
            id,
            code,
            name,
            account_name,
            account_number,
            instructions,
            qr_image_path
        `)
        .eq('is_active', true)
        .order('sort_order', { ascending: true })

    if (error) {
        throw error
    }

    return data
}
