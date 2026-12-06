
import { supabase } from '../lib/supabase'

export async function getFeaturedProducts() {
    const { data, error } = await supabase
        .from('products')
        .select('*')
        .eq('is_active', true)
        .eq('product_type', 'diamond_package')
        .order('is_featured', { ascending: false })
        .order('sort_order', { ascending: true })
        .limit(3)

    if (error) {
        throw error
    }

    return data
}


export async function getDiamondProducts() {
    const { data, error } = await supabase
        .from('products')
        .select('*')
        .eq('is_active', true)
        .eq('product_type', 'diamond_package')
        .order('sort_order', { ascending: true })

    if (error) {
        throw error
    }

    return data
}

