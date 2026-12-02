'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  CreditCard,
  Lock,
  MapPin,
  ShieldCheck,
  Truck,
  Wallet,
} from 'lucide-react';
import {
  GUEST_DEPOSIT_BANI,
  LOCAL_DELIVERY_BANI,
  PITESTI_PICKUP_SLOTS,
  PITESTI_PICKUP_SPOTS,
  formatLei,
} from '@/lib/constants';
import type { FulfillmentMode, Manga, ProtectionMode } from '@/types/database';

interface CheckoutFormProps {
  manga: Manga;
  defaultName?: string;
  defaultEmail?: string;
  defaultPhone?: string;
}

export function CheckoutForm({
  manga,
  defaultName = '',
  defaultEmail = '',
  defaultPhone = '',
}: CheckoutFormProps) {
  const [weeks, setWeeks] = useState(1);
  const [protectionMode, setProtectionMode] =
    useState<ProtectionMode>('verified_local');
  const [fulfillmentMode, setFulfillmentMode] =
    useState<FulfillmentMode>('pickup');
  const [pickupSpot, setPickupSpot] = useState<string>(PITESTI_PICKUP_SPOTS[0]);
  const [pickupSlot, setPickupSlot] = useState<string>(PITESTI_PICKUP_SLOTS[0]);
  const [deliveryAddress, setDeliveryAddress] = useState('');

  const [customerName, setCustomerName] = useState(defaultName);
  const [customerEmail, setCustomerEmail] = useState(defaultEmail);
  const [customerPhone, setCustomerPhone] = useState(defaultPhone);
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const rentalFeeBani = manga.weekly_price_bani * weeks;
  const depositBani =
    protectionMode === 'deposit_50' ? GUEST_DEPOSIT_BANI : 0;
  const deliveryFeeBani =
    fulfillmentMode === 'delivery' ? LOCAL_DELIVERY_BANI : 0;
  const totalBani = rentalFeeBani + depositBani + deliveryFeeBani;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mangaSlug: manga.slug,
          customerName,
          customerEmail,
          customerPhone,
          protectionMode,
          fulfillmentMode,
          pickupSpot,
          pickupSlot,
          deliveryAddress,
          weeks,
          acceptedTerms,
        }),
      });

      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        setError(data.error || 'Nu am putut porni plata Stripe.');
        return;
      }

      window.location.href = data.url;
    } catch {
      setError('Eroare de conexiune. Încearcă din nou.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-8 lg:grid-cols-12">
      {/* Coloana stângă: opțiuni */}
      <div className="space-y-6 lg:col-span-7">
        {/* 1. Durată */}
        <div className="manga-panel p-6">
          <h2 className="text-lg font-extrabold uppercase">
            1. Alege durata închirierii
          </h2>
          <div className="mt-4 grid grid-cols-4 gap-3">
            {[1, 2, 3, 4].map((w) => (
              <button
                key={w}
                type="button"
                onClick={() => setWeeks(w)}
                className={`border-2 border-ink p-3 text-center transition-colors ${
                  weeks === w
                    ? 'bg-crimson text-white shadow-panel-sm'
                    : 'bg-paper hover:bg-neutral-100'
                }`}
              >
                <span className="block text-lg font-extrabold">{w}</span>
                <span className="block text-[11px] font-bold uppercase">
                  {w === 1 ? 'săpt' : 'săpt'}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* 2. Protecție & Garanție */}
        <div className="manga-panel p-6">
          <h2 className="text-lg font-extrabold uppercase">
            2. Alege modul de protecție
          </h2>
          <p className="mt-1 text-xs text-neutral-600">
            Nu încărcăm și nu stocăm fotografii de buletin pe server.
          </p>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => setProtectionMode('verified_local')}
              className={`border-2 border-ink p-4 text-left transition-all ${
                protectionMode === 'verified_local'
                  ? 'bg-emerald-50 shadow-panel-sm'
                  : 'bg-white hover:bg-paper'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1 bg-jade px-2 py-0.5 text-[11px] font-extrabold uppercase text-white">
                  <ShieldCheck className="h-3.5 w-3.5" />0 lei garanție
                </span>
                <CreditCard className="h-4 w-4" />
              </div>
              <p className="mt-2 font-extrabold">Membru Verificat Local</p>
              <p className="mt-1 text-xs text-neutral-700">
                Salvezi cardul în siguranță prin Stripe + ne arăți CI-ul vizual
                la predarea în Pitești.
              </p>
            </button>

            <button
              type="button"
              onClick={() => setProtectionMode('deposit_50')}
              className={`border-2 border-ink p-4 text-left transition-all ${
                protectionMode === 'deposit_50'
                  ? 'bg-amber/20 shadow-panel-sm'
                  : 'bg-white hover:bg-paper'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1 bg-amber px-2 py-0.5 text-[11px] font-extrabold uppercase text-ink">
                  <Wallet className="h-3.5 w-3.5" />
                  +50 lei rambursabil
                </span>
                <Wallet className="h-4 w-4" />
              </div>
              <p className="mt-2 font-extrabold">Opțiune Guest (Depozit)</p>
              <p className="mt-1 text-xs text-neutral-700">
                Nu salvezi cardul și nu arăți CI-ul. Cei 50 lei revin pe card
                automat la retur.
              </p>
            </button>
          </div>
        </div>

        {/* 3. Predare în Pitești */}
        <div className="manga-panel p-6">
          <h2 className="text-lg font-extrabold uppercase">
            3. Predare sau livrare în Pitești
          </h2>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => setFulfillmentMode('pickup')}
              className={`flex items-center gap-3 border-2 border-ink p-3.5 text-left ${
                fulfillmentMode === 'pickup'
                  ? 'bg-paper shadow-panel-sm'
                  : 'bg-white'
              }`}
            >
              <MapPin className="h-5 w-5 shrink-0 text-crimson" />
              <div>
                <p className="text-sm font-extrabold">Predare personală (0 lei)</p>
                <p className="text-xs text-neutral-600">
                  Puncte fixe din Pitești
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setFulfillmentMode('delivery')}
              className={`flex items-center gap-3 border-2 border-ink p-3.5 text-left ${
                fulfillmentMode === 'delivery'
                  ? 'bg-paper shadow-panel-sm'
                  : 'bg-white'
              }`}
            >
              <Truck className="h-5 w-5 shrink-0 text-crimson" />
              <div>
                <p className="text-sm font-extrabold">
                  Livrare locală (+{formatLei(LOCAL_DELIVERY_BANI)})
                </p>
                <p className="text-xs text-neutral-600">
                  Direct la adresă în Pitești
                </p>
              </div>
            </button>
          </div>

          {fulfillmentMode === 'pickup' ? (
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-bold uppercase">
                  Punct de întâlnire
                </label>
                <select
                  value={pickupSpot}
                  onChange={(e) => setPickupSpot(e.target.value)}
                  className="mt-1 w-full border-2 border-ink bg-paper px-3 py-2 text-sm font-medium focus:outline-none"
                >
                  {PITESTI_PICKUP_SPOTS.map((spot) => (
                    <option key={spot} value={spot}>
                      {spot}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase">
                  Interval preferat
                </label>
                <select
                  value={pickupSlot}
                  onChange={(e) => setPickupSlot(e.target.value)}
                  className="mt-1 w-full border-2 border-ink bg-paper px-3 py-2 text-sm font-medium focus:outline-none"
                >
                  {PITESTI_PICKUP_SLOTS.map((slot) => (
                    <option key={slot} value={slot}>
                      {slot}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          ) : (
            <div className="mt-4">
              <label className="block text-xs font-bold uppercase">
                Adresa completă în Pitești *
              </label>
              <input
                type="text"
                required={fulfillmentMode === 'delivery'}
                value={deliveryAddress}
                onChange={(e) => setDeliveryAddress(e.target.value)}
                placeholder="Ex: Str. Exercitiu, Bl. A1, Sc. B, Ap. 4, Pitești"
                className="mt-1 w-full border-2 border-ink bg-paper px-3 py-2 text-sm focus:outline-none"
              />
            </div>
          )}
        </div>

        {/* 4. Date contact */}
        <div className="manga-panel p-6">
          <h2 className="text-lg font-extrabold uppercase">
            4. Date de contact (pentru predare)
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold uppercase">
                Nume complet * (ca pe CI dacă alegi 0 lei garanție)
              </label>
              <input
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Ex: Andrei Popescu"
                className="mt-1 w-full border-2 border-ink bg-paper px-3 py-2 text-sm focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase">Email *</label>
              <input
                type="email"
                required
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                placeholder="andrei@exemplu.ro"
                className="mt-1 w-full border-2 border-ink bg-paper px-3 py-2 text-sm focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase">
                Telefon (WhatsApp) *
              </label>
              <input
                type="tel"
                required
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="07xx xxx xxx"
                className="mt-1 w-full border-2 border-ink bg-paper px-3 py-2 text-sm focus:outline-none"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Coloana dreaptă: sumar plată */}
      <div className="lg:col-span-5">
        <div className="manga-panel sticky top-24 bg-white p-6">
          <span className="inline-block border-2 border-ink bg-paper px-2.5 py-0.5 text-xs font-extrabold uppercase">
            Sumar comandă
          </span>
          <h3 className="mt-3 text-2xl font-extrabold">
            {manga.title} · Vol. {manga.volume_number}
          </h3>
          <p className="text-xs font-bold uppercase text-neutral-500">
            {manga.author} · {manga.condition_notes}
          </p>

          <div className="mt-5 space-y-2.5 border-y-2 border-ink py-4 text-sm">
            <div className="flex justify-between">
              <span>
                Închiriere ({weeks} {weeks === 1 ? 'săpt' : 'săpt'} ×{' '}
                {formatLei(manga.weekly_price_bani)})
              </span>
              <strong>{formatLei(rentalFeeBani)}</strong>
            </div>

            <div className="flex justify-between">
              <span>
                {protectionMode === 'verified_local'
                  ? 'Garanție (Membru Verificat)'
                  : 'Garanție rambursabilă (50 lei)'}
              </span>
              <strong>{formatLei(depositBani)}</strong>
            </div>

            <div className="flex justify-between">
              <span>
                {fulfillmentMode === 'pickup'
                  ? 'Predare personală Pitești'
                  : 'Livrare locală Pitești'}
              </span>
              <strong>{formatLei(deliveryFeeBani)}</strong>
            </div>
          </div>

          <div className="mt-4 flex items-baseline justify-between">
            <span className="text-base font-extrabold uppercase">
              Total de plată acum
            </span>
            <span className="text-3xl font-extrabold text-crimson">
              {formatLei(totalBani)}
            </span>
          </div>

          {protectionMode === 'verified_local' && (
            <p className="mt-2 border border-ink bg-emerald-50 p-2.5 text-xs text-emerald-950">
              <strong>Protecție 0 lei garanție:</strong> Cardul se salvează
              în Stripe și se poate debita până la{' '}
              <strong>{formatLei(manga.replacement_value_bani)}</strong> doar
              dacă volumul nu este returnat sau este distrus iremediabil.
            </p>
          )}

          <label className="mt-4 flex items-start gap-2.5 text-xs text-neutral-700">
            <input
              type="checkbox"
              checked={acceptedTerms}
              onChange={(e) => setAcceptedTerms(e.target.checked)}
              className="mt-0.5 h-4 w-4 shrink-0 border-2 border-ink accent-crimson"
            />
            <span>
              Sunt de acord cu{' '}
              <Link href="/termeni" className="font-bold underline">
                Termenii MangaSwap Pitești & GDPR
              </Link>{' '}
              (verificare vizuală CI fără stocare de imagini / condiții de
              returnare în 7 zile).
            </span>
          </label>

          {error && (
            <p className="mt-4 border-2 border-ink bg-red-100 p-3 text-xs font-bold text-red-900">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="manga-btn-primary mt-5 w-full"
          >
            <Lock className="h-4 w-4" />
            {loading
              ? 'Se deschide Stripe Checkout...'
              : `Plătește ${formatLei(totalBani)} cu Stripe`}
          </button>

          <p className="mt-3 text-center text-[11px] text-neutral-500">
            Plată securizată prin Stripe (Apple Pay / Google Pay / Card în RON)
          </p>
        </div>
      </div>
    </form>
  );
}
