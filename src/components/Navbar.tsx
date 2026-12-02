import Link from 'next/link';
import { BookOpen, ShieldCheck, User } from 'lucide-react';
import { createServerSupabaseClient } from '@/lib/supabase/server';

export async function Navbar() {
  let userEmail: string | null = null;
  let isAdmin = false;

  const supabase = await createServerSupabaseClient();
  if (supabase) {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user) {
      userEmail = user.email ?? null;
      const { data: profile } = await supabase
        .from('profiles')
        .select('is_admin')
        .eq('id', user.id)
        .maybeSingle();
      isAdmin = Boolean(profile?.is_admin);
    }
  }

  return (
    <header className="sticky top-0 z-40 border-b-2 border-ink bg-paper/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex h-10 w-10 items-center justify-center border-2 border-ink bg-crimson text-white shadow-panel-sm">
            <BookOpen className="h-5 w-5" />
          </span>
          <div>
            <span className="block text-lg font-extrabold leading-none tracking-tight">
              MangaSwap
            </span>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-neutral-600">
              Pitești · Argeș
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-6 text-sm font-bold md:flex">
          <Link href="/#catalog" className="hover:text-crimson">
            Catalog (3 volume)
          </Link>
          <Link href="/#protectie" className="hover:text-crimson">
            Cum funcționează
          </Link>
          <Link href="/#vot" className="hover:text-crimson">
            Votează următoarea
          </Link>
          <Link href="/#abonamente" className="hover:text-crimson">
            Abonamente
          </Link>
        </nav>

        <div className="flex items-center gap-2.5">
          {isAdmin && (
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 border-2 border-ink bg-amber px-3 py-1.5 text-xs font-extrabold uppercase shadow-panel-sm hover:-translate-y-0.5 transition-transform"
            >
              <ShieldCheck className="h-4 w-4" />
              Admin
            </Link>
          )}
          <Link
            href={userEmail ? '/cont' : '/login'}
            className="inline-flex items-center gap-1.5 border-2 border-ink bg-white px-3.5 py-1.5 text-xs font-extrabold uppercase shadow-panel-sm hover:-translate-y-0.5 transition-transform"
          >
            <User className="h-4 w-4" />
            {userEmail ? 'Contul meu' : 'Intră în cont'}
          </Link>
        </div>
      </div>
    </header>
  );
}
