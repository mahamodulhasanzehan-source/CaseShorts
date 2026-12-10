export type RarityTier = 'blue' | 'purple' | 'pink' | 'red' | 'gold';

export interface ShortItem {
  videoId: string;
  title: string;
  rarity: RarityTier;
  tags: string[];
  channelTitle?: string;
  isCustom?: boolean;
}

export interface UnboxedDrop {
  id: string;
  item: ShortItem;
  openedAt: number;
}

export interface RarityConfig {
  tier: RarityTier;
  label: string;
  csName: string;
  odds: number;
  hex: string;
  glowRgba: string;
  borderClass: string;
  textClass: string;
  bgTintClass: string;
}
