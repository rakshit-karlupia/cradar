export function isSupabasePublicConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  return Boolean(url && key && url.startsWith('http'));
}

export function isSupabaseAdminConfigured(): boolean {
  return (
    isSupabasePublicConfigured() &&
    Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY)
  );
}
