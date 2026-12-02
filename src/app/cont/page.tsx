import Link from 'next/link';
import { redirect } from 'next/navigation';
import { CreditCard, ShieldAlert, ShieldCheck } from 'lucide-react';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { formatLei } from '@/lib/constants';
import { SignOutButton } from '@/components/SignOutButton';
import type { Profile, Rental } from '@/types/database';

export const dynamic = 'force-dynamic';

const STATUS_LABELS: Record<string, string> = {
  pending_payment: 'Plată nefinalizată',
  paid_awaiting_handoff: 'Plătit · Așteaptă predarea',
  active: 'Activă (la tine)',
  returned: 'Returnată',
  overdue: 'Termen depășit',
  damaged_charged: 'Taxată daună',
  cancelled: 'Anulată',
};

export default async function AccountPage() {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-14">
        <div className="manga-panel bg-white p-6">
          <h1 className="text-2xl font-extrabold">Contul meu</h1>
          <p className="mt-2 text-sm text-neutral-700">
            Configurează cheile Supabase în <code>.env.local</code> pentru a
            activa autentificarea și istoricul închirierilor.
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

  const [{ data: profileData }, { data: rentalsData }] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', user.id).maybeSingle(),
    supabase
      .from('rentals')
      .select('*, mangas(title, volume_number, slug)')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false }),
  ]);

  const profile = profileData as Profile | null;
  const rentals = (rentalsData ?? []) as Rental[];

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold">
            Salut, {profile?.full_name || user.email}
          </h1>
          <p className="text-sm text-neutral-600">{user.email}</p>
        </div>
        <SignOutButton />
      </div>

      {/* Status verificare & card */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="manga-panel bg-white p-5">
          <div className="flex items-center gap-2 text-xs font-extrabold uppercase">
            {profile?.ci_visually_verified ? (
              <ShieldCheck className="h-4 w-4 text-jade" />
            ) : (
              <ShieldAlert className="h-4 w-4 text-amber" />
            )}
            Status Verificare CI (Pitești)
          </div>
          <p className="mt-2 text-base font-extrabold">
            {profile?.ci_visually_verified
              ? 'Verificat vizual la predare'
              : 'Neverificat încă'}
          </p>
          <p className="mt-1 text-xs text-neutral-600">
            {profile?.ci_visually_verified
              ? 'Poți închiria oricând cu 0 lei garanție (fără stocare de poze CI).'
              : 'La prima întâlnire în Pitești ne arăți buletinul 5 secunde și îți activăm statusul.'}
          </p>
        </div>

        <div className="manga-panel bg-white p-5">
          <div className="flex items-center gap-2 text-xs font-extrabold uppercase">
            <CreditCard className="h-4 w-4 text-crimson" />
            Card salvat Stripe
          </div>
          <p className="mt-2 text-base font-extrabold">
            {profile?.default_payment_method_id
              ? 'Card activ pentru 0 lei garanție'
              : 'Niciun card salvat încă'}
          </p>
          <p className="mt-1 text-xs text-neutral-600">
            Cardul se salvează securizat în Stripe la primul checkout ca Membru
            Verificat Local.
          </p>
        </div>
      </div>

      {/* Istoric închirieri */}
      <div className="mt-10">
        <h2 className="text-xl font-extrabold">Închirierile tale</h2>
        {rentals.length === 0 ? (
          <div className="manga-panel mt-4 bg-white p-6">
            <p className="text-sm text-neutral-700">
              Nu ai încă nicio închiriere. Alege un volum din catalog!
            </p>
            <Link href="/#catalog" className="manga-btn-primary mt-4">
              Vezi catalogul
            </Link>
          </div>
        ) : (
          <div className="mt-4 space-y-4">
            {rentals.map((rental) => (
              <div key={rental.id} className="manga-panel bg-white p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-lg font-extrabold">
                      {rental.mangas?.title ?? 'Manga'} · Vol.{' '}
                      {rental.mangas?.volume_number ?? 1}
                    </p>
                    <p className="text-xs text-neutral-600">
                      {rental.weeks} săptămâni · Total achitat:{' '}
                      {formatLei(rental.total_paid_bani)}
                    </p>
                  </div>
                  <span className="border-2 border-ink bg-paper px-3 py-1 text-xs font-extrabold uppercase">
                    {STATUS_LABELS[rental.status] || rental.status}
                  </span>
                </div>

                <div className="mt-3 grid gap-2 border-t border-dashed border-neutral-300 pt-3 text-xs text-neutral-700 sm:grid-cols-2">
                  <p>
                    <strong>Predare:</strong>{' '}
                    {rental.fulfillment_mode === 'pickup'
                      ? `${rental.pickup_spot} (${rental.pickup_slot})`
                      : `Livrare: ${rental.delivery_address}`}
                  </p>
                  <p>
                    <strong>Termen retur:</strong>{' '}
                    {rental.due_at
                      ? new Date(rental.due_at).toLocaleDateString('ro-RO')
                      : 'Se calculează la predarea fizică'}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
