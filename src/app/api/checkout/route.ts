import { NextResponse } from 'next/server';
import {
  GUEST_DEPOSIT_BANI,
  LOCAL_DELIVERY_BANI,
  PITESTI_PICKUP_SLOTS,
  PITESTI_PICKUP_SPOTS,
} from '@/lib/constants';
import { getStripe, isStripeConfigured } from '@/lib/stripe';
import {
  createAdminSupabaseClient,
  createServerSupabaseClient,
} from '@/lib/supabase/server';
import type { FulfillmentMode, ProtectionMode } from '@/types/database';

interface CheckoutPayload {
  mangaSlug: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  protectionMode: ProtectionMode;
  fulfillmentMode: FulfillmentMode;
  pickupSpot?: string;
  pickupSlot?: string;
  deliveryAddress?: string;
  weeks: number;
  acceptedTerms: boolean;
}

export async function POST(request: Request) {
  try {
    if (!isStripeConfigured()) {
      return NextResponse.json(
        {
          error:
            'Stripe nu este configurat încă. Adaugă STRIPE_SECRET_KEY în .env.local pentru a testa plățile.',
        },
        { status: 503 }
      );
    }

    const adminDb = createAdminSupabaseClient();
    const serverSupabase = await createServerSupabaseClient();

    if (!adminDb || !serverSupabase) {
      return NextResponse.json(
        {
          error:
            'Supabase nu este configurat încă. Completează cheile Supabase în .env.local.',
        },
        { status: 503 }
      );
    }

    const body = (await request.json()) as CheckoutPayload;

    const customerName = body.customerName?.trim();
    const customerEmail = body.customerEmail?.trim().toLowerCase();
    const customerPhone = body.customerPhone?.trim();
    const weeks = Number(body.weeks);

    if (!body.mangaSlug || !customerName || !customerEmail || !customerPhone) {
      return NextResponse.json(
        { error: 'Completează numele, emailul și numărul de telefon.' },
        { status: 400 }
      );
    }

    if (!body.acceptedTerms) {
      return NextResponse.json(
        { error: 'Trebuie să accepți termenii de închiriere și condițiile de garanție.' },
        { status: 400 }
      );
    }

    if (!Number.isInteger(weeks) || weeks < 1 || weeks > 4) {
      return NextResponse.json(
        { error: 'Durata închirierii trebuie să fie între 1 și 4 săptămâni.' },
        { status: 400 }
      );
    }

    if (
      body.protectionMode !== 'verified_local' &&
      body.protectionMode !== 'deposit_50'
    ) {
      return NextResponse.json(
        { error: 'Mod de protecție invalid.' },
        { status: 400 }
      );
    }

    if (body.fulfillmentMode !== 'pickup' && body.fulfillmentMode !== 'delivery') {
      return NextResponse.json(
        { error: 'Metodă de predare invalidă.' },
        { status: 400 }
      );
    }

    if (body.fulfillmentMode === 'pickup') {
      if (
        !body.pickupSpot ||
        !(PITESTI_PICKUP_SPOTS as readonly string[]).includes(body.pickupSpot) ||
        !body.pickupSlot ||
        !(PITESTI_PICKUP_SLOTS as readonly string[]).includes(body.pickupSlot)
      ) {
        return NextResponse.json(
          { error: 'Selectează punctul și intervalul de întâlnire din Pitești.' },
          { status: 400 }
        );
      }
    } else if (!body.deliveryAddress || body.deliveryAddress.trim().length < 8) {
      return NextResponse.json(
        { error: 'Introdu adresa completă din Pitești pentru livrare.' },
        { status: 400 }
      );
    }

    const { data: manga, error: mangaError } = await adminDb
      .from('mangas')
      .select('*')
      .eq('slug', body.mangaSlug)
      .maybeSingle();

    if (mangaError || !manga) {
      return NextResponse.json(
        { error: 'Volumul manga nu a fost găsit.' },
        { status: 404 }
      );
    }

    if (manga.status !== 'available') {
      return NextResponse.json(
        {
          error:
            'Acest volum este deja închiriat momentan. Te poți înscrie pe lista de așteptare!',
        },
        { status: 409 }
      );
    }

    const {
      data: { user },
    } = await serverSupabase.auth.getUser();

    const rentalFeeBani = manga.weekly_price_bani * weeks;
    const depositBani =
      body.protectionMode === 'deposit_50' ? GUEST_DEPOSIT_BANI : 0;
    const deliveryFeeBani =
      body.fulfillmentMode === 'delivery' ? LOCAL_DELIVERY_BANI : 0;
    const totalPaidBani = rentalFeeBani + depositBani + deliveryFeeBani;

    const stripe = getStripe();

    let stripeCustomerId: string | undefined;
    if (user) {
      const { data: profile } = await adminDb
        .from('profiles')
        .select('stripe_customer_id')
        .eq('id', user.id)
        .maybeSingle();
      stripeCustomerId = profile?.stripe_customer_id ?? undefined;
    }

    if (!stripeCustomerId) {
      const existingCustomers = await stripe.customers.list({
        email: customerEmail,
        limit: 1,
      });
      if (existingCustomers.data.length > 0) {
        stripeCustomerId = existingCustomers.data[0].id;
      } else {
        const createdCustomer = await stripe.customers.create({
          email: customerEmail,
          name: customerName,
          phone: customerPhone,
          metadata: {
            source: 'mangaswap_pitesti',
            supabase_user_id: user?.id ?? '',
          },
        });
        stripeCustomerId = createdCustomer.id;
      }

      if (user) {
        await adminDb
          .from('profiles')
          .update({
            stripe_customer_id: stripeCustomerId,
            full_name: customerName,
            phone: customerPhone,
          })
          .eq('id', user.id);
      }
    }

    const { data: rental, error: insertError } = await adminDb
      .from('rentals')
      .insert({
        user_id: user?.id ?? null,
        customer_name: customerName,
        customer_email: customerEmail,
        customer_phone: customerPhone,
        manga_id: manga.id,
        protection_mode: body.protectionMode,
        fulfillment_mode: body.fulfillmentMode,
        pickup_spot:
          body.fulfillmentMode === 'pickup' ? body.pickupSpot ?? null : null,
        pickup_slot:
          body.fulfillmentMode === 'pickup' ? body.pickupSlot ?? null : null,
        delivery_address:
          body.fulfillmentMode === 'delivery'
            ? body.deliveryAddress?.trim() ?? null
            : null,
        weeks,
        rental_fee_bani: rentalFeeBani,
        deposit_bani: depositBani,
        delivery_fee_bani: deliveryFeeBani,
        total_paid_bani: totalPaidBani,
        status: 'pending_payment',
      })
      .select('id')
      .single();

    if (insertError || !rental) {
      return NextResponse.json(
        { error: 'Nu am putut inițializa rezervarea. Încearcă din nou.' },
        { status: 500 }
      );
    }

    const lineItems = [
      {
        price_data: {
          currency: 'ron',
          product_data: {
            name: `Închiriere: ${manga.title} Vol. ${manga.volume_number} (${weeks} ${weeks === 1 ? 'săptămână' : 'săptămâni'})`,
            description:
              body.protectionMode === 'verified_local'
                ? 'Membru Verificat Local — 0 lei garanție (verificare vizuală CI la predare în Pitești)'
                : 'Opțiune Guest — include garanție rambursabilă 50 lei',
          },
          unit_amount: manga.weekly_price_bani,
        },
        quantity: weeks,
      },
    ];

    if (depositBani > 0) {
      lineItems.push({
        price_data: {
          currency: 'ron',
          product_data: {
            name: 'Garanție rambursabilă (50 lei)',
            description:
              'Se returnează integral pe card imediat după predarea volumului în stare bună.',
          },
          unit_amount: depositBani,
        },
        quantity: 1,
      });
    }

    if (deliveryFeeBani > 0) {
      lineItems.push({
        price_data: {
          currency: 'ron',
          product_data: {
            name: 'Livrare locală în Pitești',
            description: `Adresă: ${body.deliveryAddress?.trim()}`,
          },
          unit_amount: deliveryFeeBani,
        },
        quantity: 1,
      });
    }

    const siteUrl =
      process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      customer: stripeCustomerId,
      line_items: lineItems,
      payment_intent_data:
        body.protectionMode === 'verified_local'
          ? {
              setup_future_usage: 'off_session',
              metadata: {
                rental_id: rental.id,
                manga_id: manga.id,
                protection_mode: body.protectionMode,
              },
            }
          : {
              metadata: {
                rental_id: rental.id,
                manga_id: manga.id,
                protection_mode: body.protectionMode,
              },
            },
      metadata: {
        rental_id: rental.id,
        manga_id: manga.id,
        manga_slug: manga.slug,
        protection_mode: body.protectionMode,
      },
      success_url: `${siteUrl}/succes?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${siteUrl}/anulat?slug=${encodeURIComponent(manga.slug)}`,
      locale: 'ro',
    });

    await adminDb
      .from('rentals')
      .update({ stripe_checkout_session_id: session.id })
      .eq('id', rental.id);

    return NextResponse.json({ url: session.url });
  } catch (err) {
    console.error('Checkout error:', err);
    return NextResponse.json(
      { error: 'Eroare la crearea sesiunii de plată Stripe.' },
      { status: 500 }
    );
  }
}
