import { createClient } from '@supabase/supabase-js'

// REEMPLAZA con tus valores REALES
const supabaseUrl = 'https://oeahagzohdgfiguxjhzw.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9lYWhhZ3pvaGRnZmlndXhqaHp3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjUxNjI1MjYsImV4cCI6MjA4MDczODUyNn0.zVXBRtTTVbRS82ga2Ov0rdYSun-R6hEy22gMnTyeyYQ'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)