'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, FolderOpen } from 'lucide-react';
import { GroupWithCount, Note } from '@/types/note';
import { TKey } from '@/i18n/translations';
import NoteCard from './NoteCard';

interface NoteSectionProps {
  group: GroupWithCount;
  boxes: Note[];
  index: number;
  /**
   * 'all'    → collapsible header (open/close), group badge on every card
   * 'single' → boxes only, no group name repeated above them
   */
  mode: 'all' | 'single';
  expanded: boolean;
  onToggle: () => void;
  onGoToGroup?: (id: string) => void;
  onEdit: (note: Note) => void;
  onDelete: (id: string) => void;
  t: (key: TKey) => string;
}

export default function NoteSection({
  group,
  boxes,
  index,
  mode,
  expanded,
  onToggle,
  onGoToGroup,
  onEdit,
  onDelete,
  t,
}: NoteSectionProps) {
  const collapsible = mode === 'all';
  const showBoxes = !collapsible || expanded;

  return (
    <motion.section
      className="flex flex-col gap-4"
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -16 }}
      transition={{
        duration: 0.45,
        delay: Math.min(index * 0.08, 0.4),
        ease: [0.16, 1, 0.3, 1],
      }}
    >
      {/* Collapsible header — All view only */}
      {collapsible && (
        <button
          onClick={onToggle}
          aria-expanded={expanded}
          title={expanded ? t('hideBoxes') : t('showBoxes')}
          className="flex items-center gap-3 rounded-xl px-2 py-2 text-start transition-colors hover:bg-muted/50"
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-primary/20 bg-primary/10">
            <FolderOpen className="h-4 w-4 text-primary" />
          </div>
          <div className="min-w-0">
            <h2 className="truncate text-base font-semibold text-foreground">{group.name}</h2>
            <p className="text-xs text-muted-foreground">
              {boxes.length} {boxes.length === 1 ? t('box') : t('boxes')}
            </p>
          </div>
          <div className="h-px flex-1 bg-border" />
          <motion.span
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-border bg-card text-muted-foreground"
            animate={{ rotate: expanded ? 180 : 0 }}
            transition={{ duration: 0.25 }}
          >
            <ChevronDown className="h-4 w-4" />
          </motion.span>
        </button>
      )}

      {/* Cards grid — animated open/close in the All view, always visible in a group */}
      <AnimatePresence initial={false}>
        {showBoxes && (
          <motion.div
            key="boxes"
            className={collapsible ? 'overflow-hidden' : undefined}
            initial={collapsible ? { height: 0, opacity: 0 } : false}
            animate={{ height: 'auto', opacity: 1 }}
            exit={collapsible ? { height: 0, opacity: 0 } : undefined}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          >
            {boxes.length === 0 ? (
              <p className="rounded-xl border border-dashed border-border py-8 text-center text-sm text-muted-foreground">
                {t('noBoxesInGroup')}
              </p>
            ) : (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                <AnimatePresence mode="popLayout">
                  {boxes.map((note, noteIndex) => (
                    <NoteCard
                      key={note.id}
                      note={note}
                      index={noteIndex}
                      showGroupBadge={collapsible}
                      groupName={group.name}
                      onGoToGroup={onGoToGroup}
                      onEdit={onEdit}
                      onDelete={onDelete}
                      t={t}
                    />
                  ))}
                </AnimatePresence>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.section>
  );
}
