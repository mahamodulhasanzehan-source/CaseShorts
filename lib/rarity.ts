import type { RarityConfig, RarityTier, ShortItem } from '@/types/shorts';

export const RARITY_ORDER: RarityTier[] = ['blue', 'purple', 'pink', 'red', 'gold'];

export const RARITY_CONFIGS: Record<RarityTier, RarityConfig> = {
  blue: {
    tier: 'blue',
    label: 'Mil-Spec',
    csName: 'Mil-Spec Grade',
    odds: 79.92,
    hex: '#4B69FF',
    glowRgba: 'rgba(75, 105, 255, 0.35)',
    borderClass: 'border-[#4B69FF]',
    textClass: 'text-[#4B69FF]',
    bgTintClass: 'bg-[#4B69FF]/15',
  },
  purple: {
    tier: 'purple',
    label: 'Restricted',
    csName: 'Restricted',
    odds: 15.98,
    hex: '#8847FF',
    glowRgba: 'rgba(136, 71, 255, 0.4)',
    borderClass: 'border-[#8847FF]',
    textClass: 'text-[#8847FF]',
    bgTintClass: 'bg-[#8847FF]/15',
  },
  pink: {
    tier: 'pink',
    label: 'Classified',
    csName: 'Classified',
    odds: 3.2,
    hex: '#D32CE6',
    glowRgba: 'rgba(211, 44, 230, 0.45)',
    borderClass: 'border-[#D32CE6]',
    textClass: 'text-[#D32CE6]',
    bgTintClass: 'bg-[#D32CE6]/15',
  },
  red: {
    tier: 'red',
    label: 'Covert',
    csName: 'Covert',
    odds: 0.64,
    hex: '#EB4B4B',
    glowRgba: 'rgba(235, 75, 75, 0.5)',
    borderClass: 'border-[#EB4B4B]',
    textClass: 'text-[#EB4B4B]',
    bgTintClass: 'bg-[#EB4B4B]/15',
  },
  gold: {
    tier: 'gold',
    label: 'Exceedingly Rare',
    csName: '★ Exceedingly Rare Special',
    odds: 0.26,
    hex: '#FFD700',
    glowRgba: 'rgba(255, 215, 0, 0.55)',
    borderClass: 'border-[#FFD700]',
    textClass: 'text-[#FFD700]',
    bgTintClass: 'bg-[#FFD700]/15',
  },
};

export function rollRarity(): RarityTier {
  const roll = Math.random() * 100;
  let cumulative = 0;

  for (const tier of RARITY_ORDER) {
    cumulative += RARITY_CONFIGS[tier].odds;
    if (roll <= cumulative) {
      return tier;
    }
  }
  return 'blue';
}

export function pickWinningShort(pool: ShortItem[], targetTier?: RarityTier): ShortItem {
  const tier = targetTier ?? rollRarity();
  const candidates = pool.filter((item) => item.rarity === tier);

  if (candidates.length > 0) {
    return candidates[Math.floor(Math.random() * candidates.length)];
  }

  return pool[Math.floor(Math.random() * pool.length)];
}

export function buildRouletteReel(
  pool: ShortItem[],
  winner: ShortItem,
  totalCards = 64,
  winnerIndex = 50
): ShortItem[] {
  const reel: ShortItem[] = [];
  const usedCounts = new Map<string, number>();

  for (let i = 0; i < totalCards; i++) {
    if (i === winnerIndex) {
      reel.push(winner);
      usedCounts.set(winner.videoId, (usedCounts.get(winner.videoId) ?? 0) + 1);
      continue;
    }

    const isNearWinner = Math.abs(i - winnerIndex) <= 2;
    let chosenTier = rollRarity();

    if (isNearWinner && Math.random() < 0.35) {
      const teaseTiers: RarityTier[] = ['pink', 'red', 'gold'];
      chosenTier = teaseTiers[Math.floor(Math.random() * teaseTiers.length)];
    }

    const prevId = i > 0 ? reel[i - 1].videoId : '';
    const tierItems = pool.filter((item) => item.rarity === chosenTier && item.videoId !== prevId);
    const candidates = tierItems.length > 0 ? tierItems : pool.filter((item) => item.videoId !== prevId);
    const source = candidates.length > 0 ? candidates : pool;

    source.sort((a, b) => (usedCounts.get(a.videoId) ?? 0) - (usedCounts.get(b.videoId) ?? 0));
    const minCount = usedCounts.get(source[0].videoId) ?? 0;
    const leastUsed = source.filter((item) => (usedCounts.get(item.videoId) ?? 0) === minCount);
    const picked = leastUsed[Math.floor(Math.random() * leastUsed.length)];

    reel.push(picked);
    usedCounts.set(picked.videoId, (usedCounts.get(picked.videoId) ?? 0) + 1);
  }

  return reel;
}
