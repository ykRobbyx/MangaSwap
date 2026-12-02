import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/admin-auth';

export async function PATCH(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin();
  if (auth.error) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { id } = await context.params;

  const { data: rental, error: rentalErr } = await auth.adminDb
    .from('rentals')
    .select('id, user_id')
    .eq('id', id)
    .maybeSingle();

  if (rentalErr || !rental) {
    return NextResponse.json(
      { error: 'Închirierea nu a fost găsită.' },
      { status: 404 }
    );
  }

  if (!rental.user_id) {
    return NextResponse.json(
      {
        error:
          'Utilizatorul a comandat fără cont. Verificarea vizuală a CI se atașează contului după autentificare.',
      },
      { status: 400 }
    );
  }

  const { error: updateErr } = await auth.adminDb
    .from('profiles')
    .update({
      ci_visually_verified: true,
      ci_verified_at: new Date().toISOString(),
      ci_verified_by: auth.adminUser.email,
    })
    .eq('id', rental.user_id);

  if (updateErr) {
    return NextResponse.json(
      { error: 'Nu am putut actualiza statusul de verificare.' },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true });
}
