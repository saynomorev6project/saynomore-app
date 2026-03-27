import { createClient } from '@supabase/supabase-js'

// Supabase configuration
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables. Please check your .env file.')
}

// Create Supabase client
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true,
    storage: window.localStorage,
  },
  db: {
    schema: 'public',
  },
  global: {
    headers: {
      'x-client-info': 'saynomore-fmcg@1.0.0',
    },
  },
})

// Auth helpers
export const auth = {
  signIn: async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })
    return { data, error }
  },
  
  signOut: async () => {
    const { error } = await supabase.auth.signOut()
    return { error }
  },
  
  getUser: async () => {
    const { data: { user }, error } = await supabase.auth.getUser()
    return { user, error }
  },
  
  getProfile: async (userId) => {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single()
    return { data, error }
  },
}

// Database helpers
export const db = {
  // SKUs
  getSKUs: async () => {
    const { data, error } = await supabase
      .from('skus')
      .select(`
        *,
        brand:brands(*),
        product:products(*),
        product_line:product_lines(*)
      `)
      .eq('is_active', true)
      .order('name')
    return { data, error }
  },
  
  // Suppliers
  getSuppliers: async () => {
    const { data, error } = await supabase
      .from('suppliers')
      .select('*')
      .eq('is_active', true)
      .order('name')
    return { data, error }
  },
  
  // Godowns
  getGodowns: async () => {
    const { data, error } = await supabase
      .from('godowns')
      .select('*')
      .eq('is_active', true)
      .order('name')
    return { data, error }
  },
  
  // Customers
  getCustomers: async () => {
    const { data, error } = await supabase
      .from('customers')
      .select('*')
      .eq('is_active', true)
      .order('is_favorite DESC, name')
    return { data, error }
  },
  
  // Shipments
  getShipments: async () => {
    const { data, error } = await supabase
      .from('shipments')
      .select(`
        *,
        supplier:suppliers(name, code),
        godown:godowns(name, code),
        items:shipment_items(
          *,
          sku:skus(name, sku_code)
        )
      `)
      .order('created_at', { ascending: false })
    return { data, error }
  },
  
  // Inventory
  getInventory: async () => {
    const { data, error } = await supabase
      .from('inventory_batches')
      .select(`
        *,
        sku:skus(*),
        godown:godowns(name)
      `)
      .gt('current_quantity', 0)
      .order('received_date')
    return { data, error }
  },
  
  // Sales
  getSales: async (startDate, endDate) => {
    let query = supabase
      .from('sales')
      .select(`
        *,
        customer:customers(name, code),
        items:sale_items(
          *,
          sku:skus(name, sku_code)
        )
      `)
      .order('sale_date', { ascending: false })
    
    if (startDate) {
      query = query.gte('sale_date', startDate)
    }
    if (endDate) {
      query = query.lte('sale_date', endDate)
    }
    
    const { data, error } = await query
    return { data, error }
  },
}

// Real-time subscriptions
export const subscribe = {
  toInventory: (callback) => {
    return supabase
      .channel('inventory_changes')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'inventory_batches'
      }, callback)
      .subscribe()
  },
  
  toSales: (callback) => {
    return supabase
      .channel('sales_changes')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'sales'
      }, callback)
      .subscribe()
  },
}

export default supabase
