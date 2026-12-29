import { SAMPLE_STORIES } from '../data/sampleStories';
import {
  type AuthorProfile,
  type BookmarkItem,
  DEFAULT_AUTHOR_PROFILE,
  DEFAULT_READER_PREFERENCES,
  type ReaderPreferences,
  type ReadingProgress,
  type Story,
} from '../types/story';

const DB_NAME = 'muc-dem-offline-db';
const DB_VERSION = 1;
const STORE_STORIES = 'stories';

const KEYS = {
  preferences: 'mucdem_reader_preferences',
  progress: 'mucdem_reading_progress',
  bookmarks: 'mucdem_bookmarks',
  author: 'mucdem_author_profile',
  appDark: 'mucdem_app_dark_mode',
  fallbackStories: 'mucdem_stories_fallback',
  seeded: 'mucdem_seeded_v1',
};

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_STORIES)) {
        db.createObjectStore(STORE_STORIES, { keyPath: 'id' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('Failed to open IndexedDB'));
  });
}

function readFallbackStories(): Story[] {
  try {
    const raw = localStorage.getItem(KEYS.fallbackStories);
    if (!raw) return SAMPLE_STORIES;
    const parsed = JSON.parse(raw) as Story[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : SAMPLE_STORIES;
  } catch {
    return SAMPLE_STORIES;
  }
}

function writeFallbackStories(stories: Story[]) {
  try {
    localStorage.setItem(KEYS.fallbackStories, JSON.stringify(stories));
  } catch {
    // Ignore storage quota errors in fallback mode
  }
}

export async function loadStories(): Promise<Story[]> {
  try {
    const db = await openDb();
    const tx = db.transaction(STORE_STORIES, 'readonly');
    const store = tx.objectStore(STORE_STORIES);
    const items = await new Promise<Story[]>((resolve, reject) => {
      const req = store.getAll();
      req.onsuccess = () => resolve((req.result as Story[]) ?? []);
      req.onerror = () => reject(req.error);
    });

    const alreadySeeded = localStorage.getItem(KEYS.seeded) === '1';
    if (items.length === 0 && !alreadySeeded) {
      await saveStoriesBulk(SAMPLE_STORIES);
      localStorage.setItem(KEYS.seeded, '1');
      return SAMPLE_STORIES;
    }

    const hydrated = items.map((item) => {
      if (item.tags && item.tags.length > 0) return item;
      const sample = SAMPLE_STORIES.find((s) => s.id === item.id);
      return sample?.tags ? { ...item, tags: sample.tags } : { ...item, tags: [item.genre] };
    });

    return hydrated.sort((a, b) => b.updatedAt - a.updatedAt);
  } catch {
    return readFallbackStories();
  }
}

export async function saveStoriesBulk(stories: Story[]): Promise<void> {
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_STORIES, 'readwrite');
      const store = tx.objectStore(STORE_STORIES);
      for (const story of stories) {
        store.put(story);
      }
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    writeFallbackStories(stories);
  }
}

export async function saveStory(story: Story): Promise<void> {
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_STORIES, 'readwrite');
      tx.objectStore(STORE_STORIES).put(story);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    const existing = readFallbackStories().filter((s) => s.id !== story.id);
    writeFallbackStories([story, ...existing]);
  }
}

export async function deleteStoryById(storyId: string): Promise<void> {
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_STORIES, 'readwrite');
      tx.objectStore(STORE_STORIES).delete(storyId);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    const next = readFallbackStories().filter((s) => s.id !== storyId);
    writeFallbackStories(next);
  }
}

export async function restoreSampleStories(): Promise<Story[]> {
  await saveStoriesBulk(SAMPLE_STORIES);
  localStorage.setItem(KEYS.seeded, '1');
  return loadStories();
}

export function loadPreferences(): ReaderPreferences {
  try {
    const raw = localStorage.getItem(KEYS.preferences);
    if (!raw) return DEFAULT_READER_PREFERENCES;
    return { ...DEFAULT_READER_PREFERENCES, ...(JSON.parse(raw) as Partial<ReaderPreferences>) };
  } catch {
    return DEFAULT_READER_PREFERENCES;
  }
}

export function savePreferences(prefs: ReaderPreferences): void {
  try {
    localStorage.setItem(KEYS.preferences, JSON.stringify(prefs));
  } catch {
    // ignore
  }
}

