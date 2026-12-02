import type { Manga, PollOptionCount } from '@/types/database';

export const WEEKLY_RENTAL_BANI = 500; // 5 lei / săptămână
export const GUEST_DEPOSIT_BANI = 5000; // 50 lei garanție rambursabilă
export const LOCAL_DELIVERY_BANI = 1000; // 10 lei livrare în Pitești

export const PITESTI_PICKUP_SPOTS = [
  'Piața Vasile Milea (Centru — lângă fântână)',
  'Vivo! Pitești (Intrarea principală)',
  'Parcul Trivale / Universitatea din Pitești',
  'Argeș Mall (Tudor Vladimirescu)',
] as const;

export const PITESTI_PICKUP_SLOTS = [
  'Luni–Vineri · 14:30 – 16:30',
  'Luni–Vineri · 17:00 – 19:30',
  'Sâmbătă–Duminică · 12:00 – 16:00',
] as const;

export const POLL_CANDIDATES = [
  'Berserk Deluxe / Vol. 1',
  'Demon Slayer Vol. 1',
  'One Piece Vol. 1',
  'Vagabond Vol. 1',
  'Attack on Titan Vol. 1',
  'Solo Leveling Vol. 1',
] as const;

export const FALLBACK_MANGAS: Manga[] = [
  {
    id: 'demo-chainsaw-man-1',
    slug: 'chainsaw-man-vol-1',
    title: 'Chainsaw Man',
    volume_number: 1,
    author: 'Tatsuki Fujimoto',
    genre: 'Action / Dark Fantasy',
    language: 'Engleză',
    synopsis:
      'Denji este un tânăr vânat de datorii care fuzionează cu Pochita, demonul drujbă, și devine vânător de demoni.',
    condition_notes: 'Stare 10/10 · copie nouă, colțuri impecabile, folie inclusă',
    weekly_price_bani: WEEKLY_RENTAL_BANI,
    replacement_value_bani: 6000,
    cover_url: null,
    accent_color: '#E63946',
    status: 'available',
    next_available_at: null,
  },
  {
    id: 'demo-jujutsu-kaisen-1',
    slug: 'jujutsu-kaisen-vol-1',
    title: 'Jujutsu Kaisen',
    volume_number: 1,
    author: 'Gege Akutami',
    genre: 'Supernatural / Shonen',
    language: 'Engleză',
    synopsis:
      'Yuji Itadori înghite un obiect blestemat de grad special și intră în lumea vrăjitorilor Jujutsu pentru a opri blestemele.',
    condition_notes: 'Stare 9.5/10 · pagini albe, fără îndoituri pe cotor',
    weekly_price_bani: WEEKLY_RENTAL_BANI,
    replacement_value_bani: 6000,
    cover_url: null,
    accent_color: '#2563EB',
    status: 'available',
    next_available_at: null,
  },
  {
    id: 'demo-death-note-1',
    slug: 'death-note-vol-1',
    title: 'Death Note',
    volume_number: 1,
    author: 'Tsugumi Ohba & Takeshi Obata',
    genre: 'Thriller / Psychological',
    language: 'Engleză',
    synopsis:
      'Light Yagami găsește un caiet supranatural cu care poate ucide pe oricine îi scrie numele — și începe un duel psihologic cu L.',
    condition_notes: 'Stare 10/10 · ediție standard, protejată la transport',
    weekly_price_bani: WEEKLY_RENTAL_BANI,
    replacement_value_bani: 6500,
    cover_url: null,
    accent_color: '#111111',
    status: 'available',
    next_available_at: null,
  },
];

export const FALLBACK_POLL_COUNTS: PollOptionCount[] = POLL_CANDIDATES.map((title_option, idx) => ({
  title_option,
  votes: [14, 11, 9, 8, 6, 12][idx] ?? 5,
}));

export function formatLei(bani: number): string {
  const lei = bani / 100;
  return Number.isInteger(lei) ? `${lei} lei` : `${lei.toFixed(2)} lei`;
}
