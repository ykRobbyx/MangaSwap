'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  AlertTriangle,
  CheckCircle2,
  PackageCheck,
  ShieldCheck,
} from 'lucide-react';
import { formatLei } from '@/lib/constants';
import type { Rental } from '@/types/database';

interface AdminDashboardProps {
  rentals: Rental[];
}

export function AdminDashboard({ rentals }: AdminDashboardProps) {
  const router = useRouter();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  async function callAction(
    url: string,
    method: 'PATCH' | 'POST',
    rentalId: string,
    body?: Record<string, unknown>
  ) {
    setBusyId(rentalId);
    setFeedback(null);

    try {
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: body ? JSON.stringify(body) : undefined,
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        refundedDeposit?: boolean;
      };
      if (!res.ok) {
        setFeedback(`Eroare: ${data.error || 'Acțiune eșuată.'}`);
        return;
      }

      if (data.refundedDeposit) {
        setFeedback(
          'Retur confirmat și garanția de 50 lei a fost rambursată automat în Stripe!'
        );
      } else {
        setFeedback('Acțiune executată cu succes!');
      }
      router.refresh();
    } catch {
      setFeedback('Eroare de rețea.');
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      {feedback && (
        <div className="border-2 border-ink bg-amber/30 p-3 text-sm font-bold">
          {feedback}
        </div>
      )}

      {rentals.length === 0 ? (
        <div className="manga-panel bg-white p-6 text-sm text-neutral-700">
          Încă nu există comenzi înregistrate.
        </div>
      ) : (
        <div className="space-y-4">
          {rentals.map((r) => {
            const isBusy = busyId === r.id;
            const replacementBani = r.mangas?.replacement_value_bani ?? 6000;

            return (
              <div key={r.id} className="manga-panel bg-white p-5">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="border-2 border-ink bg-paper px-2.5 py-0.5 text-xs font-extrabold uppercase">
                        {r.status}
                      </span>
                      <span className="border-2 border-ink bg-white px-2.5 py-0.5 text-xs font-bold uppercase">
                        {r.protection_mode === 'verified_local'
                          ? 'Membru Verificat (0 lei)'
                          : 'Guest (50 lei garanție)'}
                      </span>
                      {r.profiles?.ci_visually_verified && (
                        <span className="inline-flex items-center gap-1 bg-jade px-2 py-0.5 text-xs font-extrabold text-white">
                          <ShieldCheck className="h-3.5 w-3.5" />
                          CI Verificat Vizual
                        </span>
                      )}
                    </div>

                    <h3 className="mt-2 text-lg font-extrabold">
                      {r.mangas?.title ?? 'Manga'} Vol.{' '}
                      {r.mangas?.volume_number ?? 1} — {r.customer_name}
                    </h3>
                    <p className="text-xs text-neutral-600">
                      {r.customer_email} · {r.customer_phone} ·{' '}
                      <strong>{formatLei(r.total_paid_bani)}</strong> ({r.weeks}{' '}
                      săpt)
                    </p>
                    <p className="mt-1 text-xs text-neutral-700">
                      {r.fulfillment_mode === 'pickup'
                        ? `Predare: ${r.pickup_spot} · ${r.pickup_slot}`
                        : `Livrare: ${r.delivery_address}`}
                    </p>
                    {r.due_at && (
                      <p className="mt-1 text-xs font-bold text-crimson">
                        Termen retur:{' '}
                        {new Date(r.due_at).toLocaleDateString('ro-RO')}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {r.user_id && !r.profiles?.ci_visually_verified && (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() =>
                          callAction(
                            `/api/admin/rentals/${r.id}/verify-ci`,
                            'PATCH',
                            r.id
                          )
                        }
                        className="manga-btn-secondary py-2 text-xs"
                      >
                        <ShieldCheck className="h-3.5 w-3.5" />
                        Confirmă CI vizual
                      </button>
                    )}

                    {r.status === 'paid_awaiting_handoff' && (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() =>
                          callAction(
                            `/api/admin/rentals/${r.id}/handoff`,
                            'PATCH',
                            r.id,
                            { conditionNotes: 'Predat în stare OK (foto făcute)' }
                          )
                        }
                        className="manga-btn-primary py-2 text-xs"
                      >
                        <PackageCheck className="h-3.5 w-3.5" />
                        Confirmă predare
                      </button>
                    )}

                    {(r.status === 'active' || r.status === 'overdue') && (
                      <>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() =>
                            callAction(
                              `/api/admin/rentals/${r.id}/return`,
                              'POST',
                              r.id,
                              { conditionNotes: 'Returnat în stare bună' }
                            )
                          }
                          className="inline-flex items-center gap-1.5 border-2 border-ink bg-jade px-3.5 py-2 text-xs font-extrabold uppercase text-white shadow-panel-sm"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          {r.protection_mode === 'deposit_50'
                            ? 'Confirmă retur + Refund 50 lei'
                            : 'Confirmă retur'}
                        </button>

                        {r.protection_mode === 'verified_local' && (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => {
                              if (
                                window.confirm(
                                  `Sigur vrei să taxezi cardul salvat cu ${formatLei(replacementBani)} pentru daună / nereturnare?`
                                )
                              ) {
                                callAction(
                                  `/api/admin/rentals/${r.id}/charge-damage`,
                                  'POST',
                                  r.id,
                                  {
                                    amountBani: replacementBani,
                                    reasonNotes:
                                      'Volum nereturnat / deteriorat iremediabil',
                                  }
                                );
                              }
                            }}
                            className="inline-flex items-center gap-1.5 border-2 border-ink bg-crimson px-3.5 py-2 text-xs font-extrabold uppercase text-white shadow-panel-sm"
                          >
                            <AlertTriangle className="h-3.5 w-3.5" />
                            Taxează {formatLei(replacementBani)}
                          </button>
                        )}
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
