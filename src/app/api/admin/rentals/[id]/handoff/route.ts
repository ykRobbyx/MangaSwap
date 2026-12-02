import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/admin-auth';

export async function PATCH(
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
    .select('id, manga_id, weeks, status')
    .eq('id', id)
    .maybeSingle();

  if (!rental) {
    return NextResponse.json(
      { error: 'Închirierea nu a fost găsită.' },
      { status: 404 }
    );
  }

  if (rental.status !== 'paid_awaiting_handoff') {
    return NextResponse.json(
      { error: 'Predarea poate fi confirmată doar pentru comenzi plătite.' },
      { status: 400 }
    );
  }

  const now = new Date();
  const dueAt = new Date(
    now.getTime() + rental.weeks * 7 * 24 * 60 * 60 * 1000
  ).toISOString();

  const { error: updateErr } = await auth.adminDb
    .from('rentals')
    .update({
      status: 'active',
      handed_off_at: now.toISOString(),
      due_at: dueAt,
      handoff_condition_notes:
        body.conditionNotes?.trim() || 'Predat în stare impecabilă (foto OK)',
    })
    .eq('id', id);

  if (updateErr) {
    return NextResponse.json(
      { error: 'Nu am putut confirma predarea.' },
      { status: 500 }
    );
  }

  await auth.adminDb
    .from('mangas')
    .update({ status: 'rented', next_available_at: dueAt })
    .eq('id', rental.manga_id);

  return NextResponse.json({ ok: true, dueAt });
}
