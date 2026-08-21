import React, { useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  PlayCircle,
  CheckCircle2,
  Lock,
  Sparkles,
  BookOpen,
  Check
} from 'lucide-react';

interface LessonSidebarItem {
  id: string;
  title: string;
  slug: string;
  durationSeconds: number;
  order: number;
  isFreePreview: boolean;
  completed?: boolean;
}

interface ModuleSidebarItem {
  id: string;
  title: string;
  order: number;
  lessons: LessonSidebarItem[];
}

interface CurriculumSidebarProps {
  courseSlug: string;
  courseTitle: string;
  currentLessonSlug: string;
  modules: ModuleSidebarItem[];
  userStatus?: string | null;
  userRole?: string | null;
}

export const CurriculumSidebar: React.FC<CurriculumSidebarProps> = ({
  courseSlug,
  courseTitle,
  currentLessonSlug,
  modules,
  userStatus,
  userRole,
}) => {
  // All modules open by default
  const [openModules, setOpenModules] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    modules.forEach((m) => {
      initial[m.id] = true;
    });
    return initial;
  });

  const [completedMap, setCompletedMap] = useState<Record<string, boolean>>(() => {
    const map: Record<string, boolean> = {};
    modules.forEach((m) => {
      m.lessons.forEach((l) => {
        if (l.completed) map[l.id] = true;
      });
    });
    return map;
  });

  const toggleModule = (moduleId: string) => {
    setOpenModules((prev) => ({ ...prev, [moduleId]: !prev[moduleId] }));
  };

  const isUserActive = userStatus === 'ACTIVE' || userRole === 'ADMIN';

  const toggleCompleted = async (e: React.MouseEvent, lessonId: string) => {
    e.preventDefault();
    e.stopPropagation();

    const newCompleted = !completedMap[lessonId];
    setCompletedMap((prev) => ({ ...prev, [lessonId]: newCompleted }));

    // Silently sync progress with API if user is active
    if (isUserActive) {
      try {
        await fetch('/api/user/progress', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            lessonId,
            completed: newCompleted,
            lastWatchedSeconds: 0,
          }),
        });
      } catch {
        // Optimistic UI fallback
      }
    }
  };

  const totalLessons = modules.reduce((acc, m) => acc + m.lessons.length, 0);
  const completedCount = Object.values(completedMap).filter(Boolean).length;
  const progressPercentage = totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;

  return (
    <aside className="w-full lg:w-96 flex flex-col glass-panel rounded-3xl border border-slate-800 overflow-hidden shadow-2xl h-full">
      {/* Header */}
      <div className="p-5 border-b border-slate-800 space-y-3 bg-slate-900/60">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold text-brand-400 uppercase tracking-wider flex items-center gap-1.5">
            <BookOpen className="w-3.5 h-3.5" />
            <span>Plan de Estudio</span>
          </span>
          <span className="text-xs font-semibold text-slate-300">
            {progressPercentage}% Completado
          </span>
        </div>

        <h2 className="text-sm font-bold text-white line-clamp-1">
          {courseTitle}
        </h2>

        {/* Progress Bar */}
        <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
          <div
            className="bg-gradient-to-r from-emerald-500 to-teal-400 h-full rounded-full transition-all duration-500"
            style={{ width: `${progressPercentage}%` }}
          />
        </div>
      </div>

      {/* Accordion List */}
      <div className="flex-1 overflow-y-auto divide-y divide-slate-800/60 p-2 space-y-1">
        {modules.map((mod, modIdx) => {
          const isOpen = openModules[mod.id] ?? true;
          return (
            <div key={mod.id} className="rounded-2xl overflow-hidden transition-colors">
              {/* Module Header */}
              <button
                type="button"
                onClick={() => toggleModule(mod.id)}
                className="w-full px-4 py-3 flex items-center justify-between text-left hover:bg-slate-800/40 rounded-xl transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2.5">
                  {isOpen ? (
                    <ChevronDown className="w-4 h-4 text-slate-400" />
                  ) : (
                    <ChevronRight className="w-4 h-4 text-slate-400" />
                  )}
                  <span className="text-xs font-bold text-slate-200 line-clamp-1">
                    {mod.title}
                  </span>
                </div>
                <span className="text-[10px] font-semibold text-slate-500 bg-slate-900 px-2 py-0.5 rounded-full border border-slate-800">
                  {mod.lessons.length}
                </span>
              </button>

              {/* Lessons List */}
              {isOpen && (
                <div className="space-y-1 py-1 pl-3 pr-1">
                  {mod.lessons.map((lesson) => {
                    const isCurrent = lesson.slug === currentLessonSlug;
                    const isCompleted = completedMap[lesson.id];
                    const isLocked = !lesson.isFreePreview && !isUserActive;

                    return (
                      <a
                        key={lesson.id}
                        href={`/courses/${courseSlug}/lessons/${lesson.slug}`}
                        className={`group w-full px-3.5 py-2.5 rounded-xl text-xs flex items-center justify-between gap-2.5 transition-all ${
                          isCurrent
                            ? 'bg-brand-500/15 border border-brand-500/40 text-brand-300 shadow-md font-semibold'
                            : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/30'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 flex-1 min-w-0">
                          {/* Checkbox */}
                          <button
                            type="button"
                            onClick={(e) => toggleCompleted(e, lesson.id)}
                            className={`w-4 h-4 rounded-md flex items-center justify-center transition-colors shrink-0 ${
                              isCompleted
                                ? 'bg-emerald-500 text-white'
                                : 'border border-slate-700 bg-slate-900 hover:border-slate-500'
                            }`}
                            title="Marcar como vista"
                          >
                            {isCompleted && <Check className="w-3 h-3 stroke-[3]" />}
                          </button>

                          {/* Title */}
                          <span className={`truncate text-xs ${isCurrent ? 'text-white' : ''}`}>
                            {lesson.title}
                          </span>
                        </div>

                        {/* Badges / Status Icon */}
                        <div className="flex items-center gap-1.5 shrink-0">
                          {lesson.isFreePreview ? (
                            <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400 text-[10px] font-bold border border-emerald-500/30">
                              GRATIS
                            </span>
                          ) : isLocked ? (
                            <Lock className="w-3 h-3 text-slate-500" />
                          ) : (
                            <PlayCircle className={`w-3.5 h-3.5 ${isCurrent ? 'text-brand-400' : 'text-slate-500'}`} />
                          )}
                        </div>
                      </a>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </aside>
  );
};
