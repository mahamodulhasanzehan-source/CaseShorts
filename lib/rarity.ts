import type { RarityConfig, RarityTier, ShortItem } from '@/types/shorts';

export const RARITY_ORDER: RarityTier[] = ['blue', 'purple', 'pink', 'red', 'gold'];

export const RARITY_CONFIGS: Record<RarityTier, RarityConfig> = {
  blue: {
    tier: 'blue',
    label: 'Mil-Spec',
    odds: 79.92,
    hex: '#4B69FF',
    glowRgba: 'rgba(75, 105, 255, 0.35)',
  },
  purple: {
    tier: 'purple',
    label: 'Restricted',
    odds: 15.98,
    hex: '#8847FF',
    glowRgba: 'rgba(136, 71, 255, 0.4)',
  },
  pink: {
    tier: 'pink',
    label: 'Classified',
    odds: 3.2,
    hex: '#D32CE6',
    glowRgba: 'rgba(211, 44, 230, 0.45)',
  },
  red: {
    tier: 'red',
    label: 'Covert',
    odds: 0.64,
    hex: '#EB4B4B',
    glowRgba: 'rgba(235, 75, 75, 0.5)',
  },
  gold: {
    tier: 'gold',
    label: 'Exceedingly Rare',
    odds: 0.26,
    hex: '#FFD700',
    glowRgba: 'rgba(255, 215, 0, 0.55)',
  },
};

export function pickWinningShort(pool: ShortItem[]): ShortItem {
  return pool[Math.floor(Math.random() * pool.length)];
}

export function buildRouletteReel(
  pool: ShortItem[],
  winner: ShortItem,
  totalCards = 62,
  winnerIndex = 48
): ShortItem[] {
  const reel: ShortItem[] = new Array(totalCards);
  const usedCounts = new Map<string, number>([[winner.videoId, 1]]);

  for (let i = 0; i < totalCards; i++) {
    if (i === winnerIndex) {
      reel[i] = winner;
      continue;
    }

    const prevId = i > 0 ? reel[i - 1].videoId : '';
    const candidates = pool.filter((item) => item.videoId !== prevId);
    const source = candidates.length > 0 ? candidates : pool;

    let minCount = Infinity;
    for (const item of source) {
      const c = usedCounts.get(item.videoId) ?? 0;
      if (c < minCount) minCount = c;
    }
    const leastUsed = source.filter((item) => (usedCounts.get(item.videoId) ?? 0) === minCount);
    const picked = leastUsed[Math.floor(Math.random() * leastUsed.length)];

    reel[i] = picked;
    usedCounts.set(picked.videoId, minCount + 1);
  }

  return reel;
}
