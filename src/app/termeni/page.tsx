export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <div className="manga-panel bg-white p-8">
        <h1 className="text-3xl font-extrabold">
          Termeni, Condiții & GDPR · MangaSwap Pitești
        </h1>
        <p className="mt-2 text-xs font-bold uppercase text-neutral-500">
          mangaswap.app · Pitești, Argeș
        </p>

        <div className="mt-6 space-y-5 text-sm leading-relaxed text-neutral-800">
          <section>
            <h2 className="text-lg font-extrabold">
              1. Protecția datelor și verificarea CI (Fără stocare de poze)
            </h2>
            <p className="mt-1">
              MangaSwap nu solicită încărcarea de fotografii ale Cărții de
              Identitate (CI) pe website și nu stochează CNP-uri sau serii de
              buletin în baza de date. Pentru opțiunea{' '}
              <strong>Membru Verificat Local (0 lei garanție)</strong>,
              verificarea se face exclusiv vizual, față în față la predarea în
              Pitești, pentru a confirma că numele din cont corespunde cu
              persoana care ridică volumul.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-extrabold">
              2. Garanția de 50 lei vs Card salvat (Stripe)
            </h2>
            <p className="mt-1">
              • <strong>Membru Verificat Local:</strong> Plătești 5 lei/săpt și
              salvezi cardul securizat prin Stripe (SetupIntent). Cardul poate fi
              debitat până la valoarea de înlocuire afișată pe volum (55–65 lei)
              doar dacă volumul nu este returnat în 7 zile de la termenul limită
              (după notificări) sau este returnat cu pagini rupte, udate ori
              cotor rupt.
              <br />• <strong>Opțiune Guest (50 lei garanție):</strong> Cei 50
              lei sunt încasați la checkout și rambursați automat integral prin
              Stripe imediat ce volumul este predat înapoi în stare bună.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-extrabold">
              3. Uzură normală vs Daune
            </h2>
            <p className="mt-1">
              Uzura normală de citire nu este penalizată. La fiecare predare și
              retur în Pitești realizăm împreună 2 fotografii rapide de stare
              pentru transparență totală.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
