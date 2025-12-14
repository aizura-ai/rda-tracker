import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

// Hardcoded for now
const SUPABASE_URL = "https://pjiiosmyvxdfpjerzvcc.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBqaWlvc215dnhkZnBqZXJ6dmNjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjU3NDAxNDMsImV4cCI6MjA4MTMxNjE0M30.dbRX2P4vSYseI7KSEArLk0C6CcSpj3aasAf1sft2Noc";

export const createClient = async () => {
  const cookieStore = await cookies();

  return createServerClient(
    SUPABASE_URL,
    SUPABASE_ANON_KEY,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // The `setAll` method was called from a Server Component.
            // This can be ignored if you have middleware refreshing sessions.
          }
        },
      },
    }
  );
};
