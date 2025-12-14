import { createBrowserClient } from "@supabase/ssr";

// Hardcoded for now - will fix env var issue later
const SUPABASE_URL = "https://pjiiosmyvxdfpjerzvcc.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBqaWlvc215dnhkZnBqZXJ6dmNjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjU3NDAxNDMsImV4cCI6MjA4MTMxNjE0M30.dbRX2P4vSYseI7KSEArLk0C6CcSpj3aasAf1sft2Noc";

export const createClient = () => {
  return createBrowserClient(SUPABASE_URL, SUPABASE_ANON_KEY);
};
