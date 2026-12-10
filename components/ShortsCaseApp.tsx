'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import CaseStage, { type CasePhase } from '@/components/CaseStage';
import DropHistoryView from '@/components/DropHistoryView';
import RevealModal from '@/components/RevealModal';
import TopBar, { type ActiveTab } from '@/components/TopBar';
import { caseAudio } from '@/lib/audio';
import { buildRouletteReel, pickWinningShort } from '@/lib/rarity';
import { loadDropHistory, saveDropHistory } from '@/lib/storage';
import { getShortsUrl } from '@/lib/youtube';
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
  const [openedSessionIds, setOpenedSessionIds] = useState<string[]>([]);

  const autoOpenAnchorRef = useRef<HTMLAnchorElement | null>(null);
  const openingTimerRef = useRef<number | null>(null);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (!active) return;
      setDropHistory(loadDropHistory());
      caseAudio.setMuted(false);
    });
    return () => {
      active = false;
      if (openingTimerRef.current !== null) {
        window.clearTimeout(openingTimerRef.current);
      }
    };
  }, []);

  const activePool = useMemo(() => {
    const seen = new Set<string>();
    const deduped: ShortItem[] = [];
    for (const item of initialPool) {
      if (!item.videoId || seen.has(item.videoId)) continue;
      seen.add(item.videoId);
      deduped.push(item);
    }
    return deduped;
  }, [initialPool]);

  const startSpin = useCallback(() => {
    if (phase !== 'idle' || activePool.length === 0) return;
    setRevealedItem(null);
    caseAudio.playUnlockClick();

    const openedSet = new Set(openedSessionIds);
    const remainingPool = activePool.filter((item) => !openedSet.has(item.videoId));
    const eligiblePool = remainingPool.length > 0 ? remainingPool : activePool;

    const winner = pickWinningShort(eligiblePool);
    const reel = buildRouletteReel(activePool, winner, 62, WINNER_INDEX);
    setPendingWinner(winner);
    setReelItems(reel);
    setPhase('opening');

    openingTimerRef.current = window.setTimeout(() => {
      setPhase('spinning');
      openingTimerRef.current = null;
    }, OPENING_DURATION_MS);
  }, [activePool, openedSessionIds, phase]);

  const handleSpinComplete = useCallback(() => {
    setPhase('idle');
    if (!pendingWinner) return;

    caseAudio.playRarityReveal(pendingWinner.rarity);

    setOpenedSessionIds((prev) => {
      const next = prev.includes(pendingWinner.videoId)
        ? prev
        : [...prev, pendingWinner.videoId];
      // Once every Short has been opened in this visit, clear older entries so infinite unlocking continues
      return next.length >= activePool.length ? [pendingWinner.videoId] : next;
    });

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
  }, [activePool.length, pendingWinner]);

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
          <main className="mx-auto max-w-7xl px-6 py-6">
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
