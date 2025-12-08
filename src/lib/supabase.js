import { createClient } from '@supabase/supabase-js'

// REEMPLAZA con tus valores REALES
const supabaseUrl = 'https://oeahagzohdgfiguxjhzw.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9lYWhhZ3pvaGRnZmlndXhqaHp3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjUxNjI1MjYsImV4cCI6MjA4MDczODUyNn0.zVXBRtTTVbRS82ga2Ov0rdYSun-R6hEy22gMnTyeyYQ'

// Debug: verifica que las variables se cargaron
console.log('🔧 Supabase Config:')
console.log('URL:', supabaseUrl ? '✓ Loaded' : '❌ MISSING')
console.log('Key:', supabaseAnonKey ? `✓ Loaded (${supabaseAnonKey.length} chars)` : '❌ MISSING')

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('❌ ERROR: Missing Supabase credentials in .env file')
  console.error('Create .env file with VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY')
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true
  }
})
