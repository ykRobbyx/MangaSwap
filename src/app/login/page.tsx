'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient, isSupabaseConfigured } from '@/lib/supabase/client';

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{
    type: 'ok' | 'err';
    text: string;
  } | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!isSupabaseConfigured()) {
      setMessage({
        type: 'err',
        text: 'Supabase nu este configurat încă în .env.local.',
      });
      return;
    }

    setLoading(true);
    setMessage(null);
    const supabase = createClient();

    try {
      if (mode === 'login') {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) {
          setMessage({ type: 'err', text: error.message });
          return;
        }
        router.push('/cont');
        router.refresh();
      } else {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: fullName },
          },
        });
        if (error) {
          setMessage({ type: 'err', text: error.message });
          return;
        }
        setMessage({
          type: 'ok',
          text: 'Cont creat! Verifică emailul pentru confirmare sau autentifică-te dacă confirmarea este dezactivată.',
        });
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-16 sm:px-6">
      <div className="manga-panel bg-white p-7">
        <div className="grid grid-cols-2 border-2 border-ink bg-paper">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setMessage(null);
            }}
            className={`py-2.5 text-xs font-extrabold uppercase ${
              mode === 'login' ? 'bg-crimson text-white' : ''
            }`}
          >
            Autentificare
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setMessage(null);
            }}
            className={`py-2.5 text-xs font-extrabold uppercase ${
              mode === 'register' ? 'bg-crimson text-white' : ''
            }`}
          >
            Cont nou
          </button>
        </div>

        <h1 className="mt-5 text-2xl font-extrabold">
          {mode === 'login'
            ? 'Intră în contul MangaSwap'
            : 'Creează cont MangaSwap Pitești'}
        </h1>
        <p className="mt-1 text-xs text-neutral-600">
          Cu cont poți urmări termenele de retur și statusul de Membru Verificat
          (0 lei garanție).
        </p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
          {mode === 'register' && (
            <div>
              <label className="block text-xs font-bold uppercase">
                Nume complet (ca pe CI)
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Andrei Popescu"
                className="mt-1 w-full border-2 border-ink bg-paper px-3 py-2 text-sm focus:outline-none"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-bold uppercase">Email</label>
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
            <label className="block text-xs font-bold uppercase">Parolă</label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minim 6 caractere"
              className="mt-1 w-full border-2 border-ink bg-paper px-3 py-2 text-sm focus:outline-none"
            />
          </div>

          {message && (
            <p
              className={`border-2 border-ink p-2.5 text-xs font-bold ${
                message.type === 'ok'
                  ? 'bg-emerald-100 text-emerald-900'
                  : 'bg-red-100 text-red-900'
              }`}
            >
              {message.text}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="manga-btn-primary w-full"
          >
            {loading
              ? 'Se procesează...'
              : mode === 'login'
                ? 'Intră în cont'
                : 'Creează cont'}
          </button>
        </form>
      </div>
    </div>
  );
}
