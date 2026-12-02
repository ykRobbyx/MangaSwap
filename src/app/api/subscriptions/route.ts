import { NextResponse } from 'next/server';
import { createAdminSupabaseClient } from '@/lib/supabase/server';

export async function POST(request: Request) {
  try {
    const adminDb = createAdminSupabaseClient();
    if (!adminDb) {
      return NextResponse.json(
        { error: 'Baza de date nu este conectată încă (mod preview).' },
        { status: 503 }
      );
    }

    const body = (await request.json()) as {
      email?: string;
      preferredTier?: 'reader_15' | 'otaku_25';
    };

    const email = body.email?.trim().toLowerCase();
    if (!email || !email.includes('@')) {
      return NextResponse.json(
        { error: 'Introdu o adresă de email validă.' },
        { status: 400 }
      );
    }

    if (
      body.preferredTier !== 'reader_15' &&
      body.preferredTier !== 'otaku_25'
    ) {
      return NextResponse.json(
        { error: 'Selectează unul dintre planurile viitoare.' },
        { status: 400 }
      );
    }

    const { error } = await adminDb.from('subscription_waitlist').insert({
      email,
      preferred_tier: body.preferredTier,
    });

    if (error) {
      return NextResponse.json(
        { error: 'Nu am putut salva înscrierea.' },
        { status: 500 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: 'Cerere invalidă.' }, { status: 400 });
  }
}
