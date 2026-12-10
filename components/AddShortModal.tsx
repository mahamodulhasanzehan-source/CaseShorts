'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, Trash2, X } from 'lucide-react';
import { RARITY_CONFIGS, RARITY_ORDER } from '@/lib/rarity';
import { parseYouTubeId } from '@/lib/youtube';
import type { RarityTier, ShortItem } from '@/types/shorts';

interface AddShortModalProps {
  open: boolean;
  customShorts: ShortItem[];
  onClose: () => void;
  onAddShort: (item: ShortItem) => void;
  onRemoveShort: (videoId: string) => void;
}

export default function AddShortModal({
  open,
  customShorts,
  onClose,
  onAddShort,
  onRemoveShort,
}: AddShortModalProps) {
  const [urlInput, setUrlInput] = useState('');
  const [titleInput, setTitleInput] = useState('');
  const [rarity, setRarity] = useState<RarityTier>('pink');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const videoId = parseYouTubeId(urlInput);

    if (!videoId) {
      setErrorMsg('Enter a valid YouTube Shorts URL or 11-character video ID.');
      return;
    }

    const cleanTitle = titleInput.trim() || `Custom Short (${videoId})`;
    onAddShort({
      videoId,
      title: cleanTitle,
      rarity,
      tags: ['#shorts', '#custom', '#memes'],
      channelTitle: 'User Pool',
      isCustom: true,
    });

    setUrlInput('');
    setTitleInput('');
    setErrorMsg('');
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 6 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-md border border-white/15 bg-[#12151B] p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h2 className="font-display text-2xl font-bold tracking-wide text-white">
                Add Short URL to Pool
              </h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className="rounded-sm p-1.5 text-zinc-400 transition-colors hover:bg-white/10 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <div>
                <label htmlFor="short-url" className="block text-xs font-medium text-zinc-300">
                  YouTube Shorts URL or Video ID
                </label>
                <input
                  id="short-url"
                  type="text"
                  value={urlInput}
                  onChange={(e) => {
                    setUrlInput(e.target.value);
                    if (errorMsg) setErrorMsg('');
                  }}
                  placeholder="https://www.youtube.com/shorts/..."
                  className="mt-1.5 w-full rounded-sm border border-white/15 bg-[#0B0D10] px-3 py-2 text-sm text-white placeholder:text-zinc-600 focus:border-[#3B82F6] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="short-title" className="block text-xs font-medium text-zinc-300">
                  Clip Title (Optional)
                </label>
                <input
                  id="short-title"
                  type="text"
                  value={titleInput}
                  onChange={(e) => setTitleInput(e.target.value)}
                  placeholder="e.g. Unhinged top comment at 3AM"
                  className="mt-1.5 w-full rounded-sm border border-white/15 bg-[#0B0D10] px-3 py-2 text-sm text-white placeholder:text-zinc-600 focus:border-[#3B82F6] focus:outline-none"
                />
              </div>

              <div>
                <span className="block text-xs font-medium text-zinc-300">Rarity Tier</span>
                <div className="mt-1.5 grid grid-cols-5 gap-1.5">
                  {RARITY_ORDER.map((tier) => {
                    const cfg = RARITY_CONFIGS[tier];
                    const selected = rarity === tier;
                    return (
                      <button
                        key={tier}
                        type="button"
                        onClick={() => setRarity(tier)}
                        className={`rounded-sm border px-2 py-2 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                          selected
                            ? 'bg-[#1F2430] text-white'
                            : 'border-white/10 bg-[#0B0D10] text-zinc-400 hover:text-zinc-200'
                        }`}
                        style={selected ? { borderColor: cfg.hex, color: cfg.hex } : undefined}
                      >
                        {cfg.label.split(' ')[0]}
                      </button>
                    );
                  })}
                </div>
              </div>

              {errorMsg && <p className="text-xs font-medium text-[#EF4444]">{errorMsg}</p>}

              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-md border border-white/10 bg-[#1A1E26] px-4 py-2 text-xs font-medium text-zinc-300 hover:text-white cursor-pointer"
                >
                  Done
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-md bg-[#22C55E] px-4 py-2 text-xs font-semibold text-[#05140A] transition-colors hover:bg-[#16A34A] cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                  <span>Add to Case</span>
                </button>
              </div>
            </form>

            {customShorts.length > 0 && (
              <div className="mt-6 border-t border-white/10 pt-4">
                <h3 className="text-xs font-semibold text-zinc-300">
                  Your Custom Pool ({customShorts.length})
                </h3>
                <ul className="mt-2.5 max-h-44 space-y-2 overflow-y-auto pr-1">
                  {customShorts.map((item) => {
                    const cfg = RARITY_CONFIGS[item.rarity];
                    return (
                      <li
                        key={item.videoId}
                        className="flex items-center justify-between gap-3 rounded-sm border border-white/10 bg-[#0B0D10] px-3 py-2"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-xs font-medium text-white">{item.title}</p>
                          <p className="text-[11px]" style={{ color: cfg.hex }}>
                            {cfg.label} · {item.videoId}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onRemoveShort(item.videoId)}
                          aria-label={`Remove ${item.title}`}
                          className="shrink-0 rounded-sm p-1 text-zinc-500 transition-colors hover:text-[#EF4444] cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