export function loadProgressMap(): Record<string, ReadingProgress> {
  try {
    const raw = localStorage.getItem(KEYS.progress);
    if (!raw) return {};
    return JSON.parse(raw) as Record<string, ReadingProgress>;
  } catch {
    return {};
  }
}

export function saveProgress(progress: ReadingProgress): void {
  try {
    const map = loadProgressMap();
    map[progress.storyId] = progress;
    localStorage.setItem(KEYS.progress, JSON.stringify(map));
  } catch {
    // ignore
  }
}

export function loadBookmarks(): BookmarkItem[] {
  try {
    const raw = localStorage.getItem(KEYS.bookmarks);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as BookmarkItem[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveBookmarks(items: BookmarkItem[]): void {
  try {
    localStorage.setItem(KEYS.bookmarks, JSON.stringify(items));
  } catch {
    // ignore
  }
}

export function loadAuthorProfile(): AuthorProfile {
  try {
    const raw = localStorage.getItem(KEYS.author);
    if (!raw) return DEFAULT_AUTHOR_PROFILE;
    return { ...DEFAULT_AUTHOR_PROFILE, ...(JSON.parse(raw) as Partial<AuthorProfile>) };
  } catch {
    return DEFAULT_AUTHOR_PROFILE;
  }
}

export function saveAuthorProfile(profile: AuthorProfile): void {
  try {
    localStorage.setItem(KEYS.author, JSON.stringify(profile));
  } catch {
    // ignore
  }
}

export function loadAppDarkMode(): boolean {
  try {
    const raw = localStorage.getItem(KEYS.appDark);
    if (raw === '1') return true;
    if (raw === '0') return false;
    return false;
  } catch {
    return false;
  }
}

export function saveAppDarkMode(enabled: boolean): void {
  try {
    localStorage.setItem(KEYS.appDark, enabled ? '1' : '0');
  } catch {
    // ignore
  }
}

export function exportStoryAsTxt(story: Story): void {
  const lines: string[] = [
    story.title,
    `Tác giả: ${story.author}`,
    `Thể loại: ${story.genre}`,
    '',
    story.synopsis,
    '',
    '='.repeat(40),
    '',
  ];
  story.chapters.forEach((chapter) => {
    lines.push(chapter.title);
    lines.push('');
    lines.push(chapter.content.trim());
    lines.push('');
    lines.push('-'.repeat(24));
    lines.push('');
  });

  const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const safeName = story.title.toLowerCase().replace(/[^a-z0-9\u00c0-\u1ef9]+/gi, '-').replace(/^-|-$/g, '') || 'truyen';
  a.href = url;
  a.download = `${safeName}.txt`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function parseUploadedTextIntoChapters(rawText: string, fallbackTitle: string) {
  const normalized = rawText.replace(/\r\n/g, '\n').trim();
  if (!normalized) {
    return [{ id: `ch-${Date.now()}-1`, title: fallbackTitle || 'Chương 1', content: '' }];
  }

  // Split by common Vietnamese/Markdown chapter markers
  const headingRegex = /^(?=(?:#{1,3}\s+|Chương\s+\d+|Hồi\s+\d+|Phần\s+\d+|Mục\s+\d+))/gim;
  const parts = normalized
    .split(headingRegex)
    .map((p) => p.trim())
    .filter(Boolean);

  if (parts.length <= 1) {
    return [{ id: `ch-${Date.now()}-1`, title: 'Chương 1', content: normalized }];
  }

  return parts.map((part, index) => {
    const firstBreak = part.indexOf('\n');
    if (firstBreak === -1) {
      return {
        id: `ch-${Date.now()}-${index + 1}`,
        title: `Chương ${index + 1}`,
        content: part.replace(/^#{1,3}\s+/, ''),
      };
    }
    const rawHeading = part.slice(0, firstBreak).replace(/^#{1,3}\s+/, '').trim();
    const body = part.slice(firstBreak + 1).trim();
    return {
      id: `ch-${Date.now()}-${index + 1}`,
      title: rawHeading || `Chương ${index + 1}`,
      content: body || rawHeading,
    };
  });
}

export function estimateReadingMinutes(story: Story): number {
  const words = story.chapters.reduce((acc, ch) => {
    const count = ch.content.trim().split(/\s+/).filter(Boolean).length;
    return acc + count;
  }, 0);
  return Math.max(1, Math.round(words / 220));
}
