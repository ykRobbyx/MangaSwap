'use client';

import { useState } from 'react';
import { Flame, ThumbsUp } from 'lucide-react';
import type { PollOptionCount } from '@/types/database';

interface NextMangaPollProps {
  initialCounts: PollOptionCount[];
}

export function NextMangaPoll({ initialCounts }: NextMangaPollProps) {
  const [counts, setCounts] = useState<PollOptionCount[]>(initialCounts);
  const [selected, setSelected] = useState<string>(
    initialCounts[0]?.title_option ?? ''
  );
  const [email, setEmail] = useState('');
  const [voted, setVoted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const totalVotes = counts.reduce((acc, item) => acc + item.votes, 0) || 1;

  async function handleVote(e: React.FormEvent) {
    e.preventDefault();
    if (!selected || voted) return;
    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/votes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ titleOption: selected, voterEmail: email }),
      });

      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        // În mod preview fără DB, permitem feedback local clar
        if (res.status === 503) {
          setCounts((prev) =>
            prev.map((item) =>
              item.title_option === selected
                ? { ...item, votes: item.votes + 1 }
                : item
            )
          );
          setVoted(true);
          return;
        }
        setError(data.error || 'Nu am putut înregistra votul.');
        return;
      }

      setCounts((prev) =>
        prev.map((item) =>
          item.title_option === selected
            ? { ...item, votes: item.votes + 1 }
            : item
        )
      );
      setVoted(true);
    } catch {
      setError('Eroare de rețea. Încearcă din nou.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <section id="vot" className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
      <div className="manga-panel grid gap-8 bg-white p-6 md:grid-cols-12 md:p-8">
        <div className="md:col-span-5">
          <span className="inline-flex items-center gap-1.5 border-2 border-ink bg-crimson px-3 py-1 text-xs font-extrabold uppercase text-white">
            <Flame className="h-3.5 w-3.5" />
            Decide comunitatea @mangaswap.ro
          </span>
          <h2 className="mt-3 text-3xl font-extrabold tracking-tight">
            Ce volum cumpărăm următorul?
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-neutral-700">
            Profitul din primele închirieri merge direct în volume noi pentru
            Pitești. Votează titlul pe care vrei să îl închiriezi cu 5 lei/săpt!
          </p>

          <form onSubmit={handleVote} className="mt-6 space-y-3">
            <div>
              <label className="block text-xs font-bold uppercase">
                Email (opțional, pentru notificare la lansare)
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nume@exemplu.ro"
                className="mt-1 w-full border-2 border-ink bg-paper px-3 py-2 text-sm focus:outline-none"
              />
            </div>

            {error && (
              <p className="border-2 border-ink bg-red-100 p-2 text-xs font-bold text-red-900">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading || voted || !selected}
              className="manga-btn-primary w-full"
            >
              <ThumbsUp className="h-4 w-4" />
              {voted
                ? 'Vot înregistrat! Mulțumim!'
                : loading
                  ? 'Se trimite...'
                  : 'Votează titlul selectat'}
            </button>
          </form>
        </div>

        <div className="space-y-3 md:col-span-7">
          {counts.map((item) => {
            const pct = Math.round((item.votes / totalVotes) * 100);
            const isSelected = selected === item.title_option;

            return (
              <button
                key={item.title_option}
                type="button"
                disabled={voted}
                onClick={() => setSelected(item.title_option)}
                className={`block w-full border-2 border-ink p-3 text-left transition-colors ${
                  isSelected ? 'bg-paper' : 'bg-white hover:bg-neutral-50'
                }`}
              >
                <div className="flex items-center justify-between text-sm font-extrabold">
                  <span className="flex items-center gap-2">
                    <span
                      className={`inline-block h-4 w-4 border-2 border-ink ${
                        isSelected ? 'bg-crimson' : 'bg-white'
                      }`}
                    />
                    {item.title_option}
                  </span>
                  <span className="text-xs font-bold text-neutral-600">
                    {item.votes} voturi ({pct}%)
                  </span>
                </div>
                <div className="mt-2 h-2.5 w-full border border-ink bg-white">
                  <div
                    className="h-full bg-crimson transition-all duration-300"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
