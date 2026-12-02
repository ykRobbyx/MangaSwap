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
      mangaId?: string;
      email?: string;
      socialHandle?: string;
    };

    const email = body.email?.trim().toLowerCase();
    if (!body.mangaId || !email || !email.includes('@')) {
      return NextResponse.json(
        { error: 'Introdu o adresă de email validă.' },
        { status: 400 }
      );
    }

    const { error } = await adminDb.from('waitlist_entries').insert({
      manga_id: body.mangaId,
      email,
      social_handle: body.socialHandle?.trim() || null,
    });

    if (error) {
      return NextResponse.json(
        { error: 'Nu am putut salva cererea. Încearcă din nou.' },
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
