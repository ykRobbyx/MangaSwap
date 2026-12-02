import { redirect } from 'next/navigation';
import {
  createAdminSupabaseClient,
  createServerSupabaseClient,
} from '@/lib/supabase/server';
import { AdminDashboard } from '@/components/AdminDashboard';
import type { Rental } from '@/types/database';

export const dynamic = 'force-dynamic';

export default async function AdminPage() {
  const supabase = await createServerSupabaseClient();
  const adminDb = createAdminSupabaseClient();

  if (!supabase || !adminDb) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-14">
        <div className="manga-panel bg-white p-6">
          <h1 className="text-2xl font-extrabold">Admin MangaSwap</h1>
          <p className="mt-2 text-sm text-neutral-700">
            Configurează Supabase (inclusiv <code>SUPABASE_SERVICE_ROLE_KEY</code>)
            în <code>.env.local</code>.
          </p>
        </div>
      </div>
    );
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  const { data: profile } = await adminDb
    .from('profiles')
    .select('is_admin')
    .eq('id', user.id)
    .maybeSingle();

  if (!profile?.is_admin) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16">
        <div className="manga-panel bg-white p-6">
          <h1 className="text-2xl font-extrabold">Acces restricționat</h1>
          <p className="mt-2 text-sm text-neutral-700">
            Acest panou este doar pentru administratorii MangaSwap Pitești.
            Pentru a te seta admin, rulează în Supabase SQL Editor:{' '}
            <code>
              update public.profiles set is_admin = true where email =
              &apos;{user.email}&apos;;
            </code>
          </p>
        </div>
      </div>
    );
  }

  const { data: rentals } = await adminDb
    .from('rentals')
    .select(
      '*, mangas(title, volume_number, slug, replacement_value_bani), profiles(ci_visually_verified, default_payment_method_id, stripe_customer_id)'
    )
    .order('created_at', { ascending: false });

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-extrabold">
        Panou Admin · MangaSwap Pitești
      </h1>
      <p className="mt-1 text-sm text-neutral-600">
        Confirmă vizual CI-ul la predare, pornește cronometrul de 7 zile și
        rambursează automat garanția de 50 lei la retur.
      </p>

      <div className="mt-8">
        <AdminDashboard rentals={(rentals ?? []) as Rental[]} />
      </div>
    </div>
  );
}
