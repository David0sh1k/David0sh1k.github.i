import React, { useState, useRef } from 'react';
import {
  Settings as SettingsIcon,
  Download,
  Upload,
  Trash2,
  Sun,
  Moon,
  Monitor,
  Volume2,
  CheckCircle2,
  AlertTriangle,
  WifiOff
} from 'lucide-react';
import { useProgress, getLocalDateKey } from '../hooks/useProgress';
import { useSpeech } from '../hooks/useSpeech';

export function Settings() {
  const { progress, updateSettings, exportProgress, importProgress, resetProgress } = useProgress();
  const { speak, isSupported, voiceName } = useSpeech();

  const [statusMessage, setStatusMessage] = useState(null); // { ok: boolean, text: string }
  const [confirmReset, setConfirmReset] = useState(false);
  const fileInputRef = useRef(null);

  const handleExport = () => {
    const json = exportProgress();
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `deutsch-b1-progress-${getLocalDateKey()}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    setStatusMessage({ ok: true, text: 'Файл прогресса скачан! Сохраните его в надёжном месте.' });
  };

  const handleImportFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = importProgress(String(reader.result || ''));
      setStatusMessage({ ok: result.ok, text: result.message });
    };
    reader.onerror = () => {
      setStatusMessage({ ok: false, text: 'Не удалось прочитать выбранный файл.' });
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleConfirmReset = () => {
    resetProgress(true);
    setConfirmReset(false);
    setStatusMessage({ ok: true, text: 'Весь учебный прогресс сброшен.' });
  };

  const lessonsDone = Object.values(progress.grammar || {}).filter((g) => g.completed).length;
  const srsTracked = Object.keys(progress.srs || {}).length;

  return (
    <div className="space-y-5">
      <div>
        <div className="flex items-center gap-2">
          <SettingsIcon className="w-5 h-5 text-blue-500" />
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Настройки и данные
          </h2>
        </div>
        <p className="mt-1 text-sm sm:text-base text-slate-600 dark:text-slate-400">
          Внешний вид, озвучка, дневная цель и резервное копирование прогресса.
        </p>
      </div>

      {/* Status Alert */}
      {statusMessage && (
        <div
          className={`rounded-2xl p-4 border flex items-start gap-2.5 text-sm font-semibold animate-pop-in ${
            statusMessage.ok
              ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200'
              : 'bg-rose-50 dark:bg-rose-950/30 border-rose-300 dark:border-rose-800 text-rose-800 dark:text-rose-200'
          }`}
        >
          {statusMessage.ok ? (
            <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
          ) : (
            <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
          )}
          <span>{statusMessage.text}</span>
        </div>
      )}

      {/* Theme */}
      <section className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-xs space-y-3">
        <h3 className="font-extrabold text-base text-slate-900 dark:text-white">Тема оформления</h3>
        <div className="grid grid-cols-3 gap-2">
          {[
            { id: 'light', label: 'Светлая', icon: Sun },
            { id: 'dark', label: 'Тёмная', icon: Moon },
            { id: 'system', label: 'Система', icon: Monitor }
          ].map((item) => {
            const Icon = item.icon;
            const active = progress.settings.theme === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => updateSettings({ theme: item.id })}
                className={`touch-manipulation flex flex-col sm:flex-row items-center justify-center gap-1.5 py-3 px-3 rounded-2xl border-2 text-xs sm:text-sm font-bold transition active:scale-95 ${
                  active
                    ? 'border-blue-500 bg-blue-500/10 text-blue-700 dark:text-blue-300'
                    : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-slate-300'
                }`}
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* Speech & Daily Goal */}
      <section className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-xs space-y-5">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-extrabold text-base text-slate-900 dark:text-white">
                Озвучка (de-DE)
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">Голос: {voiceName}</p>
            </div>
            {isSupported && (
              <button
                type="button"
                onClick={() => speak('Hallo! Ich lerne Deutsch für das B1-Zertifikat.')}
                className="touch-manipulation inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-blue-500/15 text-blue-700 dark:text-blue-300 hover:bg-blue-500/25 active:scale-95 transition"
              >
                <Volume2 className="w-4 h-4" />
                Проверить голос
              </button>
            )}
          </div>

          <div className="grid grid-cols-3 gap-2">
            {[
              { rate: 0.75, label: '0.75× Медленно' },
              { rate: 0.95, label: '0.95× Норма' },
              { rate: 1.1, label: '1.1× Быстро' }
            ].map((item) => {
              const active = progress.settings.speechRate === item.rate;
              return (
                <button
                  key={item.rate}
                  type="button"
                  onClick={() => updateSettings({ speechRate: item.rate })}
                  className={`touch-manipulation py-2.5 px-2 rounded-xl border-2 text-xs sm:text-sm font-bold transition active:scale-95 ${
                    active
                      ? 'border-blue-500 bg-blue-500/10 text-blue-700 dark:text-blue-300'
                      : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2.5">
          <h3 className="font-extrabold text-base text-slate-900 dark:text-white">
            Дневная цель (карточек и заданий)
          </h3>
          <div className="grid grid-cols-4 gap-2">
            {[10, 20, 30, 50].map((goal) => {
              const active = progress.settings.dailyGoal === goal;
              return (
                <button
                  key={goal}
                  type="button"
                  onClick={() => updateSettings({ dailyGoal: goal })}
                  className={`touch-manipulation py-2.5 rounded-xl border-2 text-sm font-extrabold transition active:scale-95 ${
                    active
                      ? 'border-blue-500 bg-blue-500/10 text-blue-700 dark:text-blue-300'
                      : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {goal}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Export / Import JSON */}
      <section className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-xs space-y-4">
        <div>
          <h3 className="font-extrabold text-base text-slate-900 dark:text-white">
            Резервная копия прогресса (JSON)
          </h3>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Все данные хранятся локально в вашем браузере (пройдено уроков: {lessonsDone}, слов в
            SRS: {srsTracked}). Экспортируйте файл, чтобы перенести прогресс на телефон или ПК.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={handleExport}
            className="touch-manipulation inline-flex items-center justify-center gap-2 py-3.5 px-4 rounded-2xl font-bold text-sm bg-blue-500 hover:bg-blue-600 text-white active:scale-[0.98] transition"
          >
            <Download className="w-4 h-4" />
            Экспорт прогресса (JSON)
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="touch-manipulation inline-flex items-center justify-center gap-2 py-3.5 px-4 rounded-2xl font-bold text-sm border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 hover:border-blue-400 active:scale-[0.98] transition"
          >
            <Upload className="w-4 h-4" />
            Импорт прогресса (JSON)
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleImportFile}
            className="hidden"
          />
        </div>
      </section>

      {/* Reset Progress */}
      <section className="rounded-3xl border border-rose-200 dark:border-rose-900/50 bg-rose-50/50 dark:bg-rose-950/15 p-5 space-y-3">
        <h3 className="font-extrabold text-base text-rose-700 dark:text-rose-400">
          Сброс прогресса
        </h3>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
          Очистит результаты уроков, статистику тренажёров и интервалы SRS-карточек. Настройки темы
          и озвучки сохранятся.
        </p>

        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="touch-manipulation inline-flex items-center gap-2 py-3 px-4 rounded-xl font-bold text-sm bg-white dark:bg-slate-900 border border-rose-300 dark:border-rose-800 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 active:scale-95 transition"
          >
            <Trash2 className="w-4 h-4" />
            Сбросить прогресс
          </button>
        ) : (
          <div className="flex flex-wrap items-center gap-2 pt-1 animate-pop-in">
            <button
              type="button"
              onClick={handleConfirmReset}
              className="touch-manipulation py-2.5 px-4 rounded-xl font-bold text-sm bg-rose-600 hover:bg-rose-700 text-white active:scale-95 transition"
            >
              Да, точно сбросить всё
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="touch-manipulation py-2.5 px-4 rounded-xl font-bold text-sm bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200"
            >
              Отмена
            </button>
          </div>
        )}
      </section>

      {/* PWA Offline info */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex items-center gap-3 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
        <WifiOff className="w-5 h-5 text-emerald-500 shrink-0" />
        <span>
          <strong>Deutsch B1 Master PWA</strong> работает без интернета и без серверов. На телефоне
          можно добавить сайт на экран «Домой» через меню браузера.
        </span>
      </div>
    </div>
  );
}
