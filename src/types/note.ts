export type Language = 'en' | 'fa';
export type Theme = 'dark' | 'light';
export type TextSize = 'small' | 'medium' | 'large';

export interface Settings {
  language: Language;
  theme: Theme;
  textSize: TextSize;
}

export interface WebsiteEntry {
  url: string;
  description: string;
}

export interface Group {
  id: string;
  name: string;
  createdAt: number;
}

export interface GroupWithCount extends Group {
  count: number;
}

export interface Note {
  id: string;
  groupId: string;
  name: string;
  /** General description of the box itself — works with or without websites. */
  description: string;
  websites: WebsiteEntry[];
  createdAt: number;
  deletedAt: number | null;
}

export interface NoteDraft {
  groupId: string;
  name: string;
  description: string;
  websites: WebsiteEntry[];
}
