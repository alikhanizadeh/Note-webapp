'use client';

import { motion } from 'framer-motion';
import { GroupWithCount } from '@/types/note';

interface GroupTabsProps {
  groups: GroupWithCount[];
  active: string;
  onChange: (id: string) => void;
  allLabel: string;
}

interface TabItem {
  id: string;
  name: string;
  count: number;
}

/** Telegram-style horizontal scrolling group tabs. */
export default function GroupTabs({ groups, active, onChange, allLabel }: GroupTabsProps) {
  const tabs: TabItem[] = [
    {
      id: 'all',
      name: allLabel,
      count: groups.reduce((sum, g) => sum + g.count, 0),
    },
    ...groups.map((g) => ({ id: g.id, name: g.name, count: g.count })),
  ];

  return (
    <nav aria-label="Groups" className="no-scrollbar flex gap-2 overflow-x-auto px-4 pb-3 pt-1 sm:px-6">
      {tabs.map((tab) => {
        const isActive = active === tab.id;
        return (
          <button
            key={tab.id}
            onClick={() => onChange(tab.id)}
            className={`relative shrink-0 rounded-full px-4 py-2 text-sm font-medium transition-colors ${
              isActive ? 'text-primary-foreground' : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            {isActive && (
              <motion.span
                layoutId="group-tab-pill"
                className="absolute inset-0 rounded-full bg-primary shadow-md shadow-primary/25"
                transition={{ type: 'spring', stiffness: 400, damping: 32 }}
              />
            )}
            <span className="relative z-10 flex items-center gap-2 whitespace-nowrap">
              {tab.name}
              {tab.count > 0 && (
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] leading-none ${
                    isActive ? 'bg-primary-foreground/25' : 'bg-muted'
                  }`}
                >
                  {tab.count}
                </span>
              )}
            </span>
          </button>
        );
      })}
    </nav>
  );
}
