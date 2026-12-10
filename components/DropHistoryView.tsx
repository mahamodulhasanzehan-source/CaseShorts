'use client';

import { useMemo } from 'react';
import { ExternalLink, Trash2 } from 'lucide-react';
import ShortThumbnail from '@/components/ShortThumbnail';
import { RARITY_CONFIGS, RARITY_ORDER } from '@/lib/rarity';
import { getShortsUrl } from '@/lib/youtube';
import type { RarityTier, UnboxedDrop } from '@/types/shorts';

interface DropHistoryViewProps {
  drops: UnboxedDrop[];
  onClearHistory: () => void;
  onGoToOpen: () => void;
}

export default function DropHistoryView({
  drops,
  onClearHistory,
  onGoToOpen,
}: DropHistoryViewProps) {
  const tierCounts = useMemo(() => {
    const counts: Record<RarityTier, number> = {
      blue: 0,
      purple: 0,
      pink: 0,
      red: 0,
      gold: 0,
    };
    for (const drop of drops) {
      counts[drop.item.rarity] += 1;
    }
    return counts;
  }, [drops]);

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
        <div>
          <h2 className="font-display text-3xl font-bold tracking-wide text-white">
            Unboxed Drop History
          </h2>
          <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-zinc-400">
            <span className="font-mono-num">{drops.length} Total Unboxed</span>
            {RARITY_ORDER.map((tier) => {
              const cfg = RARITY_CONFIGS[tier];
              return (
                <span key={tier} className="inline-flex items-center gap-1.5">
                  <span aria-hidden="true" className="text-zinc-700">
                    ·
                  </span>
                  <span style={{ color: cfg.hex }}>{cfg.label}:</span>
                  <span className="font-mono-num text-zinc-200">{tierCounts[tier]}</span>
                </span>
              );
            })}
          </div>
        </div>

        {drops.length > 0 && (
          <button
            type="button"
            onClick={onClearHistory}
            className="inline-flex items-center gap-2 rounded-md border border-[#EF4444]/40 bg-[#EF4444]/10 px-3.5 py-2 text-xs font-medium text-red-300 transition-colors hover:bg-[#EF4444]/20 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Clear History</span>
          </button>
        )}
      </div>

      {drops.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-md border border-white/10 bg-[#12151B] px-6 py-16 text-center">
          <p className="text-sm text-zinc-400">
            No Shorts unboxed yet. Unlock a case to start building your drop log.
          </p>
          <button
            type="button"
            onClick={onGoToOpen}
            className="mt-4 rounded-md bg-[#22C55E] px-5 py-2.5 text-xs font-semibold text-[#05140A] transition-colors hover:bg-[#16A34A] cursor-pointer"
          >
            Go to Unbox Case
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {drops.map((drop) => {
            const cfg = RARITY_CONFIGS[drop.item.rarity];
            return (
              <a
                key={drop.id}
                href={getShortsUrl(drop.item.videoId)}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex flex-col overflow-hidden rounded-sm border border-white/10 bg-[#12151B] transition-colors hover:border-white/25 hover:bg-[#161A22]"
              >
                <div className="flex items-center gap-2.5 p-2.5 sm:gap-3 sm:p-3">
                  <ShortThumbnail
                    videoId={drop.item.videoId}
                    title={drop.item.title}
                    rarity={drop.item.rarity}
                    className="h-14 w-20 shrink-0 rounded-xs sm:h-16 sm:w-24"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-2 text-xs font-medium text-white">
                      {drop.item.title}
                    </p>
                    <div className="mt-1.5 flex items-center gap-2 text-[11px]">
                      <span className="font-semibold" style={{ color: cfg.hex }}>
                        {cfg.label}
                      </span>
                      <span aria-hidden="true" className="text-zinc-600">
                        ·
                      </span>
                      <span className="font-mono-num text-zinc-500">
                        {new Date(drop.openedAt).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>
                  </div>
                  <ExternalLink className="h-4 w-4 shrink-0 text-zinc-500 transition-colors group-hover:text-white" />
                </div>
                <div className="h-[3px] w-full" style={{ backgroundColor: cfg.hex }} />
              </a>
            );
          })}
        </div>
      )}
    </section>
  );
}
