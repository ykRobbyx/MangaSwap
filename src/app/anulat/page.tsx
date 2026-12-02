import Link from 'next/link';
import { XCircle } from 'lucide-react';

export default async function CancelPage({
  searchParams,
}: {
  searchParams: Promise<{ slug?: string }>;
}) {
  const { slug } = await searchParams;

  return (
    <div className="mx-auto max-w-xl px-4 py-16 sm:px-6">
      <div className="manga-panel bg-white p-8">
        <div className="inline-flex h-12 w-12 items-center justify-center border-2 border-ink bg-amber text-ink">
          <XCircle className="h-7 w-7" />
        </div>
        <h1 className="mt-4 text-3xl font-extrabold">Plata a fost anulată</h1>
        <p className="mt-2 text-sm text-neutral-700">
          Nu ți-a fost retras niciun ban de pe card. Poți relua rezervarea
          oricând dorești.
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          {slug && (
            <Link href={`/inchiriaza/${slug}`} className="manga-btn-primary">
              Încearcă din nou
            </Link>
          )}
          <Link href="/" className="manga-btn-secondary">
            Înapoi la catalog
          </Link>
        </div>
      </div>
    </div>
  );
}
