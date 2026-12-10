'use client';

import { useMemo, useState } from 'react';
import ShortThumbnail from '@/components/ShortThumbnail';
import { RARITY_CONFIGS, RARITY_ORDER } from '@/lib/rarity';
import { getShortsUrl } from '@/lib/youtube';
import type { RarityTier, ShortItem } from '@/types/shorts';

interface CasePreviewGridProps {
  items: ShortItem[];
  compact?: boolean;
  onViewAll?: () => void;
}

export default function CasePreviewGrid({
  items,
  compact = false,
  onViewAll,
}: CasePreviewGridProps) {
  const [filterTier, setFilterTier] = useState<RarityTier | 'all'>('all');

  const displayItems = useMemo(() => {
    const rank: Record<RarityTier, number> = {
      blue: 0,
      purple: 1,
      pink: 2,
      red: 3,
      gold: 4,
    };
    const filtered =
      filterTier === 'all' ? items : items.filter((item) => item.rarity === filterTier);
    const ordered = [...filtered].sort((a, b) => rank[a.rarity] - rank[b.rarity]);

    if (!compact) return ordered;

    // Match CS2's 10 + 8 container showcase grid (17 normal-to-covert + 1 Gold tile)
    const nonGold = ordered.filter((item) => item.rarity !== 'gold').slice(0, 17);
    const goldTile = ordered.find((item) => item.rarity === 'gold');
    return goldTile ? [...nonGold, goldTile] : nonGold;
  }, [items, filterTier, compact]);

  return (
    <section
      className={
        compact
          ? 'border-t border-white/25 bg-gradient-to-b from-[#67696B]/90 via-[#545658]/95 to-[#434547] px-6 py-4 backdrop-blur-md'
          : 'px-6 py-6'
      }
    >
      <div className="mx-auto max-w-7xl">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-4">
          <p className="text-xs font-normal text-white/95">
            Contains one of the following:
          </p>

          {compact && onViewAll ? (
            <button
              type="button"
              onClick={onViewAll}
              className="text-xs font-medium tracking-wider text-white/90 uppercase transition-colors hover:text-white cursor-pointer"
            >
              Inspect Items ({items.length})
            </button>
          ) : (
            <div className="flex flex-wrap items-center gap-1 rounded-xs border border-white/15 bg-[#1B1E22] p-1">
              <button
                type="button"
                onClick={() => setFilterTier('all')}
                className={`rounded-xs px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  filterTier === 'all'
                    ? 'bg-[#2E333B] text-white'
                    : 'text-zinc-300 hover:text-white'
                }`}
              >
                All
              </button>
              {RARITY_ORDER.map((tier) => {
                const cfg = RARITY_CONFIGS[tier];
                const isActive = filterTier === tier;
                return (
                  <button
                    key={tier}
                    type="button"
                    onClick={() => setFilterTier(tier)}
                    className={`rounded-xs px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isActive ? 'bg-[#2E333B] text-white' : 'text-zinc-300 hover:text-white'
                    }`}
                  >
                    <span style={isActive ? { color: cfg.hex } : undefined}>{cfg.label}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-x-3 gap-y-4 sm:grid-cols-5 lg:grid-cols-10">
          {displayItems.map((item) => {
            const cfg = RARITY_CONFIGS[item.rarity];
            const isGold = item.rarity === 'gold';

            return (
              <a
                key={item.videoId}
                href={getShortsUrl(item.videoId)}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex flex-col focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6]"
              >
                <div
                  className={`relative h-[78px] w-full overflow-hidden rounded-[1px] shadow-md transition-transform duration-150 group-hover:-translate-y-0.5 ${
                    isGold
                      ? 'bg-gradient-to-b from-[#7C6A1D] to-[#3B300A]'
                      : 'bg-gradient-to-b from-[#9EA2A8] via-[#81858C] to-[#656970]'
                  }`}
                >
                  <ShortThumbnail
                    videoId={item.videoId}
                    title={isGold ? '★ Rare Special Item ★' : item.title}
                    rarity={item.rarity}
                    useGoldEmblem={isGold}
                    className="h-full w-full"
                  />
                  <div
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-8"
                    style={{
                      background: `linear-gradient(to top, ${cfg.glowRgba} 0%, transparent 100%)`,
                    }}
                  />
                  <div
                    className="absolute inset-x-0 bottom-0 h-[3px]"
                    style={{ backgroundColor: cfg.hex }}
                  />
                </div>

                <div className="mt-1.5">
                  <p className="truncate text-[11px] font-semibold text-white">
                    {isGold ? '★ Rare Special Item ★' : item.channelTitle || 'Shorts'}
                  </p>
                  <p className="truncate text-[11px] text-white/75">
                    {isGold ? 'Exceedingly Rare' : item.title}
                  </p>
                </div>
              </a>
            );
          })}
        </div>
      </div>
    </section>
  );
}
