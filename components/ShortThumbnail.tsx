'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Film } from 'lucide-react';
import goldEmblemImg from '@/src/assets/images/gold_rare_emblem_1796914078315.jpg';
import { RARITY_CONFIGS } from '@/lib/rarity';
import { getThumbnailUrl } from '@/lib/youtube';
import type { RarityTier } from '@/types/shorts';

interface ShortThumbnailProps {
  videoId: string;
  title: string;
  rarity: RarityTier;
  useGoldEmblem?: boolean;
  eager?: boolean;
  className?: string;
}

export default function ShortThumbnail({
  videoId,
  title,
  rarity,
  useGoldEmblem = false,
  eager = false,
  className = '',
}: ShortThumbnailProps) {
  const [failed, setFailed] = useState(false);
  const config = RARITY_CONFIGS[rarity];

  if (useGoldEmblem) {
    return (
      <div className={`relative overflow-hidden bg-[#11141A] ${className}`}>
        <Image
          src={goldEmblemImg}
          alt={title}
          fill
          className="object-cover"
          sizes="(max-width: 768px) 220px, 320px"
        />
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background: `radial-gradient(circle at center, transparent 45%, rgba(11,13,16,0.72) 100%)`,
          }}
        />
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-[#11141A] ${className}`}>
      {!failed ? (
        <Image
          src={getThumbnailUrl(videoId)}
          alt={title}
          fill
          referrerPolicy="no-referrer"
          priority={eager}
          sizes="(max-width: 768px) 220px, 320px"
          onError={() => setFailed(true)}
          className="object-cover transition-transform duration-300"
        />
      ) : (
        <div
          className="flex h-full w-full flex-col items-center justify-center gap-2 px-3 text-center"
          style={{
            background: `radial-gradient(circle at 50% 35%, ${config.glowRgba}, #11141A 75%)`,
          }}
        >
          <Film className="h-7 w-7 opacity-80" style={{ color: config.hex }} />
          <span className="line-clamp-2 text-[11px] font-medium text-zinc-300">{title}</span>
        </div>
      )}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
    </div>
  );
}
