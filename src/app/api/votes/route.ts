import { NextResponse } from 'next/server';
import { POLL_CANDIDATES } from '@/lib/constants';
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
      titleOption?: string;
      voterEmail?: string;
    };

    if (
      !body.titleOption ||
      !(POLL_CANDIDATES as readonly string[]).includes(body.titleOption)
    ) {
      return NextResponse.json(
        { error: 'Alege un titlu valid din listă.' },
        { status: 400 }
      );
    }

    const { error } = await adminDb.from('manga_votes').insert({
      title_option: body.titleOption,
      voter_email: body.voterEmail?.trim().toLowerCase() || null,
    });

    if (error) {
      return NextResponse.json(
        { error: 'Nu am putut înregistra votul.' },
        { status: 500 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: 'Cerere invalidă.' },
      { status: 400 }
    );
  }
}
