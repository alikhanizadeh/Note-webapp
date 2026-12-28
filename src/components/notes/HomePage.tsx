'use client';

import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Inbox, Plus, Settings, StickyNote } from 'lucide-react';
import { Note, NoteDraft } from '@/types/note';
import { useNotes } from '@/hooks/useNotes';
import { useSettings } from '@/hooks/useSettings';
import { useMounted } from '@/hooks/useMounted';
import SplashScreen from './SplashScreen';
import GroupTabs from './GroupTabs';
import NoteSection from './NoteSection';
import NoteModal from './NoteModal';
import SettingsModal from './SettingsModal';

const SPLASH_MS = 2000;
const EXPANDED_KEY = 'notes-app-expanded-groups';

function readExpandedGroups(): Set<string> {
  if (typeof window === 'undefined') return new Set<string>();
  try {
    const raw = localStorage.getItem(EXPANDED_KEY);
    return raw ? new Set<string>(JSON.parse(raw) as string[]) : new Set<string>();
  } catch {
    return new Set<string>();
  }
}

export default function HomePage() {
  const mounted = useMounted();
  const [showSplash, setShowSplash] = useState(true);
  const [activeTab, setActiveTab] = useState<string>('all');
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(readExpandedGroups);
  const [noteModalOpen, setNoteModalOpen] = useState(false);
  const [editingNote, setEditingNote] = useState<Note | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const {
    trashNotes,
    groupsWithCounts,
    boxesByGroup,
    addNote,
    updateNote,
    deleteNote,
    restoreNote,
    purgeNote,
    emptyTrash,
    addGroup,
    deleteGroup,
  } = useNotes();
  const { settings, update, t } = useSettings();

  useEffect(() => {
    const id = window.setTimeout(() => setShowSplash(false), SPLASH_MS);
    return () => window.clearTimeout(id);
  }, []);

  const ready = mounted && !showSplash;

  /** Open/close a group inside the All view — persisted in localStorage. */
  const toggleGroup = useCallback((id: string) => {
    setExpandedGroups((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      try {
        localStorage.setItem(EXPANDED_KEY, JSON.stringify([...next]));
      } catch {
        // storage unavailable — expansion still works for this session
      }
      return next;
    });
  }, []);

  const openAdd = useCallback(() => {
    setEditingNote(null);
    setNoteModalOpen(true);
  }, []);

  const openEdit = useCallback((note: Note) => {
    setEditingNote(note);
    setNoteModalOpen(true);
  }, []);

  const handleSave = useCallback(
    (draft: NoteDraft) => {
      if (editingNote) updateNote(editingNote.id, draft);
      else addNote(draft);
      setNoteModalOpen(false);
      setEditingNote(null);
      setActiveTab(draft.groupId);
    },
    [editingNote, updateNote, addNote]
  );

  const handleCreateGroup = useCallback(
    (name: string): string => addGroup(name).id,
    [addGroup]
  );

  const handleCloseNoteModal = useCallback(() => {
    setNoteModalOpen(false);
    setEditingNote(null);
  }, []);

  const visibleGroups =
    activeTab === 'all'
      ? groupsWithCounts
      : groupsWithCounts.filter((g) => g.id === activeTab);

  const hasAnyContent = groupsWithCounts.length > 0;

  return (
    <div className="relative min-h-screen bg-background text-foreground">
      {/* Splash screen */}
      <AnimatePresence>{showSplash && <SplashScreen key="splash" />}</AnimatePresence>

      {/* Main app */}
      <AnimatePresence>
        {ready && (
          <motion.div
            key="app"
            className="relative flex min-h-screen flex-col"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45, delay: 0.1 }}
          >
            {/* Background effects */}
            <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden>
              <div className="absolute -left-40 -top-40 h-[480px] w-[480px] rounded-full bg-primary/10 blur-[150px]" />
              <div className="absolute -bottom-40 -right-40 h-[480px] w-[480px] rounded-full bg-cyan-400/10 blur-[150px]" />
            </div>

            {/* Header + group tabs */}
            <header className="sticky top-0 z-40 border-b border-border bg-background/85 backdrop-blur-xl">
              <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
                <motion.div
                  className="flex items-center gap-3"
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.5, delay: 0.15 }}
                >
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-card">
                    <StickyNote className="h-4.5 w-4.5 text-primary" strokeWidth={1.5} />
                  </div>
                  <h1 className="text-xl font-bold tracking-tight text-foreground">
                    Notes<span className="text-primary">.</span>
                  </h1>
                </motion.div>

                <motion.button
                  className="flex items-center gap-2 rounded-xl border border-border bg-card px-4 py-2 text-sm font-medium text-foreground transition-colors hover:border-primary/40 hover:text-primary"
                  onClick={() => setSettingsOpen(true)}
                  aria-label={t('settings')}
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.5, delay: 0.25 }}
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.96 }}
                >
                  <Settings className="h-4 w-4" />
                  <span className="hidden sm:inline">{t('settings')}</span>
                </motion.button>
              </div>

              {hasAnyContent && (
                <motion.div
                  className="mx-auto max-w-5xl border-t border-border/60"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.35 }}
                >
                  <GroupTabs
                    groups={groupsWithCounts}
                    active={activeTab}
                    onChange={setActiveTab}
                    allLabel={t('all')}
                  />
                </motion.div>
              )}
            </header>

            {/* Content */}
            <main className="relative z-10 mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
              {!hasAnyContent ? (
                <motion.div
                  className="flex flex-col items-center justify-center gap-4 py-24"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                >
                  <div className="flex h-20 w-20 items-center justify-center rounded-2xl border border-border bg-card">
                    <Inbox className="h-10 w-10 text-muted-foreground/40" strokeWidth={1.5} />
                  </div>
                  <div className="text-center">
                    <h3 className="text-lg font-medium text-foreground/80">{t('noBoxes')}</h3>
                    <p className="mt-1 text-sm text-muted-foreground">{t('tagline')}</p>
                  </div>
                  <motion.button
                    className="mt-2 flex items-center gap-2 rounded-xl border border-primary/30 bg-primary/10 px-5 py-2.5 text-sm font-medium text-primary transition-colors hover:bg-primary/20"
                    onClick={openAdd}
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                  >
                    <Plus className="h-4 w-4" />
                    {t('createFirstBox')}
                  </motion.button>
                </motion.div>
              ) : visibleGroups.length === 0 ? (
                <p className="py-16 text-center text-sm text-muted-foreground">
                  {t('noBoxesInGroup')}
                </p>
              ) : (
                <div className="flex flex-col gap-6">
                  {activeTab === 'all' && (
                    <p className="text-center text-xs text-muted-foreground/80">{t('allHint')}</p>
                  )}
                  <AnimatePresence mode="popLayout">
                    {visibleGroups.map((group, index) => (
                      <NoteSection
                        key={group.id}
                        group={group}
                        boxes={boxesByGroup.get(group.id) ?? []}
                        index={index}
                        mode={activeTab === 'all' ? 'all' : 'single'}
                        expanded={expandedGroups.has(group.id)}
                        onToggle={() => toggleGroup(group.id)}
                        onGoToGroup={setActiveTab}
                        onEdit={openEdit}
                        onDelete={deleteNote}
                        t={t}
                      />
                    ))}
                  </AnimatePresence>
                </div>
              )}
            </main>

            {/* Footer */}
            <footer className="relative z-10 border-t border-border py-6 text-center">
              <p className="text-xs text-muted-foreground">{t('footer')}</p>
            </footer>

            {/* Floating add button — bottom right */}
            <motion.button
              className="fixed bottom-6 right-6 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-violet-600 to-primary text-primary-foreground shadow-xl shadow-primary/30"
              onClick={openAdd}
              aria-label={t('addBox')}
              title={t('addBox')}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              transition={{ delay: 0.4, type: 'spring', stiffness: 300, damping: 20 }}
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.92 }}
            >
              <Plus className="h-6 w-6" />
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Add / Edit box modal */}
      <NoteModal
        open={noteModalOpen}
        editing={editingNote}
        groups={groupsWithCounts}
        onClose={handleCloseNoteModal}
        onSave={handleSave}
        onCreateGroup={handleCreateGroup}
        t={t}
      />

      {/* Settings modal */}
      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        settings={settings}
        onSettingsChange={update}
        groups={groupsWithCounts}
        onAddGroup={handleCreateGroup}
        onDeleteGroup={deleteGroup}
        trashNotes={trashNotes}
        onRestore={restoreNote}
        onPurge={purgeNote}
        onEmptyTrash={emptyTrash}
        t={t}
      />
    </div>
  );
}
