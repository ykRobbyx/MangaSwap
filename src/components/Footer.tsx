import Link from 'next/link';

export function Footer() {
  return (
    <footer className="mt-20 border-t-2 border-ink bg-ink text-paper">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:grid-cols-3 sm:px-6">
        <div>
          <p className="text-xl font-extrabold tracking-tight">
            MangaSwap · Pitești
          </p>
          <p className="mt-2 text-sm text-neutral-300">
            Închiriere manga accesibilă în Pitești, Argeș. 5 lei / săptămână,
            fără risipă de bani pe volume citite o singură dată.
          </p>
          <p className="mt-3 text-xs font-bold uppercase tracking-wider text-amber">
            mangaswap.app
          </p>
        </div>

        <div>
          <p className="text-sm font-extrabold uppercase tracking-wider text-neutral-400">
            Navigare rapidă
          </p>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <Link href="/#catalog" className="hover:underline">
                Catalog Manga (5 lei/săpt)
              </Link>
            </li>
            <li>
              <Link href="/#protectie" className="hover:underline">
                0 lei garanție vs 50 lei garanție
              </Link>
            </li>
            <li>
              <Link href="/#vot" className="hover:underline">
                Votează următoarea achiziție
              </Link>
            </li>
            <li>
              <Link href="/termeni" className="hover:underline">
                Termeni, Garanții & GDPR (Fără poze CI)
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <p className="text-sm font-extrabold uppercase tracking-wider text-neutral-400">
            Comunitate Pitești
          </p>
          <p className="mt-3 text-sm text-neutral-300">
            Urmărește unboxing-uri, stocul nou și întâlnirile din Pitești pe
            TikTok:
          </p>
          <a
            href="https://www.tiktok.com/@mangaswap.ro"
            target="_blank"
            rel="noreferrer"
            className="mt-3 inline-flex items-center gap-2 border-2 border-paper bg-crimson px-4 py-2 text-xs font-extrabold uppercase tracking-wide text-white hover:bg-red-600"
          >
            TikTok @mangaswap.ro ↗
          </a>
        </div>
      </div>

      <div className="border-t border-neutral-800 px-4 py-4 text-center text-xs text-neutral-400">
        © {new Date().getFullYear()} MangaSwap Pitești · Plăți securizate cu
        Stripe (RON) · Nu stocăm fotografii cu actele de identitate.
      </div>
    </footer>
  );
}
