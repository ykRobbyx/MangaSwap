'use client';

import { useState } from 'react';
import { Layers, Sparkles } from 'lucide-react';

export function SubscriptionsPreview() {
  const [tier, setTier] = useState<'reader_15' | 'otaku_25'>('reader_15');
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleJoin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setStatus(null);

    try {
      const res = await fetch('/api/subscriptions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, preferredTier: tier }),
      });

      if (res.ok || res.status === 503) {
        setStatus(
          'Te-am adăugat pe lista de prioritate! Vei primi acces înainte de lansarea publică.'
        );
        setEmail('');
      } else {
        const data = (await res.json()) as { error?: string };
        setStatus(data.error || 'A apărut o eroare.');
      }
    } catch {
      setStatus('Eroare de rețea.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <section
      id="abonamente"
      className="border-t-2 border-ink bg-paper py-14"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 border-2 border-ink bg-white px-3 py-1 text-xs font-extrabold uppercase">
              <Layers className="h-3.5 w-3.5 text-crimson" />
              Roadmap · Se deblochează la 15+ volume
            </span>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight">
              Abonamente lunare (În curând)
            </h2>
            <p className="mt-2 text-sm text-neutral-700 sm:text-base">
              Momentan avem 3 volume, așa că închirierea per volum (5 lei/săpt)
              e cea mai corectă ca toată lumea să prindă stoc. Când ajungem la
              15–20 de volume în Pitești, activăm abonamentele cu{' '}
              <strong>schimb 1-la-1 la o singură întâlnire</strong>.
            </p>
          </div>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-3">
          <div
            onClick={() => setTier('reader_15')}
            className={`manga-panel cursor-pointer p-6 transition-colors ${
              tier === 'reader_15' ? 'bg-amber/20' : 'bg-white'
            }`}
          >
            <span className="text-xs font-extrabold uppercase text-neutral-600">
              Tier 1 · Reader
            </span>
            <p className="mt-2 text-3xl font-extrabold">
              15 lei <span className="text-sm font-bold">/ lună</span>
            </p>
            <ul className="mt-4 space-y-2 text-sm text-neutral-700">
              <li>• 1 volum activ simultan</li>
              <li>• Schimburi nelimitate în Pitești</li>
              <li>• Economisești 25% față de tarif săptămânal</li>
            </ul>
          </div>

          <div
            onClick={() => setTier('otaku_25')}
            className={`manga-panel cursor-pointer p-6 transition-colors ${
              tier === 'otaku_25' ? 'bg-amber/20' : 'bg-white'
            }`}
          >
            <span className="text-xs font-extrabold uppercase text-crimson">
              Tier 2 · Otaku Swap
            </span>
            <p className="mt-2 text-3xl font-extrabold">
              25 lei <span className="text-sm font-bold">/ lună</span>
            </p>
            <ul className="mt-4 space-y-2 text-sm text-neutral-700">
              <li>• 2 volume active simultan</li>
              <li>• Prioritate la volumele nou cumpărate</li>
              <li>• 1 livrare gratuită în Pitești / lună</li>
            </ul>
          </div>

          <form
            onSubmit={handleJoin}
            className="manga-panel flex flex-col justify-between bg-white p-6"
          >
            <div>
              <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase text-crimson">
                <Sparkles className="h-4 w-4" />
                Acces prioritar
              </div>
              <h3 className="mt-1 text-lg font-extrabold">
                Vrei abonament când extindem stocul?
              </h3>
              <p className="mt-1 text-xs text-neutral-600">
                Selectează cardul preferat ({tier === 'reader_15' ? 'Reader 15 lei' : 'Otaku 25 lei'}) și lasă emailul:
              </p>

              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="emailul-tau@exemplu.ro"
                className="mt-3 w-full border-2 border-ink bg-paper px-3 py-2 text-sm focus:outline-none"
              />

              {status && (
                <p className="mt-2 border border-ink bg-emerald-100 p-2 text-xs font-bold text-emerald-900">
                  {status}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="manga-btn-secondary mt-4 w-full"
            >
              {loading ? 'Se salvează...' : 'Anunță-mă la lansare'}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
