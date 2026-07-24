import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://ozevwnshdjvfloegeqmi.supabase.co';
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im96ZXZ3bnNoZGp2ZmxvZWdlcW1pIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODQ4NjU1MDgsImV4cCI6MjEwMDQ0MTUwOH0.ZIk4tSoW82L2u9KatUX4Nc6WF5H345wlPrKuiVVP7Kk';

export const supabase = createClient(supabaseUrl, supabaseKey);
