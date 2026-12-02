import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { getMangaBySlug } from '@/lib/catalog';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { CheckoutForm } from '@/components/CheckoutForm';

export const dynamic = 'force-dynamic';

export default async function RentMangaPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { manga } = await getMangaBySlug(slug);

  if (!manga) {
    notFound();
  }

  let defaultName = '';
  let defaultEmail = '';
  let defaultPhone = '';

  const supabase = await createServerSupabaseClient();
  if (supabase) {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user) {
      defaultEmail = user.email ?? '';
      const { data: profile } = await supabase
        .from('profiles')
        .select('full_name, phone')
        .eq('id', user.id)
        .maybeSingle();
      defaultName = profile?.full_name ?? '';
      defaultPhone = profile?.phone ?? '';
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <Link
        href="/#catalog"
        className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase hover:text-crimson"
      >
        <ArrowLeft className="h-4 w-4" />
        Înapoi la catalog
      </Link>

      <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
        Închiriază: {manga.title} · Vol. {manga.volume_number}
      </h1>
      <p className="mt-1 text-sm text-neutral-600">
        Pitești, Argeș · Tarif 5 lei / săptămână
      </p>

      {manga.status !== 'available' ? (
        <div className="manga-panel mt-8 bg-amber/20 p-6">
          <h2 className="text-xl font-extrabold">
            Acest volum este deja închiriat momentan
          </h2>
          <p className="mt-2 text-sm text-neutral-700">
            Revino pe pagina principală și apasă „Anunță-mă când revine” pentru
            a primi notificare imediat ce se eliberează în Pitești.
          </p>
          <Link href="/#catalog" className="manga-btn-primary mt-4">
            Vezi celelalte volume
          </Link>
        </div>
      ) : (
        <div className="mt-8">
          <CheckoutForm
            manga={manga}
            defaultName={defaultName}
            defaultEmail={defaultEmail}
            defaultPhone={defaultPhone}
          />
        </div>
      )}
    </div>
  );
}
