import Link from 'next/link';
import { CheckCircle2, MapPin } from 'lucide-react';
import { createAdminSupabaseClient } from '@/lib/supabase/server';
import { formatLei } from '@/lib/constants';

export const dynamic = 'force-dynamic';

export default async function SuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string }>;
}) {
  const { session_id } = await searchParams;
  const adminDb = createAdminSupabaseClient();

  let rentalDetails: {
    customer_name: string;
    fulfillment_mode: string;
    pickup_spot: string | null;
    pickup_slot: string | null;
    delivery_address: string | null;
    protection_mode: string;
    total_paid_bani: number;
    mangas?: { title: string; volume_number: number } | null;
  } | null = null;

  if (adminDb && session_id) {
    const { data } = await adminDb
      .from('rentals')
      .select(
        'customer_name, fulfillment_mode, pickup_spot, pickup_slot, delivery_address, protection_mode, total_paid_bani, mangas(title, volume_number)'
      )
      .eq('stripe_checkout_session_id', session_id)
      .maybeSingle();
    if (data) {
      rentalDetails = data as unknown as typeof rentalDetails;
    }
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
      <div className="manga-panel bg-white p-8">
        <div className="inline-flex h-12 w-12 items-center justify-center border-2 border-ink bg-jade text-white">
          <CheckCircle2 className="h-7 w-7" />
        </div>

        <h1 className="mt-4 text-3xl font-extrabold">
          Rezervare confirmată în Pitești!
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-neutral-700">
          Plata prin Stripe a fost procesată cu succes. Te contactăm în scurt
          timp pe telefon / WhatsApp pentru predarea volumului.
        </p>

        {rentalDetails && (
          <div className="mt-6 space-y-2 border-2 border-ink bg-paper p-4 text-sm">
            {rentalDetails.mangas && (
              <p>
                <strong>Volum:</strong> {rentalDetails.mangas.title} Vol.{' '}
                {rentalDetails.mangas.volume_number}
              </p>
            )}
            <p>
              <strong>Total achitat:</strong>{' '}
              {formatLei(rentalDetails.total_paid_bani)}
            </p>
            <p>
              <strong>Protecție:</strong>{' '}
              {rentalDetails.protection_mode === 'verified_local'
                ? 'Membru Verificat (0 lei garanție — adu CI-ul pentru verificare vizuală la predare)'
                : 'Guest (50 lei garanție rambursabilă la retur)'}
            </p>
            <p className="flex items-start gap-1.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-crimson" />
              <span>
                {rentalDetails.fulfillment_mode === 'pickup'
                  ? `Predare la: ${rentalDetails.pickup_spot} (${rentalDetails.pickup_slot})`
                  : `Livrare la: ${rentalDetails.delivery_address}`}
              </span>
            </p>
          </div>
        )}

        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/cont" className="manga-btn-primary">
            Vezi închirierea în contul meu
          </Link>
          <Link href="/" className="manga-btn-secondary">
            Înapoi la catalog
          </Link>
        </div>
      </div>
    </div>
  );
}
