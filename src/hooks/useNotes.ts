'use client';

import { useCallback, useMemo, useState } from 'react';
import { Group, GroupWithCount, Note, NoteDraft } from '@/types/note';
import {
  addGroupToStorage,
  generateId,
  loadGroups,
  loadNotes,
  saveGroups,
  saveNotes,
} from '@/services/noteService';

const emptyNotes: Note[] = [];
const emptyGroups: Group[] = [];

export function useNotes() {
  const [notes, setNotes] = useState<Note[]>(() => {
    if (typeof window === 'undefined') return emptyNotes;
    return loadNotes();
  });
  const [groups, setGroups] = useState<Group[]>(() => {
    if (typeof window === 'undefined') return emptyGroups;
    return loadGroups();
  });

  const activeNotes = useMemo(() => notes.filter((n) => n.deletedAt === null), [notes]);

  const trashNotes = useMemo(
    () =>
      notes
        .filter((n) => n.deletedAt !== null)
        .sort((a, b) => (b.deletedAt ?? 0) - (a.deletedAt ?? 0)),
    [notes]
  );

  const groupsWithCounts = useMemo<GroupWithCount[]>(
    () =>
      groups.map((g) => ({
        ...g,
        count: activeNotes.filter((n) => n.groupId === g.id).length,
      })),
    [groups, activeNotes]
  );

  const boxesByGroup = useMemo(() => {
    const map = new Map<string, Note[]>();
    for (const g of groups) map.set(g.id, []);
    for (const n of activeNotes) {
      const list = map.get(n.groupId);
      if (list) list.push(n);
      else map.set(n.groupId, [n]);
    }
    return map;
  }, [groups, activeNotes]);

  const addNote = useCallback(
    (draft: NoteDraft): Note => {
      const note: Note = {
        id: generateId(),
        groupId: draft.groupId,
        name: draft.name,
        description: draft.description,
        websites: draft.websites,
        createdAt: Date.now(),
        deletedAt: null,
      };
      const next = [...notes, note];
      saveNotes(next);
      setNotes(next);
      return note;
    },
    [notes]
  );

  const updateNote = useCallback(
    (id: string, draft: NoteDraft) => {
      const next = notes.map((n) => (n.id === id ? { ...n, ...draft } : n));
      saveNotes(next);
      setNotes(next);
    },
    [notes]
  );

  /** Soft delete — moves the box to the trash. */
  const deleteNote = useCallback(
    (id: string) => {
      const next = notes.map((n) => (n.id === id ? { ...n, deletedAt: Date.now() } : n));
      saveNotes(next);
      setNotes(next);
    },
    [notes]
  );

  const restoreNote = useCallback(
    (id: string) => {
      const next = notes.map((n) => (n.id === id ? { ...n, deletedAt: null } : n));
      saveNotes(next);
      setNotes(next);
    },
    [notes]
  );

  /** Permanently removes a box from the trash. */
  const purgeNote = useCallback(
    (id: string) => {
      const next = notes.filter((n) => n.id !== id);
      saveNotes(next);
      setNotes(next);
    },
    [notes]
  );

  const emptyTrash = useCallback(() => {
    const next = notes.filter((n) => n.deletedAt === null);
    saveNotes(next);
    setNotes(next);
  }, [notes]);

  const addGroup = useCallback(
    (name: string): Group => {
      const result = addGroupToStorage(groups, name);
      setGroups(result.groups);
      return result.group;
    },
    [groups]
  );

  /** Deletes a group only when it has no active boxes. */
  const deleteGroup = useCallback(
    (id: string) => {
      const hasBoxes = notes.some((n) => n.groupId === id && n.deletedAt === null);
      if (hasBoxes) return;
      const next = groups.filter((g) => g.id !== id);
      saveGroups(next);
      setGroups(next);
    },
    [notes, groups]
  );

  return {
    notes: activeNotes,
    trashNotes,
    groups,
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
  };
}
