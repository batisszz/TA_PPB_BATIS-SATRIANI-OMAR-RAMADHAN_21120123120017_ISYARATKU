import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://zaokkcvcpfgejbvzygwe.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inphb2trY3ZjcGZnZWpidnp5Z3dlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjI0OTYxNDgsImV4cCI6MjA3ODA3MjE0OH0.HTrO4HX3QxjErrtMmj0yhPMUDrEb9B4vKtWt7S4JEp4'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)