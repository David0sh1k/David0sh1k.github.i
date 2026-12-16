import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';

const STORAGE_KEY = 'deutsch_b1_progress_v1';

export function getLocalDateKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getYesterdayDateKey() {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return getLocalDateKey(d);
}

export function createInitialProgress() {
  return {
    version: 1,
    grammar: {},
    srs: {},
    drills: {
      articles: { attempts: 0, correct: 0, streak: 0, bestStreak: 0 },
      cases: { attempts: 0, correct: 0, streak: 0, bestStreak: 0 },
      satzbau: { attempts: 0, correct: 0, streak: 0, bestStreak: 0 },
      verbs: { attempts: 0, correct: 0, streak: 0, bestStreak: 0 },
      verbPreps: { attempts: 0, correct: 0, streak: 0, bestStreak: 0 }
    },
    favorites: {
      redemittel: []
    },
    activity: {
      streakDays: 0,
      lastActiveDate: null,
      daily: {}
    },
    settings: {
      theme: 'system',
      speechRate: 0.95,
      dailyGoal: 20
    }
  };
}

function mergeWithDefaults(raw) {
  const base = createInitialProgress();
  if (!raw || typeof raw !== 'object') return base;
  return {
    version: 1,
    grammar: raw.grammar && typeof raw.grammar === 'object' ? raw.grammar : {},
    srs: raw.srs && typeof raw.srs === 'object' ? raw.srs : {},
    drills: {
      articles: { ...base.drills.articles, ...(raw.drills?.articles || {}) },
      cases: { ...base.drills.cases, ...(raw.drills?.cases || {}) },
      satzbau: { ...base.drills.satzbau, ...(raw.drills?.satzbau || {}) },
      verbs: { ...base.drills.verbs, ...(raw.drills?.verbs || {}) },
      verbPreps: { ...base.drills.verbPreps, ...(raw.drills?.verbPreps || {}) }
    },
    favorites: {
      redemittel: Array.isArray(raw.favorites?.redemittel) ? raw.favorites.redemittel : []
    },
    activity: {
      streakDays: Number(raw.activity?.streakDays) || 0,
      lastActiveDate: raw.activity?.lastActiveDate || null,
      daily: raw.activity?.daily && typeof raw.activity.daily === 'object' ? raw.activity.daily : {}
    },
    settings: {
      theme: ['light', 'dark', 'system'].includes(raw.settings?.theme) ? raw.settings.theme : 'system',
      speechRate: Number(raw.settings?.speechRate) || 0.95,
      dailyGoal: Number(raw.settings?.dailyGoal) || 20
    }
  };
}

function loadProgress() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return createInitialProgress();
    return mergeWithDefaults(JSON.parse(saved));
  } catch {
    return createInitialProgress();
  }
}

function bumpDailyActivity(activity, field, amount = 1) {
  const today = getLocalDateKey();
  const yesterday = getYesterdayDateKey();
  const prevDaily = activity.daily?.[today] || { reviews: 0, drills: 0, lessons: 0 };

  let nextStreak = activity.streakDays || 0;
  if (activity.lastActiveDate === today) {
    nextStreak = Math.max(1, nextStreak);
  } else if (activity.lastActiveDate === yesterday) {
    nextStreak = nextStreak + 1;
  } else {
    nextStreak = 1;
  }

  return {
    streakDays: nextStreak,
    lastActiveDate: today,
    daily: {
      ...(activity.daily || {}),
      [today]: {
        ...prevDaily,
        [field]: (prevDaily[field] || 0) + amount
      }
    }
  };
}

const ProgressContext = createContext(null);

