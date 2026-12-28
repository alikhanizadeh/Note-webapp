'use client';

import { KeyboardEvent, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, Globe2, Plus, StickyNote, X } from 'lucide-react';
import { GroupWithCount, Note, NoteDraft, WebsiteEntry } from '@/types/note';
import { TKey } from '@/i18n/translations';

interface NoteModalProps {
  open: boolean;
  editing: Note | null;
  groups: GroupWithCount[];
  onClose: () => void;
  onSave: (draft: NoteDraft) => void;
  onCreateGroup: (name: string) => string;
  t: (key: TKey) => string;
}

const NEW_GROUP = '__new__';

export default function NoteModal({
  open,
  editing,
  groups,
  onClose,
  onSave,
  onCreateGroup,
  t,
}: NoteModalProps) {
  return (
    <AnimatePresence>
      {open && (
        <ModalForm
          key={editing?.id ?? 'new'}
          editing={editing}
          groups={groups}
          onClose={onClose}
          onSave={onSave}
          onCreateGroup={onCreateGroup}
          t={t}
        />
      )}
    </AnimatePresence>
  );
}

function ModalForm({
  editing,
  groups,
  onClose,
  onSave,
  onCreateGroup,
  t,
}: Omit<NoteModalProps, 'open'>) {
  const [name, setName] = useState(editing?.name ?? '');
  const [description, setDescription] = useState(editing?.description ?? '');
  const [groupId, setGroupId] = useState<string>(
    editing?.groupId ?? groups[0]?.id ?? NEW_GROUP
  );
  const [newGroupName, setNewGroupName] = useState('');
  const [sites, setSites] = useState<WebsiteEntry[]>(editing?.websites ?? []);
  const [siteInput, setSiteInput] = useState('');

  const isKnownGroup = groups.some((g) => g.id === groupId);
  const isNewGroup = groupId === NEW_GROUP || !isKnownGroup;
  // A box needs a name, plus at least one website OR a description —
  // so a description-only box (no websites) can be saved too.
  const canSave =
    name.trim() !== '' &&
    (sites.length > 0 || description.trim() !== '') &&
    (isNewGroup ? newGroupName.trim() !== '' : isKnownGroup);

  const addSite = () => {
    const url = siteInput.trim().replace(/\s+/g, '');
    if (!url) return;
    if (sites.some((s) => s.url.toLowerCase() === url.toLowerCase())) {
      setSiteInput('');
      return;
    }
    setSites((prev) => [...prev, { url, description: '' }]);
    setSiteInput('');
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addSite();
    }
  };

  const updateSiteDescription = (index: number, description: string) => {
    setSites((prev) => prev.map((s, i) => (i === index ? { ...s, description } : s)));
  };

  const removeSite = (index: number) => {
    setSites((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSave = () => {
    if (!canSave) return;
    const finalGroupId = isNewGroup ? onCreateGroup(newGroupName.trim()) : groupId;
    onSave({
      groupId: finalGroupId,
      name: name.trim(),
      description: description.trim(),
      websites: sites,
    });
  };

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
    >
      {/* Blurred backdrop */}
      <motion.div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      />

      {/* Panel */}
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
            <StickyNote className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-foreground">
              {editing ? t('editBox') : t('addBox')}
            </h2>
            <p className="text-xs text-muted-foreground">{t('tagline')}</p>
          </div>
        </div>

        <div className="flex flex-col gap-5">
          {/* Group selector */}
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-muted-foreground">{t('group')}</label>
            <div className="relative">
              <select
                value={isNewGroup ? NEW_GROUP : groupId}
                onChange={(e) => setGroupId(e.target.value)}
                className="w-full appearance-none rounded-xl border border-border bg-muted/40 px-4 py-3 text-sm text-foreground outline-none transition-colors focus:border-primary/50"
                aria-label={t('group')}
              >
                {groups.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.name}
                  </option>
                ))}
                <option value={NEW_GROUP}>{t('newGroupOption')}</option>
              </select>
              <ChevronDown className="pointer-events-none absolute end-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            </div>
            {isNewGroup && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                transition={{ duration: 0.25 }}
              >
                <input
                  type="text"
                  value={newGroupName}
                  onChange={(e) => setNewGroupName(e.target.value)}
                  placeholder={t('newGroupNamePlaceholder')}
                  dir="auto"
                  className="w-full rounded-xl border border-border bg-muted/40 px-4 py-3 text-sm text-foreground placeholder-muted-foreground/60 outline-none transition-colors focus:border-primary/50"
                />
              </motion.div>
            )}
          </div>

          {/* Box name */}
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-muted-foreground">{t('boxName')}</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t('boxNamePlaceholder')}
              dir="auto"
              className="w-full rounded-xl border border-border bg-muted/40 px-4 py-3 text-sm text-foreground placeholder-muted-foreground/60 outline-none transition-colors focus:border-primary/50"
            />
          </div>

          {/* General description — always available, even with no websites */}
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-muted-foreground">
              {t('boxDescription')}
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={t('descriptionPlaceholder')}
              dir="auto"
              rows={3}
              className="w-full resize-none rounded-xl border border-border bg-muted/40 px-4 py-3 text-sm text-foreground placeholder-muted-foreground/60 outline-none transition-colors focus:border-primary/50"
            />
          </div>

          {/* Websites with per-site descriptions */}
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-muted-foreground">{t('websites')}</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={siteInput}
                onChange={(e) => setSiteInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={t('websitePlaceholder')}
                dir="ltr"
                className="flex-1 rounded-xl border border-border bg-muted/40 px-4 py-3 text-sm text-foreground placeholder-muted-foreground/60 outline-none transition-colors focus:border-primary/50"
              />
              <motion.button
                type="button"
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-primary/30 bg-primary/10 text-primary transition-colors hover:bg-primary/20 disabled:opacity-40"
                onClick={addSite}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                disabled={!siteInput.trim()}
                aria-label={t('addBox')}
              >
                <Plus className="h-4 w-4" />
              </motion.button>
            </div>

            {/* Site rows */}
            <AnimatePresence initial={false}>
              {sites.map((site, index) => (
                <motion.div
                  key={site.url}
                  className="rounded-xl border border-border bg-muted/40 p-3"
                  initial={{ opacity: 0, scale: 0.96, y: -4 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.2 }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2">
                      <Globe2 className="h-3.5 w-3.5 shrink-0 text-primary" />
                      <span dir="ltr" className="truncate font-mono text-xs text-foreground">
                        {site.url}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeSite(index)}
                      className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                      aria-label={t('delete')}
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <input
                    type="text"
                    value={site.description}
                    onChange={(e) => updateSiteDescription(index, e.target.value)}
                    placeholder={t('siteDescriptionPlaceholder')}
                    dir="auto"
                    className="mt-2 w-full rounded-lg border border-border bg-background/60 px-3 py-2 text-xs text-foreground placeholder-muted-foreground/60 outline-none transition-colors focus:border-primary/50"
                  />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>

        {/* Actions */}
        <div className="mt-6 flex items-center justify-end gap-3">
          <motion.button
            type="button"
            className="rounded-xl border border-border bg-muted/40 px-5 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            onClick={onClose}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            {t('cancel')}
          </motion.button>
          <motion.button
            type="button"
            className="rounded-xl bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground shadow-lg shadow-primary/25 transition-colors hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
            onClick={handleSave}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            disabled={!canSave}
          >
            {editing ? t('save') : t('addBox')}
          </motion.button>
        </div>
      </motion.div>
    </motion.div>
  );
}
