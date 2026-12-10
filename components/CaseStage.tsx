'use client';

import { memo, useEffect, useRef } from 'react';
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

const CARD_GAP = 8;
const SPIN_DURATION_MS = 3500;

const ReelCard = memo(function ReelCard({ item }: { item: ShortItem }) {
  const rarityCfg = RARITY_CONFIGS[item.rarity];
  const isGoldMystery = item.rarity === 'gold';

  return (
    <div className="relative flex h-[138px] w-[120px] min-w-[120px] flex-col overflow-hidden rounded-xs border border-white/15 bg-[#2A2E35] sm:h-[162px] sm:w-[172px] sm:min-w-[172px]">
      <ShortThumbnail
        videoId={item.videoId}
        title={isGoldMystery ? '★ Rare Special Item ★' : item.title}
        rarity={item.rarity}
        useGoldEmblem={isGoldMystery}
        eager
        className="h-[90px] w-full shrink-0 sm:h-[112px]"
      />
      <div
        className="relative flex flex-1 flex-col justify-center px-2 py-1 sm:px-2.5 sm:py-1.5"
        style={{
          background: `linear-gradient(to top, ${rarityCfg.glowRgba} 0%, #24272D 95%)`,
        }}
      >
        <p className="line-clamp-1 text-[10px] font-medium text-white sm:text-[11px]">
          {isGoldMystery ? '★ Rare Special Item ★' : item.title}
        </p>
        <p className="text-[9px] font-semibold sm:text-[10px]" style={{ color: rarityCfg.hex }}>
          {rarityCfg.label}
        </p>
      </div>
      <div className="h-[4px] w-full shrink-0" style={{ backgroundColor: rarityCfg.hex }} />
    </div>
  );
});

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
    if (phase !== 'spinning' || reelItems.length === 0) return;

    const viewportWidth = viewportRef.current?.clientWidth ?? 960;
    const firstCard = trackRef.current?.firstElementChild as HTMLElement | null;
    const cardWidth = firstCard?.offsetWidth || (viewportWidth < 640 ? 120 : 172);
    const cardStep = cardWidth + CARD_GAP;
    const centerX = viewportWidth / 2;
    const jitter = (Math.random() - 0.5) * (cardWidth * 0.68);
    const targetTranslate = -(winnerIndex * cardStep + cardWidth / 2 - centerX + jitter);
    const startTime = performance.now();

    let lastTickIndex = -1;

    const animate = (now: number) => {
      const t = Math.min(1, (now - startTime) / SPIN_DURATION_MS);
      const eased = 1 - Math.pow(1 - t, 4.4);
      const currentX = targetTranslate * eased;

      if (trackRef.current) {
        trackRef.current.style.transform = `translate3d(${currentX}px, 0, 0)`;
      }

      const currentCardIdx = Math.floor((centerX - currentX) / cardStep);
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
    <section className="relative flex min-h-[100dvh] w-full flex-col justify-between overflow-hidden">
      <div className="pointer-events-none absolute inset-0">
        <Image
          src={courtyardBgImg}
          alt="CS2 Courtyard Background"
          fill
          priority
          className="scale-105 object-cover object-center blur-[3px] brightness-75"
          sizes="100vw"
        />

        {phase !== 'spinning' && (
          <motion.div
            initial={false}
            animate={
              phase === 'opening'
                ? { scale: [1, 1.04, 1.09], filter: ['brightness(1)', 'brightness(1.18)', 'brightness(0.85)'] }
                : { scale: 1, filter: 'brightness(1)' }
            }
            transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
            className="relative h-full w-full"
          >
            <Image
              src={courtyardCrateImg}
              alt="CS2 Courtyard Crate Environment"
              fill
              priority
              className="object-cover object-[50%_46%]"
              sizes="100vw"
            />
            {phase === 'opening' && (
              <>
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
              </>
            )}
          </motion.div>
        )}

        <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-transparent to-black/55" />
      </div>

      {topBar}

      <div className="relative z-10 flex flex-1 flex-col items-center justify-between px-3 pt-4 pb-[max(2rem,env(safe-area-inset-bottom))] sm:px-6 sm:pb-10">
        <div className="text-center">
          <h1 className="text-2xl font-normal tracking-wide text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.75)] sm:text-4xl">
            Unlock Container
          </h1>
          <p className="mt-1 text-xs text-zinc-200 drop-shadow-[0_1px_4px_rgba(0,0,0,0.85)] sm:text-sm">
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
          <div className="mt-auto flex w-full flex-col items-center px-2">
            <button
              type="button"
              onClick={onUnlockCase}
              className="group relative w-full max-w-[340px] rounded-sm bg-[#1A1405]/90 p-[3px] shadow-[0_16px_44px_rgba(0,0,0,0.8),0_0_34px_rgba(234,179,8,0.36)] transition-all duration-150 hover:-translate-y-0.5 hover:shadow-[0_20px_52px_rgba(0,0,0,0.85),0_0_48px_rgba(250,204,21,0.55)] active:translate-y-0 active:scale-[0.985] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FEF08A] sm:w-auto sm:min-w-[340px]"
            >
              <span className="flex w-full items-center justify-center gap-3 rounded-[2px] border border-[#FEF08A]/85 bg-gradient-to-b from-[#FEF08A] via-[#FACC15] to-[#D97706] px-8 py-4 font-display text-2xl font-extrabold tracking-widest text-[#181102] uppercase shadow-[inset_0_1px_0_rgba(255,255,255,0.65)] transition-colors group-hover:from-[#FEF9C3] group-hover:via-[#FDE047] group-hover:to-[#EAB308] whitespace-nowrap sm:px-14 sm:py-5 sm:text-3xl">
                <LockOpen className="h-6 w-6 stroke-[2.5] sm:h-7 sm:w-7" />
                <span>Unlock Container</span>
              </span>
            </button>
          </div>
        )}

        {phase === 'opening' && <div className="mt-auto h-14" />}

        {phase === 'spinning' && (
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="my-auto w-full max-w-5xl py-6 sm:py-10"
          >
            <div
              ref={viewportRef}
              className="relative h-[182px] w-full overflow-hidden rounded-xs border-y border-white/25 bg-[#12151B]/90 shadow-[0_18px_48px_rgba(0,0,0,0.8),inset_0_10px_28px_rgba(0,0,0,0.9)] backdrop-blur-sm sm:h-[204px]"
            >
              <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-10 bg-gradient-to-r from-[#12151B] via-[#12151B]/75 to-transparent sm:w-24" />
              <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 bg-gradient-to-l from-[#12151B] via-[#12151B]/75 to-transparent sm:w-24" />

              <div className="pointer-events-none absolute inset-y-0 left-1/2 z-20 w-[2px] -translate-x-1/2 bg-[#FACC15] shadow-[0_0_14px_rgba(250,204,21,0.9)]">
                <div className="absolute top-0 left-1/2 h-2 w-2 -translate-x-1/2 rotate-45 bg-[#FACC15]" />
                <div className="absolute bottom-0 left-1/2 h-2 w-2 -translate-x-1/2 rotate-45 bg-[#FACC15]" />
              </div>

              <div
                ref={trackRef}
                className="flex h-full items-center will-change-transform"
                style={{ gap: `${CARD_GAP}px` }}
              >
                {reelItems.map((item, idx) => (
                  <ReelCard key={`${item.videoId}-${idx}`} item={item} />
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </section>
  );
}