export function ProgressProvider({ children }) {
  const [progress, setProgress] = useState(loadProgress);

  // Persist to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota errors silently
    }
  }, [progress]);

  // Apply light/dark theme to <html>
  useEffect(() => {
    const theme = progress.settings.theme;
    const media = window.matchMedia('(prefers-color-scheme: dark)');

    const applyTheme = () => {
      const shouldBeDark = theme === 'dark' || (theme === 'system' && media.matches);
      document.documentElement.classList.toggle('dark', shouldBeDark);
    };

    applyTheme();
    media.addEventListener('change', applyTheme);
    return () => media.removeEventListener('change', applyTheme);
  }, [progress.settings.theme]);

  const recordGrammarResult = useCallback((lessonId, score, total) => {
    setProgress((prev) => {
      const existing = prev.grammar[lessonId] || { completed: false, bestScore: 0, total };
      const ratio = total > 0 ? score / total : 0;
      const completed = existing.completed || ratio >= 0.7;
      const bestScore = Math.max(existing.bestScore || 0, score);

      return {
        ...prev,
        grammar: {
          ...prev.grammar,
          [lessonId]: {
            completed,
            bestScore,
            total,
            lastAttemptAt: new Date().toISOString()
          }
        },
        activity: bumpDailyActivity(prev.activity, 'lessons', 1)
      };
    });
  }, []);

  const recordDrillAttempt = useCallback((drillType, isCorrect) => {
    setProgress((prev) => {
      const current = prev.drills[drillType] || { attempts: 0, correct: 0, streak: 0, bestStreak: 0 };
      const nextStreak = isCorrect ? current.streak + 1 : 0;
      return {
        ...prev,
        drills: {
          ...prev.drills,
          [drillType]: {
            attempts: current.attempts + 1,
            correct: current.correct + (isCorrect ? 1 : 0),
            streak: nextStreak,
            bestStreak: Math.max(current.bestStreak || 0, nextStreak)
          }
        },
        activity: bumpDailyActivity(prev.activity, 'drills', 1)
      };
    });
  }, []);

  const updateSrsCard = useCallback((cardId, nextCardState) => {
    setProgress((prev) => ({
      ...prev,
      srs: {
        ...prev.srs,
        [cardId]: nextCardState
      },
      activity: bumpDailyActivity(prev.activity, 'reviews', 1)
    }));
  }, []);

  const restoreSrsCard = useCallback((cardId, prevCardState) => {
    setProgress((prev) => {
      const nextSrs = { ...prev.srs };
      if (prevCardState === undefined || prevCardState === null) {
        delete nextSrs[cardId];
      } else {
        nextSrs[cardId] = prevCardState;
      }
      return {
        ...prev,
        srs: nextSrs
      };
    });
  }, []);

  const toggleFavoriteRedemittel = useCallback((phraseId) => {
    setProgress((prev) => {
      const list = prev.favorites?.redemittel || [];
      const exists = list.includes(phraseId);
      return {
        ...prev,
        favorites: {
          ...prev.favorites,
          redemittel: exists ? list.filter((id) => id !== phraseId) : [...list, phraseId]
        }
      };
    });
  }, []);

  const updateSettings = useCallback((partial) => {
    setProgress((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        ...partial
      }
    }));
  }, []);

  const exportProgress = useCallback(() => {
    const payload = {
      app: 'deutsch-b1-master',
      version: 1,
      exportedAt: new Date().toISOString(),
      data: progress
    };
    return JSON.stringify(payload, null, 2);
  }, [progress]);

  const importProgress = useCallback((jsonText) => {
    try {
      const parsed = JSON.parse(jsonText);
      const source = parsed?.app === 'deutsch-b1-master' && parsed?.data ? parsed.data : parsed;
      if (!source || typeof source !== 'object' || (!source.grammar && !source.srs && !source.drills)) {
        return { ok: false, message: 'Файл не похож на резервную копию Deutsch B1 Master.' };
      }
      const merged = mergeWithDefaults(source);
      setProgress(merged);
      return { ok: true, message: 'Прогресс успешно импортирован!' };
    } catch {
      return { ok: false, message: 'Ошибка чтения JSON-файла. Проверьте, что файл не повреждён.' };
    }
  }, []);

  const resetProgress = useCallback((keepSettings = true) => {
    setProgress((prev) => {
      const fresh = createInitialProgress();
      if (keepSettings) {
        fresh.settings = { ...prev.settings };
      }
      return fresh;
    });
  }, []);

  const computed = useMemo(() => {
    const today = getLocalDateKey();
    const yesterday = getYesterdayDateKey();
    const todayStats = progress.activity?.daily?.[today] || { reviews: 0, drills: 0, lessons: 0 };
    const todayTotal = (todayStats.reviews || 0) + (todayStats.drills || 0) + (todayStats.lessons || 0);
    const activeStreak =
      progress.activity?.lastActiveDate === today || progress.activity?.lastActiveDate === yesterday
        ? progress.activity.streakDays
        : 0;

    return { todayStats, todayTotal, activeStreak };
  }, [progress.activity]);

  const value = useMemo(
    () => ({
      progress,
      ...computed,
      recordGrammarResult,
      recordDrillAttempt,
      updateSrsCard,
      restoreSrsCard,
      toggleFavoriteRedemittel,
      updateSettings,
      exportProgress,
      importProgress,
      resetProgress
    }),
    [
      progress,
      computed,
      recordGrammarResult,
      recordDrillAttempt,
      updateSrsCard,
      restoreSrsCard,
      toggleFavoriteRedemittel,
      updateSettings,
      exportProgress,
      importProgress,
      resetProgress
    ]
  );

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}

export function useProgress() {
  const ctx = useContext(ProgressContext);
  if (!ctx) {
    throw new Error('useProgress must be used inside ProgressProvider');
  }
  return ctx;
}
