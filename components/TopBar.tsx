'use client';

export type ActiveTab = 'open' | 'history';

interface TopBarProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
}

export default function TopBar({ activeTab, onSelectTab }: TopBarProps) {
  const navItems: { id: ActiveTab; label: string }[] = [
    { id: 'open', label: 'Unbox' },
    { id: 'history', label: 'History' },
  ];

  return (
    <header className="relative z-20 bg-gradient-to-b from-black/75 via-black/40 to-transparent">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:gap-8 sm:px-6">
        <button
          type="button"
          onClick={() => onSelectTab('open')}
          className="font-display text-base font-bold tracking-wider text-white/90 hover:text-white whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FACC15] rounded-sm sm:text-lg"
        >
          SHORTS CASE
        </button>

        <nav className="flex items-center gap-5 sm:gap-7">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`relative py-1 text-xs font-medium tracking-wide transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FACC15] rounded-sm ${
                  isActive ? 'text-white' : 'text-zinc-300/80 hover:text-white'
                }`}
              >
                {item.label}
                {isActive && (
                  <span className="absolute inset-x-0 -bottom-1 h-[2px] bg-[#FACC15]" />
                )}
              </button>
            );
          })}
        </nav>

        <div className="hidden sm:block sm:w-[72px] shrink-0" />
      </div>
    </header>
  );
}
