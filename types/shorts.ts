export type RarityTier = 'blue' | 'purple' | 'pink' | 'red' | 'gold';

export interface ShortItem {
  videoId: string;
  title: string;
  rarity: RarityTier;
  tags: string[];
  channelTitle?: string;
}

export interface UnboxedDrop {
  id: string;
  item: ShortItem;
  openedAt: number;
}

export interface RarityConfig {
  tier: RarityTier;
  label: string;
  odds: number;
  hex: string;
  glowRgba: string;
}
