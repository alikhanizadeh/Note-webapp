'use client';

import { ReactNode, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  FolderPlus,
  Languages,
  Moon,
  Plus,
  RotateCcw,
  Settings as SettingsIcon,
  Sun,
  SunMoon,
  Trash2,
  Type as TypeIcon,
  X,
} from 'lucide-react';
import { GroupWithCount, Note, Settings as AppSettings } from '@/types/note';
import { TKey } from '@/i18n/translations';

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
  settings: AppSettings;
  onSettingsChange: (patch: Partial<AppSettings>) => void;
  groups: GroupWithCount[];
  onAddGroup: (name: string) => string;
  onDeleteGroup: (id: string) => void;
  trashNotes: Note[];
  onRestore: (id: string) => void;
  onPurge: (id: string) => void;
  onEmptyTrash: () => void;
  t: (key: TKey) => string;
}

/** A binary switch with two labeled halves and a sliding thumb. */
function TwoOptionSwitch({
  id,
  options,
  value,
  onChange,
}: {
  id: string;
  options: { value: string; label: string; icon?: ReactNode }[];
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div
      className="grid grid-flow-col auto-cols-fr rounded-full border border-border bg-muted p-1"
      role="radiogroup"
      aria-label={id}
    >
      {options.map((option) => {
        const active = value === option.value;
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(option.value)}
            className="relative rounded-full px-4 py-2 text-sm font-medium"
          >
            {active && (
              <motion.span
                layoutId={`switch-thumb-${id}`}
                className="absolute inset-0 rounded-full bg-primary"
                transition={{ type: 'spring', stiffness: 400, damping: 32 }}
              />
            )}
            <span
              className={`relative z-10 flex items-center justify-center gap-1.5 ${
                active ? 'text-primary-foreground' : 'text-muted-foreground'
              }`}
            >
              {option.icon}
              {option.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}

function Section({
  icon,
  title,
  children,
}: {
  icon: ReactNode;
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary/10 text-primary">
          {icon}
        </span>
        <h3 className="text-sm font-semibold text-foreground">{title}</h3>
        <div className="h-px flex-1 bg-border" />
      </div>
      {children}
    </section>
  );
}

export default function SettingsModal({
  open,
  onClose,
  settings,
  onSettingsChange,
  groups,
  onAddGroup,
  onDeleteGroup,
  trashNotes,
  onRestore,
  onPurge,
  onEmptyTrash,
  t,
}: SettingsModalProps) {
  const [groupName, setGroupName] = useState('');

  const handleAddGroup = () => {
    const trimmed = groupName.trim();
    if (!trimmed) return;
    onAddGroup(trimmed);
    setGroupName('');
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
        >
          <motion.div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />

          <motion.div
            className="pretty-scroll relative z-10 max-h-[88vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-border bg-popover p-6 shadow-2xl sm:p-8"
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
          >
            {/* Header */}
            <div className="mb-6 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-primary/20 bg-primary/10">
                <SettingsIcon className="h-5 w-5 text-primary" />
              </div>
              <h2 className="text-lg font-semibold text-foreground">{t('settings')}</h2>
              <button
                onClick={onClose}
                aria-label={t('cancel')}
                className="ms-auto flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex flex-col gap-7">
              {/* 1. Groups */}
              <Section icon={<FolderPlus className="h-4 w-4" />} title={t('groupsTitle')}>
                <form
                  className="flex gap-2"
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleAddGroup();
                  }}
                >
                  <input
                    type="text"
                    value={groupName}
                    onChange={(e) => setGroupName(e.target.value)}
                    placeholder={t('groupNamePlaceholder')}
                    dir="auto"
                    className="flex-1 rounded-xl border border-border bg-muted/40 px-4 py-2.5 text-sm text-foreground placeholder-muted-foreground/60 outline-none transition-colors focus:border-primary/50"
                  />
                  <motion.button
                    type="submit"
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-primary/30 bg-primary/10 text-primary transition-colors hover:bg-primary/20 disabled:opacity-40"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    disabled={!groupName.trim()}
                    aria-label={t('addGroup')}
                  >
                    <Plus className="h-4 w-4" />
                  </motion.button>
                </form>

                {groups.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-border px-4 py-3 text-xs text-muted-foreground">
                    {t('noGroups')}
                  </p>
                ) : (
                  <div className="flex flex-col gap-2">
                    {groups.map((group) => (
                      <motion.div
                        key={group.id}
                        layout
                        initial={{ opacity: 0, y: -6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        className="flex items-center justify-between gap-3 rounded-xl border border-border bg-muted/40 px-4 py-2.5"
                      >
                        <div className="flex min-w-0 items-center gap-2">
                          <span className="truncate text-sm text-foreground">{group.name}</span>
                          <span className="shrink-0 rounded-full bg-muted px-2 py-0.5 text-[10px] text-muted-foreground">
                            {group.count}
                          </span>
                        </div>
                        <button
                          onClick={() => onDeleteGroup(group.id)}
                          disabled={group.count > 0}
                          title={
                            group.count > 0
                              ? t('groupInUseTitle')
                              : t('delete')
                          }
                          aria-label={t('delete')}
                          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-muted-foreground"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </motion.div>
                    ))}
                  </div>
                )}
              </Section>

              {/* 2. Trash */}
              <Section icon={<Trash2 className="h-4 w-4" />} title={t('trash')}>
                {trashNotes.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-border px-4 py-3 text-xs text-muted-foreground">
                    {t('trashEmpty')}
                  </p>
                ) : (
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-muted-foreground">
                        {trashNotes.length} {trashNotes.length === 1 ? t('box') : t('boxes')}
                      </span>
                      <button
                        onClick={onEmptyTrash}
                        className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-destructive transition-colors hover:bg-destructive/10"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        {t('emptyTrash')}
                      </button>
                    </div>
                    <AnimatePresence initial={false}>
                      {trashNotes.map((note) => (
                        <motion.div
                          key={note.id}
                          layout
                          initial={{ opacity: 0, y: -6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.95 }}
                          className="flex items-center justify-between gap-3 rounded-xl border border-border bg-muted/40 px-4 py-2.5"
                        >
                          <div className="min-w-0">
                            <p className="truncate text-sm text-foreground">{note.name}</p>
                            <p className="truncate text-[11px] text-muted-foreground">
                              {groups.find((g) => g.id === note.groupId)?.name ?? ''}
                            </p>
                          </div>
                          <div className="flex shrink-0 items-center gap-1">
                            <button
                              onClick={() => onRestore(note.id)}
                              aria-label={t('restore')}
                              title={t('restore')}
                              className="flex h-7 w-7 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-primary/10 hover:text-primary"
                            >
                              <RotateCcw className="h-3.5 w-3.5" />
                            </button>
                            <button
                              onClick={() => onPurge(note.id)}
                              aria-label={t('deleteForever')}
                              title={t('deleteForever')}
                              className="flex h-7 w-7 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  </div>
                )}
              </Section>

              {/* 3a. Language switch */}
              <Section icon={<Languages className="h-4 w-4" />} title={t('language')}>
                <TwoOptionSwitch
                  id="language"
                  value={settings.language}
                  onChange={(value) => onSettingsChange({ language: value as AppSettings['language'] })}
                  options={[
                    { value: 'en', label: t('english') },
                    { value: 'fa', label: t('persian') },
                  ]}
                />
              </Section>

              {/* 3b. Theme switch */}
              <Section icon={<SunMoon className="h-4 w-4" />} title={t('theme')}>
                <TwoOptionSwitch
                  id="theme"
                  value={settings.theme}
                  onChange={(value) => onSettingsChange({ theme: value as AppSettings['theme'] })}
                  options={[
                    { value: 'dark', label: t('dark'), icon: <Moon className="h-3.5 w-3.5" /> },
                    { value: 'light', label: t('light'), icon: <Sun className="h-3.5 w-3.5" /> },
                  ]}
                />
              </Section>

              {/* 3c. Text size boxes */}
              <Section icon={<TypeIcon className="h-4 w-4" />} title={t('textSize')}>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { value: 'small', label: t('small'), glyphClass: 'text-sm font-bold' },
                      { value: 'medium', label: t('medium'), glyphClass: 'text-lg font-bold' },
                      { value: 'large', label: t('large'), glyphClass: 'text-2xl font-bold' },
                    ] as const
                  ).map((size) => {
                    const active = settings.textSize === size.value;
                    return (
                      <motion.button
                        key={size.value}
                        type="button"
                        onClick={() => onSettingsChange({ textSize: size.value })}
                        whileTap={{ scale: 0.96 }}
                        aria-pressed={active}
                        className={`flex flex-col items-center gap-1 rounded-xl border px-3 py-3 transition-colors ${
                          active
                            ? 'border-primary bg-primary/10 text-primary'
                            : 'border-border bg-muted/40 text-muted-foreground hover:border-primary/40'
                        }`}
                      >
                        <span className={size.glyphClass}>A</span>
                        <span className="text-xs">{size.label}</span>
                      </motion.button>
                    );
                  })}
                </div>
              </Section>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
