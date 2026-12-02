import { Camera, CreditCard, ShieldCheck, Wallet } from 'lucide-react';

export function ProtectionComparison() {
  return (
    <section
      id="protectie"
      className="border-y-2 border-ink bg-white py-14"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-2xl">
          <span className="inline-block border-2 border-ink bg-paper px-3 py-1 text-xs font-extrabold uppercase tracking-wider">
            Protecție inteligentă · GDPR-Safe
          </span>
          <h2 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
            Cum protejăm volumele fără să speriem cititorii
          </h2>
          <p className="mt-2 text-sm text-neutral-700 sm:text-base">
            La checkout alegi exact varianta care ți se potrivește. Nu încărcăm
            și nu stocăm niciodată poze cu buletinul tău online.
          </p>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {/* Opțiunea 1 */}
          <div className="manga-panel bg-paper p-6">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 border-2 border-ink bg-jade px-3 py-1 text-xs font-extrabold uppercase text-white">
                <ShieldCheck className="h-4 w-4" />
                Recomandat · 0 lei garanție
              </span>
              <CreditCard className="h-6 w-6 text-ink" />
            </div>

            <h3 className="mt-4 text-2xl font-extrabold">
              Membru Verificat Local
            </h3>
            <p className="mt-1 text-sm text-neutral-700">
              Plătești doar <strong>5 lei / săptămână</strong>. Nu blochezi 50
              lei pe card.
            </p>

            <ul className="mt-4 space-y-2.5 text-sm">
              <li className="flex items-start gap-2">
                <span className="mt-0.5 font-extrabold text-jade">✓</span>
                <span>
                  Cardul este salvat criptat prin <strong>Stripe</strong>{' '}
                  (SetupIntent). Nu se retrage nimic în plus.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-0.5 font-extrabold text-jade">✓</span>
                <span>
                  La prima predare în Pitești, ne arăți <strong>CI-ul vizual</strong>{' '}
                  doar ca să confirmăm numele din cont (nu facem poză, nu salvăm
                  CNP-ul).
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-0.5 font-extrabold text-jade">✓</span>
                <span>
                  Cardul salvat se folosește exclusiv dacă volumul nu este
                  returnat după termene sau este distrus iremediabil.
                </span>
              </li>
            </ul>
          </div>

          {/* Opțiunea 2 */}
          <div className="manga-panel bg-white p-6">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 border-2 border-ink bg-amber px-3 py-1 text-xs font-extrabold uppercase text-ink">
                <Wallet className="h-4 w-4" />
                Fără card salvat
              </span>
              <Wallet className="h-6 w-6 text-ink" />
            </div>

            <h3 className="mt-4 text-2xl font-extrabold">
              Opțiune Guest · Garanție 50 lei
            </h3>
            <p className="mt-1 text-sm text-neutral-700">
              Ideală dacă nu vrei să salvezi cardul sau nu vrei verificare vizuală
              a CI-ului.
            </p>

            <ul className="mt-4 space-y-2.5 text-sm">
              <li className="flex items-start gap-2">
                <span className="mt-0.5 font-extrabold text-ink">•</span>
                <span>
                  Plătești <strong>5 lei/săpt + 50 lei garanție</strong> direct
                  în Stripe Checkout.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-0.5 font-extrabold text-ink">•</span>
                <span>
                  Nu trebuie să arăți CI-ul la predare și nu păstrăm metoda de
                  plată.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-0.5 font-extrabold text-ink">•</span>
                <span>
                  Cei <strong>50 lei</strong> se rambursează automat pe card
                  imediat ce returnezi manga în stare bună.
                </span>
              </li>
            </ul>
          </div>
        </div>

        {/* Condition check callout */}
        <div className="mt-6 flex flex-col items-start justify-between gap-4 border-2 border-ink bg-paper p-5 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center border-2 border-ink bg-white">
              <Camera className="h-5 w-5 text-crimson" />
            </span>
            <div>
              <p className="text-sm font-extrabold uppercase">
                Protocol rapid la predare & retur (30 secunde)
              </p>
              <p className="text-sm text-neutral-700">
                Facem împreună 2 poze rapide la cotor și pagini la predare și la
                retur, ca niciun cititor să nu fie taxat pentru o urmă veche.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
