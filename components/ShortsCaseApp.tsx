'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import CaseStage, { type CasePhase } from '@/components/CaseStage';
import DropHistoryView from '@/components/DropHistoryView';
import RevealModal from '@/components/RevealModal';
import TopBar, { type ActiveTab } from '@/components/TopBar';
import { caseAudio } from '@/lib/audio';
import { buildRouletteReel, pickWinningShort } from '@/lib/rarity';
import { loadDropHistory, saveDropHistory } from '@/lib/storage';
import { getShortsUrl, getThumbnailUrl } from '@/lib/youtube';
import type { ShortItem, UnboxedDrop } from '@/types/shorts';

interface ShortsCaseAppProps {
  initialPool: ShortItem[];
}

const WINNER_INDEX = 48;
const OPENING_DURATION_MS = 850;

export default function ShortsCaseApp({ initialPool }: ShortsCaseAppProps) {
  const [activeTab, setActiveTab] = useState<ActiveTab>('open');
  const [dropHistory, setDropHistory] = useState<UnboxedDrop[]>([]);
  const [phase, setPhase] = useState<CasePhase>('idle');
  const [reelItems, setReelItems] = useState<ShortItem[]>([]);
  const [pendingWinner, setPendingWinner] = useState<ShortItem | null>(null);
  const [revealedItem, setRevealedItem] = useState<ShortItem | null>(null);

  const openedSessionIdsRef = useRef<Set<string>>(new Set());
  const autoOpenAnchorRef = useRef<HTMLAnchorElement | null>(null);
  const openingTimerRef = useRef<number | null>(null);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (!active) return;
      setDropHistory(loadDropHistory());
      // Preload fixed thumbnails quietly so roulette spin starts with cached frames
      for (const item of initialPool) {
        const img = new window.Image();
        img.referrerPolicy = 'no-referrer';
        img.src = getThumbnailUrl(item.videoId);
      }
    });
    return () => {
      active = false;
      if (openingTimerRef.current !== null) {
        window.clearTimeout(openingTimerRef.current);
      }
    };
  }, [initialPool]);

  const startSpin = useCallback(() => {
    if (phase !== 'idle' || initialPool.length === 0) return;
    setRevealedItem(null);
    caseAudio.playUnlockClick();

    const openedSet = openedSessionIdsRef.current;
    const remainingPool = initialPool.filter((item) => !openedSet.has(item.videoId));
    const eligiblePool = remainingPool.length > 0 ? remainingPool : initialPool;

    const winner = pickWinningShort(eligiblePool);
    const reel = buildRouletteReel(initialPool, winner, 62, WINNER_INDEX);
    setPendingWinner(winner);
    setReelItems(reel);
    setPhase('opening');

    openingTimerRef.current = window.setTimeout(() => {
      setPhase('spinning');
      openingTimerRef.current = null;
    }, OPENING_DURATION_MS);
  }, [initialPool, phase]);

  const handleSpinComplete = useCallback(() => {
    setPhase('idle');
    if (!pendingWinner) return;

    caseAudio.playRarityReveal(pendingWinner.rarity);

    const openedSet = openedSessionIdsRef.current;
    openedSet.add(pendingWinner.videoId);
    if (openedSet.size >= initialPool.length) {
      openedSet.clear();
      openedSet.add(pendingWinner.videoId);
    }

    if (autoOpenAnchorRef.current) {
      autoOpenAnchorRef.current.href = getShortsUrl(pendingWinner.videoId);
      autoOpenAnchorRef.current.click();
    }

    setRevealedItem(pendingWinner);

    const newDrop: UnboxedDrop = {
      id: `${pendingWinner.videoId}-${Date.now()}`,
      item: pendingWinner,
      openedAt: Date.now(),
    };
    setDropHistory((prev) => {
      const next = [newDrop, ...prev].slice(0, 60);
      saveDropHistory(next);
      return next;
    });
  }, [initialPool.length, pendingWinner]);

  const handleClearHistory = () => {
    setDropHistory([]);
    saveDropHistory([]);
  };

  return (
    <div className="min-h-screen bg-[#15171A] text-[#F1F5F9]">
      <a
        ref={autoOpenAnchorRef}
        href="https://www.youtube.com/shorts"
        target="_blank"
        rel="noopener noreferrer"
        className="hidden"
        aria-hidden="true"
        tabIndex={-1}
      >
        Open Short
      </a>

      {activeTab === 'open' ? (
        <main>
          <CaseStage
            phase={phase}
            reelItems={reelItems}
            winnerIndex={WINNER_INDEX}
            onUnlockCase={startSpin}
            onSpinComplete={handleSpinComplete}
            topBar={<TopBar activeTab={activeTab} onSelectTab={setActiveTab} />}
          />
        </main>
      ) : (
        <div className="min-h-screen bg-[#15171A]">
          <TopBar activeTab={activeTab} onSelectTab={setActiveTab} />
          <main className="mx-auto max-w-7xl px-3.5 py-4 sm:px-6 sm:py-6">
            <DropHistoryView
              drops={dropHistory}
              onClearHistory={handleClearHistory}
              onGoToOpen={() => setActiveTab('open')}
            />
          </main>
        </div>
      )}

      <RevealModal item={revealedItem} onClose={() => setRevealedItem(null)} />
    </div>
  );
}
