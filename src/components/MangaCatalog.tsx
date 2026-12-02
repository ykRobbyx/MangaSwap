'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Bell, BookMarked, CheckCircle2, Clock, Sparkles, X } from 'lucide-react';
import { formatLei } from '@/lib/constants';
import type { Manga } from '@/types/database';

interface MangaCatalogProps {
  mangas: Manga[];
}

export function MangaCatalog({ mangas }: MangaCatalogProps) {
  const [waitlistTarget, setWaitlistTarget] = useState<Manga | null>(null);
  const [email, setEmail] = useState('');
  const [socialHandle, setSocialHandle] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: 'ok' | 'err';
    msg: string;
  } | null>(null);

  async function submitWaitlist(e: React.FormEvent) {
    e.preventDefault();
    if (!waitlistTarget) return;
    setSubmitting(true);
    setFeedback(null);

    try {
      const res = await fetch('/api/waitlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mangaId: waitlistTarget.id,
          email,
          socialHandle,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok) {
        setFeedback({
          type: 'err',
          msg: data.error || 'Nu am putut salva cererea.',
        });
      } else {
        setFeedback({
          type: 'ok',
          msg: 'Gata! Te anunțăm imediat ce volumul revine în Pitești.',
        });
        setEmail('');
        setSocialHandle('');
      }
    } catch {
      setFeedback({ type: 'err', msg: 'Eroare de rețea. Încearcă din nou.' });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section id="catalog" className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="inline-block border-2 border-ink bg-amber px-3 py-1 text-xs font-extrabold uppercase tracking-wider">
            Stoc curent · 3 volume
          </span>
          <h2 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
            Catalogul MangaSwap Pitești
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-neutral-700 sm:text-base">
            Fiecare volum costă <strong>5 lei / săptămână</strong>. Poți alege
            între <strong>0 lei garanție</strong> (card salvat + verificare
            vizuală CI la predare) sau <strong>50 lei garanție rambursabilă</strong>.
          </p>
        </div>
        <div className="border-2 border-ink bg-white px-4 py-2 text-xs font-bold shadow-panel-sm">
          Predare personală în Pitești (0 lei) · Livrare locală (+10 lei)
        </div>
      </div>

      <div className="grid gap-7 md:grid-cols-3">
        {mangas.map((manga) => {
          const isAvailable = manga.status === 'available';

          return (
            <article
              key={manga.id}
              className="manga-panel flex flex-col justify-between overflow-hidden"
            >
              <div>
                {/* Copertă editorială / cover_url */}
                <div
                  className="relative flex h-56 flex-col justify-between border-b-2 border-ink p-5 text-white"
                  style={{
                    backgroundColor: manga.accent_color || '#E63946',
                  }}
                >
                  {manga.cover_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={manga.cover_url}
                      alt={`${manga.title} Vol. ${manga.volume_number}`}
                      className="absolute inset-0 h-full w-full object-cover"
                    />
                  ) : null}

                  <div className="relative z-10 flex items-center justify-between gap-2">
                    <span className="border-2 border-ink bg-paper px-2.5 py-0.5 text-xs font-extrabold uppercase text-ink">
                      Vol. {manga.volume_number}
                    </span>

                    {isAvailable ? (
                      <span className="inline-flex items-center gap-1 border-2 border-ink bg-jade px-2.5 py-0.5 text-xs font-extrabold uppercase text-white">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Disponibil
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 border-2 border-ink bg-ink px-2.5 py-0.5 text-xs font-extrabold uppercase text-amber">
                        <Clock className="h-3.5 w-3.5" />
                        {manga.status === 'rented' ? 'Închiriat' : 'Mentenanță'}
                      </span>
                    )}
                  </div>

                  {!manga.cover_url && (
                    <div className="relative z-10 mt-auto">
                      <p className="text-xs font-bold uppercase tracking-widest opacity-90">
                        {manga.author}
                      </p>
                      <h3 className="text-2xl font-extrabold leading-tight drop-shadow-sm">
                        {manga.title}
                      </h3>
                    </div>
                  )}
                </div>

                {/* Detalii */}
                <div className="p-5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-xl font-extrabold">
                        {manga.title} · Vol. {manga.volume_number}
                      </h3>
                      <p className="text-xs font-bold uppercase tracking-wide text-neutral-500">
                        {manga.genre} · {manga.language}
                      </p>
                    </div>
                    <div className="shrink-0 border-2 border-ink bg-paper px-2.5 py-1 text-right">
                      <span className="block text-base font-extrabold text-crimson">
                        {formatLei(manga.weekly_price_bani)}
                      </span>
                      <span className="block text-[10px] font-bold uppercase text-neutral-600">
                        / săpt
                      </span>
                    </div>
                  </div>

                  <p className="mt-3 text-sm leading-relaxed text-neutral-700">
                    {manga.synopsis}
                  </p>

                  <div className="mt-4 space-y-1.5 border-t border-dashed border-neutral-300 pt-3 text-xs text-neutral-600">
                    <p>
                      <strong className="text-ink">Stare copie:</strong>{' '}
                      {manga.condition_notes}
                    </p>
                    <p>
                      <strong className="text-ink">Valoare înlocuire:</strong>{' '}
                      {formatLei(manga.replacement_value_bani)} (doar în caz de
                      pierdere/daună majoră)
                    </p>
                  </div>
                </div>
              </div>

              <div className="border-t-2 border-ink bg-paper p-4">
                {isAvailable ? (
                  <Link
                    href={`/inchiriaza/${manga.slug}`}
                    className="manga-btn-primary w-full"
                  >
                    <BookMarked className="h-4 w-4" />
                    Închiriază · 5 lei/săpt
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setWaitlistTarget(manga);
                      setFeedback(null);
                    }}
                    className="manga-btn-secondary w-full"
                  >
                    <Bell className="h-4 w-4" />
                    Anunță-mă când revine
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </div>

      {/* Waitlist Modal */}
      {waitlistTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="manga-panel relative w-full max-w-md p-6">
            <button
              type="button"
              onClick={() => setWaitlistTarget(null)}
              className="absolute right-4 top-4 border-2 border-ink p-1 hover:bg-paper"
              aria-label="Închide"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-2 text-xs font-extrabold uppercase text-crimson">
              <Sparkles className="h-4 w-4" />
              Listă de așteptare
            </div>
            <h3 className="mt-1 text-xl font-extrabold">
              {waitlistTarget.title} · Vol. {waitlistTarget.volume_number}
            </h3>
            <p className="mt-1 text-sm text-neutral-600">
              Lasă emailul și opțional contul de TikTok/Instagram și îți scriem
              primul când revine în stoc în Pitești.
            </p>

            <form onSubmit={submitWaitlist} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-bold uppercase">
                  Email *
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nume@exemplu.ro"
                  className="mt-1 w-full border-2 border-ink bg-paper px-3 py-2 text-sm focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase">
                  TikTok / Instagram (opțional)
                </label>
                <input
                  type="text"
                  value={socialHandle}
                  onChange={(e) => setSocialHandle(e.target.value)}
                  placeholder="@username"
                  className="mt-1 w-full border-2 border-ink bg-paper px-3 py-2 text-sm focus:outline-none"
                />
              </div>

              {feedback && (
                <p
                  className={`border-2 border-ink p-2.5 text-xs font-bold ${
                    feedback.type === 'ok'
                      ? 'bg-emerald-100 text-emerald-900'
                      : 'bg-red-100 text-red-900'
                  }`}
                >
                  {feedback.msg}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="manga-btn-primary w-full"
              >
                {submitting ? 'Se salvează...' : 'Anunță-mă când revine'}
              </button>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
