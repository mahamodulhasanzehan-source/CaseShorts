'use client';

import { useEffect, useRef } from 'react';
import Image from 'next/image';
import { motion } from 'motion/react';
import { LockOpen } from 'lucide-react';
import courtyardCrateImg from '@/src/assets/images/cs2_courtyard_crate_1796919609805.jpg';
import courtyardBgImg from '@/src/assets/images/cs2_courtyard_bg_1796919610153.jpg';
import ShortThumbnail from '@/components/ShortThumbnail';
import { caseAudio } from '@/lib/audio';
import { RARITY_CONFIGS } from '@/lib/rarity';
import type { ShortItem } from '@/types/shorts';

export type CasePhase = 'idle' | 'opening' | 'spinning';

interface CaseStageProps {
  phase: CasePhase;
  reelItems: ShortItem[];
  winnerIndex: number;
  onUnlockCase: () => void;
  onSpinComplete: () => void;
  topBar: React.ReactNode;
}

const CARD_WIDTH = 172;
const CARD_GAP = 8;
const CARD_STEP = CARD_WIDTH + CARD_GAP;
const SPIN_DURATION_MS = 3500;

export default function CaseStage({
  phase,
  reelItems,
  winnerIndex,
  onUnlockCase,
  onSpinComplete,
  topBar,
}: CaseStageProps) {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const onSpinCompleteRef = useRef(onSpinComplete);

  useEffect(() => {
    onSpinCompleteRef.current = onSpinComplete;
  }, [onSpinComplete]);

  useEffect(() => {
    if (phase !== 'spinning' || reelItems.length === 0) {
      return;
    }

    const viewportWidth = viewportRef.current?.clientWidth ?? 960;
    const centerX = viewportWidth / 2;
    const jitter = (Math.random() - 0.5) * (CARD_WIDTH * 0.68);
    const targetTranslate = -(winnerIndex * CARD_STEP + CARD_WIDTH / 2 - centerX + jitter);
    const startTime = performance.now();

    let lastTickIndex = -1;

    const animate = (now: number) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / SPIN_DURATION_MS);
      const eased = 1 - Math.pow(1 - t, 4.4);
      const currentX = targetTranslate * eased;

      if (trackRef.current) {
        trackRef.current.style.transform = `translate3d(${currentX}px, 0, 0)`;
      }

      const centerOffsetOnTrack = centerX - currentX;
      const currentCardIdx = Math.floor(centerOffsetOnTrack / CARD_STEP);
      if (currentCardIdx > lastTickIndex) {
        lastTickIndex = currentCardIdx;
        caseAudio.playRouletteTick(t);
      }

      if (t < 1) {
        rafRef.current = requestAnimationFrame(animate);
      } else {
        rafRef.current = null;
        onSpinCompleteRef.current();
      }
    };

    if (trackRef.current) {
      trackRef.current.style.transform = 'translate3d(0px, 0, 0)';
    }
    rafRef.current = requestAnimationFrame(animate);

    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [phase, reelItems, winnerIndex]);

  return (
    <section className="relative flex min-h-screen w-full flex-col justify-between overflow-hidden">
      <div className="pointer-events-none absolute inset-0">
        {phase === 'idle' && (
          <Image
            src={courtyardCrateImg}
            alt="CS2 Courtyard Crate Environment"
            fill
            priority
            className="object-cover object-center"
            sizes="100vw"
          />
        )}

        {phase === 'opening' && (
          <motion.div
            initial={{ scale: 1, filter: 'brightness(1)' }}
            animate={{ scale: [1, 1.04, 1.09], filter: ['brightness(1)', 'brightness(1.18)', 'brightness(0.85)'] }}
            transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
            className="relative h-full w-full"
          >
            <Image
              src={courtyardCrateImg}
              alt="CS2 Crate Opening"
              fill
              priority
              className="object-cover object-center"
              sizes="100vw"
            />
            <motion.div
              initial={{ opacity: 0, scaleY: 0.2 }}
              animate={{ opacity: [0, 0.95, 0], scaleY: [0.2, 1.35, 1.8] }}
              transition={{ duration: 0.85, ease: 'easeOut' }}
              className="absolute inset-x-0 top-[30%] mx-auto h-44 w-72 rounded-full blur-2xl"
              style={{
                background:
                  'radial-gradient(ellipse at center, rgba(250,204,21,0.78) 0%, rgba(234,179,8,0.28) 50%, transparent 78%)',
              }}
            />
            <motion.div
              initial={{ opacity: 0, scaleX: 0.3 }}
              animate={{ opacity: [0, 1, 0], scaleX: [0.3, 1.2, 1.5] }}
              transition={{ duration: 0.65, delay: 0.12, ease: 'easeOut' }}
              className="absolute inset-x-0 top-[46%] mx-auto h-1.5 w-64 rounded-full bg-[#FEF08A] blur-[2px]"
            />
          </motion.div>
        )}

        {phase === 'spinning' && (
          <motion.div
            initial={{ opacity: 0.6 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.25 }}
            className="relative h-full w-full"
          >
            <Image
              src={courtyardBgImg}
              alt="CS2 Courtyard Background"
              fill
              priority
              className="scale-105 object-cover object-center blur-[3px] brightness-75"
              sizes="100vw"
            />
          </motion.div>
        )}

        <div className="absolute inset-0 bg-gradient-to-b from-black/65 via-transparent to-black/45" />
      </div>

      {topBar}

      <div className="relative z-10 flex flex-1 flex-col items-center justify-between px-4 pt-4 pb-10">
        <div className="text-center">
          <h1 className="text-3xl font-normal tracking-wide text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.75)] sm:text-4xl">
            Unlock Container
          </h1>
          <p className="mt-1 text-sm text-zinc-200 drop-shadow-[0_1px_4px_rgba(0,0,0,0.85)]">
            {phase === 'opening' ? (
              <span className="font-semibold text-[#FACC15]">Opening Container...</span>
            ) : (
              <>
                Unlock <span className="font-semibold text-white">Shorts Case</span>
              </>
            )}
          </p>
        </div>

        {phase === 'idle' && (
          <div className="mt-auto flex flex-col items-center">
            <button
              type="button"
              onClick={onUnlockCase}
              className="inline-flex items-center justify-center gap-2 rounded-xs bg-[#22C55E] px-10 py-3 text-sm font-semibold tracking-wide text-[#041208] shadow-[0_8px_28px_rgba(0,0,0,0.55)] transition-all hover:bg-[#16A34A] active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22C55E]"
            >
              <LockOpen className="h-4 w-4" />
              <span>Unlock Container</span>
            </button>
          </div>
        )}

        {phase === 'opening' && <div className="mt-auto h-11" />}

        {phase === 'spinning' && (
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="my-auto w-full max-w-5xl py-10"
          >
            <div
              ref={viewportRef}
              className="relative h-[204px] w-full overflow-hidden rounded-xs border-y border-white/25 bg-[#12151B]/90 shadow-[0_18px_48px_rgba(0,0,0,0.8),inset_0_10px_28px_rgba(0,0,0,0.9)] backdrop-blur-sm"
            >
              <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-24 bg-gradient-to-r from-[#12151B] via-[#12151B]/75 to-transparent" />
              <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-24 bg-gradient-to-l from-[#12151B] via-[#12151B]/75 to-transparent" />

              <div className="pointer-events-none absolute inset-y-0 left-1/2 z-20 w-[2px] -translate-x-1/2 bg-[#FACC15] shadow-[0_0_14px_rgba(250,204,21,0.9)]">
                <div className="absolute top-0 left-1/2 h-2 w-2 -translate-x-1/2 rotate-45 bg-[#FACC15]" />
                <div className="absolute bottom-0 left-1/2 h-2 w-2 -translate-x-1/2 rotate-45 bg-[#FACC15]" />
              </div>

              <div
                ref={trackRef}
                className="flex h-full items-center will-change-transform"
                style={{ gap: `${CARD_GAP}px` }}
              >
                {reelItems.map((item, idx) => {
                  const rarityCfg = RARITY_CONFIGS[item.rarity];
                  const isGoldMystery = item.rarity === 'gold';
                  return (
                    <div
                      key={`${item.videoId}-${idx}`}
                      style={{ width: `${CARD_WIDTH}px`, minWidth: `${CARD_WIDTH}px` }}
                      className="relative flex h-[162px] flex-col overflow-hidden rounded-xs border border-white/15 bg-[#2A2E35]"
                    >
                      <ShortThumbnail
                        videoId={item.videoId}
                        title={isGoldMystery ? '★ Rare Special Item ★' : item.title}
                        rarity={item.rarity}
                        useGoldEmblem={isGoldMystery}
                        eager
                        className="h-[112px] w-full shrink-0"
                      />
                      <div
                        className="relative flex flex-1 flex-col justify-center px-2.5 py-1.5"
                        style={{
                          background: `linear-gradient(to top, ${rarityCfg.glowRgba} 0%, #24272D 95%)`,
                        }}
                      >
                        <p className="line-clamp-1 text-[11px] font-medium text-white">
                          {isGoldMystery ? '★ Rare Special Item ★' : item.title}
                        </p>
                        <p className="text-[10px] font-semibold" style={{ color: rarityCfg.hex }}>
                          {rarityCfg.label}
                        </p>
                      </div>
                      <div
                        className="h-[4px] w-full shrink-0"
                        style={{ backgroundColor: rarityCfg.hex }}
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </section>
  );
}
