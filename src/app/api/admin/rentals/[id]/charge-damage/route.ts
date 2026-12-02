import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/admin-auth';
import { getStripe, isStripeConfigured } from '@/lib/stripe';

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin();
  if (auth.error) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  if (!isStripeConfigured()) {
    return NextResponse.json(
      { error: 'Stripe nu este configurat.' },
      { status: 503 }
    );
  }

  const { id } = await context.params;
  const body = (await request.json().catch(() => ({}))) as {
    amountBani?: number;
    reasonNotes?: string;
  };

  const { data: rental } = await auth.adminDb
    .from('rentals')
    .select('*, mangas(replacement_value_bani, title, volume_number)')
    .eq('id', id)
    .maybeSingle();

  if (!rental) {
    return NextResponse.json(
      { error: 'Închirierea nu a fost găsită.' },
      { status: 404 }
    );
  }

  if (rental.protection_mode !== 'verified_local') {
    return NextResponse.json(
      {
        error:
          'Această comandă are deja garanție de 50 lei încasată; reține garanția în loc de taxare suplimentară.',
      },
      { status: 400 }
    );
  }

  const maxReplacement = rental.mangas?.replacement_value_bani ?? 6500;
  const chargeAmount = Math.min(
    Math.max(Number(body.amountBani || maxReplacement), 500),
    maxReplacement
  );

  const stripe = getStripe();

  let customerId: string | null = null;
  let paymentMethodId: string | null = null;

  if (rental.user_id) {
    const { data: profile } = await auth.adminDb
      .from('profiles')
      .select('stripe_customer_id, default_payment_method_id')
      .eq('id', rental.user_id)
      .maybeSingle();
    customerId = profile?.stripe_customer_id ?? null;
    paymentMethodId = profile?.default_payment_method_id ?? null;
  }

  if ((!customerId || !paymentMethodId) && rental.stripe_payment_intent_id) {
    const originalPi = await stripe.paymentIntents.retrieve(
      rental.stripe_payment_intent_id
    );
    customerId =
      typeof originalPi.customer === 'string'
        ? originalPi.customer
        : originalPi.customer?.id ?? customerId;
    paymentMethodId =
      typeof originalPi.payment_method === 'string'
        ? originalPi.payment_method
        : originalPi.payment_method?.id ?? paymentMethodId;
  }

  if (!customerId || !paymentMethodId) {
    return NextResponse.json(
      { error: 'Nu există un card salvat (off_session) pentru acest client.' },
      { status: 400 }
    );
  }

  try {
    const charge = await stripe.paymentIntents.create({
      amount: chargeAmount,
      currency: 'ron',
      customer: customerId,
      payment_method: paymentMethodId,
      off_session: true,
      confirm: true,
      description: `Contravaloare daună / nereturnare: ${rental.mangas?.title ?? 'Manga'} Vol. ${rental.mangas?.volume_number ?? 1}`,
      metadata: {
        rental_id: rental.id,
        reason: body.reasonNotes?.trim() || 'nereturnare_sau_dauna',
      },
    });

    await auth.adminDb
      .from('rentals')
      .update({
        status: 'damaged_charged',
        stripe_damage_charge_id: charge.id,
        return_condition_notes:
          body.reasonNotes?.trim() || 'Taxat pentru nereturnare / daună majoră',
      })
      .eq('id', id);

    await auth.adminDb
      .from('mangas')
      .update({ status: 'maintenance' })
      .eq('id', rental.manga_id);

    return NextResponse.json({ ok: true, chargeId: charge.id });
  } catch (err) {
    console.error('Off-session damage charge failed:', err);
    return NextResponse.json(
      {
        error:
          'Cardul nu a putut fi debitat automat (fonduri insuficiente sau necesită autentificare).',
      },
      { status: 402 }
    );
  }
}
