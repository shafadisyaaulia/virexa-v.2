// lib/supabase.ts
import { createClient } from '@supabase/supabase-js';

// Ambil URL dan Anon Key dari Dashboard Supabase -> Project Settings -> API
const SUPABASE_URL = "https://dtbnixgvgcdugoqdyfmc.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImR0Ym5peGd2Z2NkdWdvcWR5Zm1jIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODQxMzAxNTIsImV4cCI6MjA5OTcwNjE1Mn0.IgSM4LHf9bf__hSpfEjUa-X1S4_cPiFFN2svoo1j4Xw";

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);