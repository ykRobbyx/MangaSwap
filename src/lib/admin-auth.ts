import {
  createAdminSupabaseClient,
  createServerSupabaseClient,
} from '@/lib/supabase/server';

export async function requireAdmin() {
  const supabase = await createServerSupabaseClient();
  const adminDb = createAdminSupabaseClient();

  if (!supabase || !adminDb) {
    return { error: 'Supabase nu este configurat.', status: 500 as const };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: 'Autentificare necesară.', status: 401 as const };
  }

  const { data: profile } = await adminDb
    .from('profiles')
    .select('id, email, is_admin')
    .eq('id', user.id)
    .maybeSingle();

  if (!profile?.is_admin) {
    return { error: 'Acces interzis (doar admin).', status: 403 as const };
  }

  return { adminDb, adminUser: profile, error: null, status: 200 as const };
}
