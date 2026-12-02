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

  const { id } = await context.params;
  const body = (await request.json().catch(() => ({}))) as {
    conditionNotes?: string;
  };

  const { data: rental } = await auth.adminDb
    .from('rentals')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (!rental) {
    return NextResponse.json(
      { error: 'Închirierea nu a fost găsită.' },
      { status: 404 }
    );
  }

  if (rental.status !== 'active' && rental.status !== 'overdue') {
    return NextResponse.json(
      { error: 'Doar închirierile active pot fi marcate ca returnate.' },
      { status: 400 }
    );
  }

  let refundId: string | null = rental.stripe_deposit_refund_id;

  if (
    rental.protection_mode === 'deposit_50' &&
    rental.deposit_bani > 0 &&
    rental.stripe_payment_intent_id &&
    !refundId &&
    isStripeConfigured()
  ) {
    const stripe = getStripe();
    const refund = await stripe.refunds.create({
      payment_intent: rental.stripe_payment_intent_id,
      amount: rental.deposit_bani,
      reason: 'requested_by_customer',
      metadata: {
        rental_id: rental.id,
        type: 'deposit_return',
      },
    });
    refundId = refund.id;
  }

  const { error: updateErr } = await auth.adminDb
    .from('rentals')
    .update({
      status: 'returned',
      returned_at: new Date().toISOString(),
      return_condition_notes:
        body.conditionNotes?.trim() || 'Returnată în stare bună',
      stripe_deposit_refund_id: refundId,
    })
    .eq('id', id);

  if (updateErr) {
    return NextResponse.json(
      { error: 'Nu am putut finaliza returul.' },
      { status: 500 }
    );
  }

  await auth.adminDb
    .from('mangas')
    .update({ status: 'available', next_available_at: null })
    .eq('id', rental.manga_id);

  return NextResponse.json({
    ok: true,
    refundedDeposit: Boolean(refundId),
  });
}
