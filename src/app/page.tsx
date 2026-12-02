import Link from 'next/link';
import { ArrowDown, MapPin, ShieldCheck, Sparkles } from 'lucide-react';
import { getCatalogData } from '@/lib/catalog';
import { MangaCatalog } from '@/components/MangaCatalog';
import { ProtectionComparison } from '@/components/ProtectionComparison';
import { NextMangaPoll } from '@/components/NextMangaPoll';
import { SubscriptionsPreview } from '@/components/SubscriptionsPreview';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const { mangas, pollCounts, isLiveDb } = await getCatalogData();

  return (
    <div>
      {!isLiveDb && (
        <div className="border-b-2 border-ink bg-amber px-4 py-2 text-center text-xs font-bold text-ink">
          Mod Preview Local (date demo). Conectează variabilele Supabase &
          Stripe în <code>.env.local</code> pentru stoc și plăți live.
        </div>
      )}

      {/* Hero */}
      <section className="border-b-2 border-ink bg-paper">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 sm:px-6 md:grid-cols-12 md:py-20">
          <div className="md:col-span-7">
            <div className="inline-flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 border-2 border-ink bg-white px-3 py-1 text-xs font-extrabold uppercase shadow-panel-sm">
                <MapPin className="h-3.5 w-3.5 text-crimson" />
                Pitești · Argeș
              </span>
              <a
                href="https://www.tiktok.com/@mangaswap.ro"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 border-2 border-ink bg-ink px-3 py-1 text-xs font-extrabold uppercase text-white shadow-panel-sm hover:bg-neutral-800"
              >
                @mangaswap.ro pe TikTok ↗
              </a>
            </div>

            <h1 className="mt-5 text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-6xl">
              Citești manga în Pitești cu{' '}
              <span className="bg-crimson px-2 text-white">5 lei / săpt</span>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-neutral-700 sm:text-lg">
              Nu mai da 60–70 de lei pe un singur volum. Închiriază manga fizică
              în stare impecabilă, cu predare personală în Pitești sau livrare
              locală, și alege între <strong>0 lei garanție</strong> (verificare
              vizuală CI + card salvat) sau{' '}
              <strong>50 lei garanție rambursabilă</strong>.
            </p>

            <div className="mt-8 flex flex-wrap gap-4">
              <Link href="#catalog" className="manga-btn-primary">
                Vezi cele 3 volume disponibile
                <ArrowDown className="h-4 w-4" />
              </Link>
              <Link href="#protectie" className="manga-btn-secondary">
                <ShieldCheck className="h-4 w-4" />
                Cum funcționează garanția
              </Link>
            </div>
          </div>

          <div className="md:col-span-5">
            <div className="manga-panel bg-white p-6">
              <div className="flex items-center justify-between border-b-2 border-ink pb-3">
                <span className="text-xs font-extrabold uppercase tracking-wider text-crimson">
                  De ce MangaSwap?
                </span>
                <Sparkles className="h-4 w-4 text-ink" />
              </div>

              <div className="mt-4 space-y-4">
                <div className="flex gap-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center border-2 border-ink bg-amber text-xs font-extrabold">
                    1
                  </span>
                  <div>
                    <p className="text-sm font-extrabold">
                      5 lei / săptămână · Fără taxe ascunse
                    </p>
                    <p className="text-xs text-neutral-600">
                      Plătești online securizat în RON prin Stripe.
                    </p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center border-2 border-ink bg-amber text-xs font-extrabold">
                    2
                  </span>
                  <div>
                    <p className="text-sm font-extrabold">
                      0 lei garanție pentru Membri Verificați
                    </p>
                    <p className="text-xs text-neutral-600">
                      Doar ne arăți CI-ul la predare (nu stocăm poze!). Sau
                      alegi garanția de 50 lei rambursabilă automat.
                    </p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center border-2 border-ink bg-amber text-xs font-extrabold">
                    3
                  </span>
                  <div>
                    <p className="text-sm font-extrabold">
                      Predare în Pitești sau livrare la ușă
                    </p>
                    <p className="text-xs text-neutral-600">
                      Puncte fixe (Centru, Vivo!, Trivale, Argeș Mall) sau
                      livrare locală în oraș.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <MangaCatalog mangas={mangas} />
      <ProtectionComparison />
      <NextMangaPoll initialCounts={pollCounts} />
      <SubscriptionsPreview />
    </div>
  );
}
