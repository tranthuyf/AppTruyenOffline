import { useCallback, useEffect, useMemo, useState } from 'react';
import { BottomNav } from './components/BottomNav';
import { ExportApkView } from './components/ExportApkView';
import { ImportStoryView } from './components/ImportStoryView';
import { LibraryView } from './components/LibraryView';
import { ProjectAuthorView } from './components/ProjectAuthorView';
import { ReaderView } from './components/ReaderView';
import { StoryDetailView } from './components/StoryDetailView';
import { TopNav } from './components/TopNav';
import {
  deleteStoryById,
  loadAppDarkMode,
  loadAuthorProfile,
  loadBookmarks,
  loadPreferences,
  loadProgressMap,
  loadStories,
  restoreSampleStories,
  saveAppDarkMode,
  saveAuthorProfile,
  saveBookmarks,
  savePreferences,
  saveProgress,
  saveStory,
} from './lib/storage';
import type {
  AppTab,
  AuthorProfile,
  BookmarkItem,
  ReaderPreferences,
  ReadingProgress,
  Story,
} from './types/story';

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('library');
  const [stories, setStories] = useState<Story[]>([]);
  const [loading, setLoading] = useState(true);
  const [detailStoryId, setDetailStoryId] = useState<string | null>(null);
  const [activeStoryId, setActiveStoryId] = useState<string | null>(null);
  const [activeChapterIndex, setActiveChapterIndex] = useState<number | undefined>(undefined);
  const [editingStory, setEditingStory] = useState<Story | null>(null);
  const [tagSearch, setTagSearch] = useState<string>('');

  const [preferences, setPreferences] = useState<ReaderPreferences>(() => loadPreferences());
  const [progressMap, setProgressMap] = useState<Record<string, ReadingProgress>>(() =>
    loadProgressMap()
  );
  const [bookmarks, setBookmarks] = useState<BookmarkItem[]>(() => loadBookmarks());
  const [authorProfile, setAuthorProfile] = useState<AuthorProfile>(() => loadAuthorProfile());
  const [appDarkMode, setAppDarkMode] = useState<boolean>(() => loadAppDarkMode());

  // Sync Tailwind v4 class-based dark mode on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (appDarkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    saveAppDarkMode(appDarkMode);
  }, [appDarkMode]);

  // Load offline stories from IndexedDB
  useEffect(() => {
    let cancelled = false;
    loadStories()
      .then((loaded) => {
        if (!cancelled) {
          setStories(loaded);
          setLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const detailStory = useMemo(
    () => stories.find((s) => s.id === detailStoryId) ?? null,
    [stories, detailStoryId]
  );

  const activeStory = useMemo(
    () => stories.find((s) => s.id === activeStoryId) ?? null,
    [stories, activeStoryId]
  );

  const bookmarkCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const b of bookmarks) {
      counts[b.storyId] = (counts[b.storyId] ?? 0) + 1;
    }
    return counts;
  }, [bookmarks]);

  const totalChapters = useMemo(
    () => stories.reduce((acc, s) => acc + s.chapters.length, 0),
    [stories]
  );

  const handleNavigate = useCallback((tab: AppTab) => {
    setActiveTab(tab);
    setDetailStoryId(null);
    if (tab !== 'add') {
      setEditingStory(null);
    }
  }, []);

  const handleUpdatePreferences = useCallback((next: ReaderPreferences) => {
    setPreferences(next);
    savePreferences(next);
  }, []);

  const handleSaveProgress = useCallback((progress: ReadingProgress) => {
    setProgressMap((prev) => ({ ...prev, [progress.storyId]: progress }));
    saveProgress(progress);
  }, []);

  const handleAddBookmark = useCallback((item: Omit<BookmarkItem, 'id' | 'createdAt'>) => {
    const nextItem: BookmarkItem = {
      ...item,
      id: `bm-${Date.now()}`,
      createdAt: Date.now(),
    };
    setBookmarks((prev) => {
      const updated = [nextItem, ...prev];
      saveBookmarks(updated);
      return updated;
    });
  }, []);

  const handleDeleteBookmark = useCallback((bookmarkId: string) => {
    setBookmarks((prev) => {
      const updated = prev.filter((b) => b.id !== bookmarkId);
      saveBookmarks(updated);
      return updated;
    });
  }, []);

  const handleToggleFavorite = useCallback((storyId: string) => {
    setStories((prev) => {
      const updated = prev.map((s) =>
        s.id === storyId ? { ...s, isFavorite: !s.isFavorite } : s
      );
      const changed = updated.find((s) => s.id === storyId);
      if (changed) void saveStory(changed);
      return updated;
    });
  }, []);

  const handleDeleteStory = useCallback((storyId: string) => {
    void deleteStoryById(storyId);
    setStories((prev) => prev.filter((s) => s.id !== storyId));
    setActiveStoryId((prev) => (prev === storyId ? null : prev));
    setDetailStoryId((prev) => (prev === storyId ? null : prev));
    setEditingStory((prev) => (prev?.id === storyId ? null : prev));
  }, []);

  const handleSaveStory = useCallback(async (story: Story) => {
    await saveStory(story);
    setStories((prev) => {
      const others = prev.filter((s) => s.id !== story.id);
      return [story, ...others];
    });
    setEditingStory(null);
    setDetailStoryId(story.id);
    setActiveTab('library');
  }, []);

  const handleQuickPersistStory = useCallback(async (story: Story) => {
    await saveStory(story);
    setStories((prev) => {
      const others = prev.filter((s) => s.id !== story.id);
      return [story, ...others];
    });
    setEditingStory(story);
  }, []);

  const handleRestoreSamples = useCallback(async () => {
    const restored = await restoreSampleStories();
    setStories(restored);
  }, []);

  const handleSaveAuthorProfile = useCallback((next: AuthorProfile) => {
    setAuthorProfile(next);
    saveAuthorProfile(next);
  }, []);

  const handleOpenStoryDetail = useCallback((story: Story) => {
    setDetailStoryId(story.id);
  }, []);

  const handleReadChapter = useCallback((storyId: string, chapterIndex: number) => {
    setActiveChapterIndex(chapterIndex);
    setActiveStoryId(storyId);
  }, []);

  const handleEditFromDetail = useCallback((story: Story) => {
    setEditingStory(story);
    setDetailStoryId(null);
    setActiveTab('add');
  }, []);

  const handleContinueReading = useCallback(() => {
    if (stories.length === 0) {
      setActiveTab('add');
      return;
    }
    const entries = Object.values(progressMap).sort((a, b) => b.lastReadAt - a.lastReadAt);
    for (const p of entries) {
      if (stories.some((s) => s.id === p.storyId)) {
        setDetailStoryId(p.storyId);
        return;
      }
    }
    setDetailStoryId(stories[0].id);
  }, [stories, progressMap]);

  // Immersive full-screen Reader view
  if (activeStory) {
    return (
      <ReaderView
        story={activeStory}
        initialProgress={progressMap[activeStory.id]}
        initialChapterIndex={activeChapterIndex}
        bookmarks={bookmarks.filter((b) => b.storyId === activeStory.id)}
        preferences={preferences}
        onUpdatePreferences={handleUpdatePreferences}
        onSaveProgress={handleSaveProgress}
        onAddBookmark={handleAddBookmark}
        onDeleteBookmark={handleDeleteBookmark}
        onBack={() => {
          setActiveStoryId(null);
          setActiveChapterIndex(undefined);
        }}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F8F6] text-[#17181C] dark:bg-[#0F1115] dark:text-[#E8E6E1] transition-colors duration-200">
      <TopNav
        activeTab={activeTab}
        onNavigate={handleNavigate}
        onContinueReading={handleContinueReading}
        hasLastStory={Object.keys(progressMap).length > 0}
        appDarkMode={appDarkMode}
        onToggleDarkMode={() => setAppDarkMode((prev) => !prev)}
      />

      <main className="flex-1 pb-24 md:pb-12">
        {loading ? (
          <div className="mx-auto max-w-6xl px-4 py-16 text-center sm:px-6">
            <p className="font-display text-xl text-[#5D636F] dark:text-[#9AA1AE]">
              Đang mở thư viện ngoại tuyến...
            </p>
          </div>
        ) : detailStory ? (
          <StoryDetailView
            story={detailStory}
            progress={progressMap[detailStory.id]}
            bookmarkCount={bookmarkCounts[detailStory.id] ?? 0}
            onBack={() => setDetailStoryId(null)}
            onReadChapter={(idx) => handleReadChapter(detailStory.id, idx)}
            onToggleFavorite={() => handleToggleFavorite(detailStory.id)}
            onEditStory={() => handleEditFromDetail(detailStory)}
            onDeleteStory={() => handleDeleteStory(detailStory.id)}
            onSelectTag={(tag) => {
              setTagSearch(tag);
              setDetailStoryId(null);
              setActiveTab('library');
            }}
          />
        ) : activeTab === 'library' ? (
          <LibraryView
            key={`lib-${tagSearch}`}
            stories={stories}
            progressMap={progressMap}
            bookmarkCounts={bookmarkCounts}
            initialSearchQuery={tagSearch}
            onClearInitialSearch={() => setTagSearch('')}
            appDarkMode={appDarkMode}
            onToggleDarkMode={() => setAppDarkMode((prev) => !prev)}
            onOpenStory={handleOpenStoryDetail}
            onToggleFavorite={handleToggleFavorite}
            onDeleteStory={handleDeleteStory}
            onRestoreSamples={() => void handleRestoreSamples()}
            onGoToAdd={() => {
              setEditingStory(null);
              setActiveTab('add');
            }}
          />
        ) : activeTab === 'add' ? (
          <ImportStoryView
            stories={stories}
            editingStory={editingStory}
            onSelectEditStory={setEditingStory}
            onDeleteStory={handleDeleteStory}
            onSaveStory={(story) => void handleSaveStory(story)}
            onQuickPersistStory={handleQuickPersistStory}
            onCancel={() => {
              setEditingStory(null);
              setActiveTab('library');
            }}
          />
        ) : activeTab === 'about' ? (
          <ProjectAuthorView
            profile={authorProfile}
            storyCount={stories.length}
            chapterCount={totalChapters}
            bookmarkCount={bookmarks.length}
            onSaveProfile={handleSaveAuthorProfile}
            onGoToExport={() => setActiveTab('export')}
          />
        ) : (
          <ExportApkView />
        )}
      </main>

      <footer className="hidden md:block border-t border-[#E4E4DF] dark:border-[#232833]">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-5 text-xs text-[#666C78] dark:text-[#8E96A4]">
          <span>
            Mực Đêm · {authorProfile.fullName} ({authorProfile.studentId}) · {authorProfile.className}
          </span>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => handleNavigate('about')}
              className="hover:text-[#17181C] dark:hover:text-[#F0EEE9] cursor-pointer"
            >
              Thông tin tác giả &amp; dự án
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('export')}
              className="hover:text-[#17181C] dark:hover:text-[#F0EEE9] cursor-pointer"
            >
              Hướng dẫn xuất APK
            </button>
          </div>
        </div>
      </footer>

      <BottomNav activeTab={activeTab} onNavigate={handleNavigate} />
    </div>
  );
}
