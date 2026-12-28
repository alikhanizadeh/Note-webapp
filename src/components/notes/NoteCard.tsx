'use client';

import { motion } from 'framer-motion';
import { FolderOpen, Globe, Pencil, StickyNote, Trash2 } from 'lucide-react';
import { Note } from '@/types/note';
import { TKey } from '@/i18n/translations';

interface NoteCardProps {
  note: Note;
  index: number;
  /** Shows a small chip with the group this box belongs to (used in the All view). */
  showGroupBadge?: boolean;
  groupName?: string;
  onGoToGroup?: (id: string) => void;
  onEdit: (note: Note) => void;
  onDelete: (id: string) => void;
  t: (key: TKey) => string;
}

export default function NoteCard({
  note,
  index,
  showGroupBadge = false,
  groupName,
  onGoToGroup,
  onEdit,
  onDelete,
  t,
}: NoteCardProps) {
  const hasGeneralDescription = note.description.trim() !== '';

  return (
    <motion.div
      className="group relative flex flex-col gap-3 rounded-xl border border-border bg-card p-4 shadow-sm transition-colors hover:border-primary/40"
      initial={{ opacity: 0, y: 16, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.92, y: -8 }}
      transition={{
        duration: 0.35,
        delay: Math.min(index * 0.05, 0.3),
        ease: [0.16, 1, 0.3, 1],
      }}
      whileHover={{ y: -3 }}
    >
      {/* Subtle top gradient line on hover */}
      <div className="absolute inset-x-4 top-0 h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />

      {/* Box name + actions */}
      <div className="flex items-start justify-between gap-2">
        <h3 className="text-sm font-semibold leading-6 text-foreground">{note.name}</h3>
        <div className="flex shrink-0 items-center gap-1 transition-opacity md:opacity-0 md:group-hover:opacity-100">
          <button
            onClick={() => onEdit(note)}
            aria-label={t('edit')}
            title={t('edit')}
            className="flex h-7 w-7 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-primary/10 hover:text-primary"
          >
            <Pencil className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={() => onDelete(note.id)}
            aria-label={t('delete')}
            title={t('delete')}
            className="flex h-7 w-7 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Group badge — only in the All view, so each box shows where it belongs.
          Clicking it jumps straight to that group. */}
      {showGroupBadge && groupName && (
        <button
          onClick={() => onGoToGroup?.(note.groupId)}
          title={t('jumpToGroup')}
          className="flex w-fit items-center gap-1.5 rounded-full border border-primary/20 bg-primary/10 px-2.5 py-1 text-[11px] font-medium text-primary transition-colors hover:bg-primary/20"
        >
          <FolderOpen className="h-3 w-3 shrink-0" />
          <span dir="auto" className="max-w-[160px] truncate">
            {groupName}
          </span>
        </button>
      )}

      {/* General box description — shown even when the box has no websites */}
      {hasGeneralDescription && (
        <div className="rounded-lg border border-primary/15 bg-primary/[0.06] px-3 py-2">
          <div className="flex items-start gap-2">
            <StickyNote className="mt-0.5 h-3 w-3 shrink-0 text-primary/70" />
            <p dir="auto" className="text-xs leading-5 text-foreground/85">
              {note.description}
            </p>
          </div>
        </div>
      )}

      {/* Website entries — each description is visually attached to its site */}
      {note.websites.length > 0 && (
        <div className="flex flex-col gap-2">
          {note.websites.map((site) => (
            <div key={site.url} className="rounded-lg bg-muted/60 px-3 py-2">
              <div className="flex items-center gap-2">
                <Globe className="h-3 w-3 shrink-0 text-primary/70" />
                <span dir="ltr" className="font-mono text-xs text-foreground/90">
                  {site.url}
                </span>
              </div>
              {site.description.trim() !== '' && (
                <p className="mt-1.5 border-s-2 border-primary/40 ps-2 text-xs leading-5 text-muted-foreground">
                  {site.description}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </motion.div>
  );
}
