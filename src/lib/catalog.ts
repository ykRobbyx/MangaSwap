import {
  FALLBACK_MANGAS,
  FALLBACK_POLL_COUNTS,
  POLL_CANDIDATES,
} from '@/lib/constants';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import type { Manga, PollOptionCount } from '@/types/database';

export async function getCatalogData(): Promise<{
  mangas: Manga[];
  pollCounts: PollOptionCount[];
  isLiveDb: boolean;
}> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return {
      mangas: FALLBACK_MANGAS,
      pollCounts: FALLBACK_POLL_COUNTS,
      isLiveDb: false,
    };
  }

  const [{ data: mangasData, error: mangasErr }, { data: votesData }] =
    await Promise.all([
      supabase
        .from('mangas')
        .select('*')
        .order('created_at', { ascending: true }),
      supabase.from('manga_votes').select('title_option'),
    ]);

  if (mangasErr || !mangasData || mangasData.length === 0) {
    return {
      mangas: FALLBACK_MANGAS,
      pollCounts: FALLBACK_POLL_COUNTS,
      isLiveDb: false,
    };
  }

  const tally = new Map<string, number>();
  for (const candidate of POLL_CANDIDATES) {
    tally.set(candidate, 0);
  }
  for (const row of votesData ?? []) {
    const key = row.title_option;
    tally.set(key, (tally.get(key) ?? 0) + 1);
  }

  const pollCounts: PollOptionCount[] = Array.from(tally.entries())
    .map(([title_option, votes]) => ({ title_option, votes }))
    .sort((a, b) => b.votes - a.votes);

  return {
    mangas: mangasData as Manga[],
    pollCounts,
    isLiveDb: true,
  };
}

export async function getMangaBySlug(slug: string): Promise<{
  manga: Manga | null;
  isLiveDb: boolean;
}> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return {
      manga: FALLBACK_MANGAS.find((m) => m.slug === slug) ?? null,
      isLiveDb: false,
    };
  }

  const { data, error } = await supabase
    .from('mangas')
    .select('*')
    .eq('slug', slug)
    .maybeSingle();

  if (error || !data) {
    return {
      manga: FALLBACK_MANGAS.find((m) => m.slug === slug) ?? null,
      isLiveDb: false,
    };
  }

  return {
    manga: data as Manga,
    isLiveDb: true,
  };
}
