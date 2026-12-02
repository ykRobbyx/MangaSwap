import { NextResponse } from 'next/server';
import type Stripe from 'stripe';
import { getStripe } from '@/lib/stripe';
import { createAdminSupabaseClient } from '@/lib/supabase/server';

export async function POST(request: Request) {
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  const signature = request.headers.get('stripe-signature');

  if (!webhookSecret || !signature) {
    return NextResponse.json(
      { error: 'Lipsește STRIPE_WEBHOOK_SECRET sau semnătura Stripe.' },
      { status: 400 }
    );
  }

  const adminDb = createAdminSupabaseClient();
  if (!adminDb) {
    return NextResponse.json(
      { error: 'Supabase admin client neconfigurat.' },
      { status: 500 }
    );
  }

  let event: Stripe.Event;
  const stripe = getStripe();

  try {
    const rawBody = await request.text();
    event = stripe.webhooks.constructEvent(rawBody, signature, webhookSecret);
  } catch (err) {
    console.error('Webhook signature verification failed:', err);
    return NextResponse.json({ error: 'Semnătură invalidă.' }, { status: 400 });
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object as Stripe.Checkout.Session;
    const rentalId = session.metadata?.rental_id;
    const mangaId = session.metadata?.manga_id;

    if (!rentalId || !mangaId) {
      return NextResponse.json({ received: true });
    }

    const paymentIntentId =
      typeof session.payment_intent === 'string'
        ? session.payment_intent
        : session.payment_intent?.id ?? null;

    let paymentMethodId: string | null = null;
    if (paymentIntentId) {
      const pi = await stripe.paymentIntents.retrieve(paymentIntentId);
      paymentMethodId =
        typeof pi.payment_method === 'string'
          ? pi.payment_method
          : pi.payment_method?.id ?? null;
    }

    // Actualizează închirierea ca plătită; indexul unic one_active_rental_per_manga
    // garantează că același volum nu poate fi rezervat de 2 persoane simultan.
    const { data: updatedRental, error: updateError } = await adminDb
      .from('rentals')
      .update({
        status: 'paid_awaiting_handoff',
        stripe_payment_intent_id: paymentIntentId,
      })
      .eq('id', rentalId)
      .select('id, user_id, protection_mode')
      .maybeSingle();

    if (updateError) {
      // Conflict concurent: altcineva a plătit în aceeași secundă -> rambursare automată
      if (paymentIntentId) {
        await stripe.refunds.create({ payment_intent: paymentIntentId });
      }
      await adminDb
        .from('rentals')
        .update({ status: 'cancelled' })
        .eq('id', rentalId);
      return NextResponse.json({ received: true, refundedConflict: true });
    }

    await adminDb
      .from('mangas')
      .update({ status: 'rented' })
      .eq('id', mangaId);

    if (
      updatedRental?.user_id &&
      updatedRental.protection_mode === 'verified_local' &&
      paymentMethodId
    ) {
      const customerId =
        typeof session.customer === 'string'
          ? session.customer
          : session.customer?.id ?? null;

      await adminDb
        .from('profiles')
        .update({
          ...(customerId ? { stripe_customer_id: customerId } : {}),
          default_payment_method_id: paymentMethodId,
        })
        .eq('id', updatedRental.user_id);
    }
  }

  return NextResponse.json({ received: true });
}
