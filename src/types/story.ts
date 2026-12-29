export type ReaderThemeId = 'light' | 'sepia' | 'dusk' | 'oled';

export type ReaderFontId = 'serif' | 'lora' | 'sans' | 'mono';

export type ReaderAlign = 'left' | 'justify';

export type ReaderMode = 'scroll' | 'paged';

export type AppTab = 'library' | 'add' | 'about' | 'export';

export interface Chapter {
  id: string;
  title: string;
  content: string;
}

export interface Story {
  id: string;
  title: string;
  author: string;
  genre: string;
  synopsis: string;
  coverUrl?: string;
  coverTone: string;
  chapters: Chapter[];
  isSample?: boolean;
  isFavorite?: boolean;
  updatedAt: number;
}

export interface ReadingProgress {
  storyId: string;
  chapterIndex: number;
  scrollPercent: number;
  pageIndex?: number;
  lastReadAt: number;
}

export interface BookmarkItem {
  id: string;
  storyId: string;
  chapterIndex: number;
  chapterTitle: string;
  note: string;
  excerpt: string;
  scrollPercent: number;
  createdAt: number;
}

export interface ReaderPreferences {
  theme: ReaderThemeId;
  font: ReaderFontId;
  fontSize: number;
  lineHeight: number;
  paragraphSpacing: number;
  horizontalPadding: number;
  textAlign: ReaderAlign;
  dimLevel: number;
  warmthLevel: number;
  mode: ReaderMode;
  indentParagraphs: boolean;
}

export interface AuthorProfile {
  fullName: string;
  penName: string;
  role: string;
  location: string;
  email: string;
  githubUrl: string;
  bio: string;
  projectVersion: string;
  license: string;
}

export const DEFAULT_READER_PREFERENCES: ReaderPreferences = {
  theme: 'light',
  font: 'serif',
  fontSize: 18,
  lineHeight: 1.75,
  paragraphSpacing: 16,
  horizontalPadding: 24,
  textAlign: 'justify',
  dimLevel: 0,
  warmthLevel: 0,
  mode: 'scroll',
  indentParagraphs: false,
};

export const DEFAULT_AUTHOR_PROFILE: AuthorProfile = {
  fullName: 'Trần Thùy',
  penName: 'Mực Đêm Studio',
  role: 'Tác giả & Người phát triển dự án',
  location: 'Việt Nam',
  email: 'tranthuy0976863652@gmail.com',
  githubUrl: 'https://github.com/your-username/muc-dem-reader',
  bio: 'Người yêu sách và phát triển ứng dụng đọc truyện offline tối giản, đề cao sự dễ chịu cho đôi mắt và trải nghiệm đọc liền mạch trên thiết bị Android.',
  projectVersion: '1.0.0',
  license: 'MIT',
};

export interface ReaderThemePalette {
  id: ReaderThemeId;
  label: string;
  bg: string;
  surface: string;
  text: string;
  muted: string;
  border: string;
  accent: string;
}

export const READER_THEMES: Record<ReaderThemeId, ReaderThemePalette> = {
  light: {
    id: 'light',
    label: 'Sáng',
    bg: '#F8F8F6',
    surface: '#FFFFFF',
    text: '#1B1D22',
    muted: '#5D636F',
    border: '#E4E4DF',
    accent: '#1F4E5F',
  },
  sepia: {
    id: 'sepia',
    label: 'Vàng dịu',
    bg: '#F3EBDC',
    surface: '#FAF4E8',
    text: '#32291E',
    muted: '#72634F',
    border: '#E2D5BE',
    accent: '#7A4E24',
  },
  dusk: {
    id: 'dusk',
    label: 'Xám mắt',
    bg: '#23262C',
    surface: '#2B2F37',
    text: '#DCDFE4',
    muted: '#9AA1AE',
    border: '#383D47',
    accent: '#7CB7CB',
  },
  oled: {
    id: 'oled',
    label: 'Đêm OLED',
    bg: '#0C0D10',
    surface: '#15171C',
    text: '#C9CDD4',
    muted: '#818896',
    border: '#252932',
    accent: '#7CB7CB',
  },
};

export const READER_FONTS: { id: ReaderFontId; label: string; sample: string; className: string }[] = [
  { id: 'serif', label: 'Sách in', sample: 'Source Serif', className: 'font-reader-serif' },
  { id: 'lora', label: 'Văn học', sample: 'Lora', className: 'font-reader-lora' },
  { id: 'sans', label: 'Hiện đại', sample: 'Manrope', className: 'font-reader-sans' },
  { id: 'mono', label: 'Bản thảo', sample: 'IBM Plex', className: 'font-reader-mono' },
];
