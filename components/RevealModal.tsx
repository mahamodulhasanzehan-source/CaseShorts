'use client';

import { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import ShortThumbnail from '@/components/ShortThumbnail';
import { RARITY_CONFIGS } from '@/lib/rarity';
import { getShortsUrl } from '@/lib/youtube';
import type { ShortItem } from '@/types/shorts';

interface RevealModalProps {
  item: ShortItem | null;
  onClose: () => void;
}

export default function RevealModal({ item, onClose }: RevealModalProps) {
  const hasLeftTabRef = useRef(false);
  const closeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    hasLeftTabRef.current = false;
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    if (!item) return;

    const markLeft = () => {
      hasLeftTabRef.current = true;
    };

    const closeOnReturn = () => {
      if (!hasLeftTabRef.current || closeTimerRef.current !== null) return;
      closeTimerRef.current = window.setTimeout(() => {
        onClose();
      }, 200);
    };

    const handleVisibility = () => {
      if (document.visibilityState === 'hidden') {
        markLeft();
      } else if (document.visibilityState === 'visible') {
        closeOnReturn();
      }
    };

    window.addEventListener('blur', markLeft);
    window.addEventListener('focus', closeOnReturn);
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      window.removeEventListener('blur', markLeft);
      window.removeEventListener('focus', closeOnReturn);
      document.removeEventListener('visibilitychange', handleVisibility);
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
        closeTimerRef.current = null;
      }
    };
  }, [item, onClose]);

  return (
    <AnimatePresence>
      {item && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs"
        >
          <motion.a
            href={getShortsUrl(item.videoId)}
            target="_blank"
            rel="noopener noreferrer"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.92 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            aria-label={item.title}
            className="block aspect-[9/16] w-[min(76vw,300px)] max-h-[78dvh] overflow-hidden rounded-sm bg-[#0B0D10]"
            style={{
              border: `2px solid ${RARITY_CONFIGS[item.rarity].hex}`,
              boxShadow: `0 20px 60px rgba(0,0,0,0.85), 0 0 48px ${RARITY_CONFIGS[item.rarity].glowRgba}`,
            }}
          >
            <ShortThumbnail
              videoId={item.videoId}
              title={item.title}
              rarity={item.rarity}
              eager
              className="h-full w-full"
            />
          </motion.a>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
