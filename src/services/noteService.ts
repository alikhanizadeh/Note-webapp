import { Group, Note, Settings, WebsiteEntry } from '@/types/note';

const NOTES_KEY = 'notes-app-notes-v2';
const GROUPS_KEY = 'notes-app-groups-v2';
const SETTINGS_KEY = 'notes-app-settings';
const LEGACY_NOTES_KEY = 'notes-app-data';

export const DEFAULT_SETTINGS: Settings = {
  language: 'en',
  theme: 'dark',
  textSize: 'medium',
};

export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 9);
}

function isClient(): boolean {
  return typeof window !== 'undefined';
}

function readJson<T>(key: string, fallback: T): T {
  if (!isClient()) return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown): void {
  if (!isClient()) return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // storage full or unavailable — ignore
  }
}

interface LegacyNote {
  id?: string;
  title: string;
  websites?: string[];
  description?: string;
  createdAt?: number;
}

/** One-time migration from the old flat notes format to groups + boxes. */
function migrateLegacy(): { notes: Note[]; groups: Group[] } | null {
  if (!isClient()) return null;
  const raw = localStorage.getItem(LEGACY_NOTES_KEY);
  if (!raw) return null;
  try {
    const legacy = JSON.parse(raw) as LegacyNote[];
    if (!Array.isArray(legacy)) return null;

    const groups: Group[] = [];
    const notes: Note[] = legacy.map((item) => {
      const title = (item.title || '').trim() || 'General';
      let group = groups.find((g) => g.name === title);
      if (!group) {
        group = { id: generateId(), name: title, createdAt: Date.now() };
        groups.push(group);
      }
      const websites: WebsiteEntry[] = (item.websites || []).map((url) => ({ url, description: '' }));
      return {
        id: item.id || generateId(),
        groupId: group.id,
        name: websites[0]?.url || 'My Box',
        description: item.description ?? '',
        websites,
        createdAt: item.createdAt || Date.now(),
        deletedAt: null,
      };
    });

    writeJson(NOTES_KEY, notes);
    writeJson(GROUPS_KEY, groups);
    localStorage.removeItem(LEGACY_NOTES_KEY);
    return { notes, groups };
  } catch {
    return null;
  }
}

export function loadNotes(): Note[] {
  const migrated = migrateLegacy();
  if (migrated) return migrated.notes;
  // Normalize older records that may miss the note-level description field.
  return readJson<Note[]>(NOTES_KEY, []).map((n) => ({ ...n, description: n.description ?? '' }));
}

export function saveNotes(notes: Note[]): void {
  writeJson(NOTES_KEY, notes);
}

export function loadGroups(): Group[] {
  const migrated = migrateLegacy();
  if (migrated) return migrated.groups;
  return readJson<Group[]>(GROUPS_KEY, []);
}

export function saveGroups(groups: Group[]): void {
  writeJson(GROUPS_KEY, groups);
}

export function loadSettings(): Settings {
  const stored = readJson<Partial<Settings>>(SETTINGS_KEY, {});
  return { ...DEFAULT_SETTINGS, ...stored };
}

export function saveSettings(settings: Settings): void {
  writeJson(SETTINGS_KEY, settings);
}

/** Adds a group if it does not exist yet (case-insensitive). Returns the group. */
export function addGroupToStorage(groups: Group[], name: string): { groups: Group[]; group: Group } {
  const existing = groups.find((g) => g.name.toLowerCase() === name.toLowerCase());
  if (existing) return { groups, group: existing };
  const group: Group = { id: generateId(), name, createdAt: Date.now() };
  const next = [...groups, group];
  saveGroups(next);
  return { groups: next, group };
}
