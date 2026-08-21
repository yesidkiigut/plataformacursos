import React, { useState } from 'react';
import {
  BookPlus,
  Plus,
  Trash2,
  Video,
  FileText,
  Paperclip,
  CheckCircle,
  AlertCircle,
  Loader2,
  Image as ImageIcon,
  Layers,
  Sparkles,
  Link as LinkIcon,
  Download
} from 'lucide-react';

interface LessonDraft {
  id: string;
  title: string;
  slug: string;
  videoUrl: string;
  durationSeconds: number;
  order: number;
  isFreePreview: boolean;
}

interface ResourceDraft {
  id: string;
  title: string;
  fileUrl: string;
  fileType: 'pdf' | 'word' | 'zip' | 'link';
}

interface ModuleDraft {
  id: string;
  title: string;
  order: number;
  lessons: LessonDraft[];
  resources: ResourceDraft[];
}

export const CourseCreatorForm: React.FC = () => {
  // Course State
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [isSlugCustom, setIsSlugCustom] = useState(false);
  const [description, setDescription] = useState('');
  const [thumbnailUrl, setThumbnailUrl] = useState('');
  const [isPublished, setIsPublished] = useState(true);

  // Curriculum State (Modules, Lessons & Resources)
  const [modules, setModules] = useState<ModuleDraft[]>([
    {
      id: 'mod-1',
      title: 'Módulo 1: Fundamentos y Arquitectura de Dominio',
      order: 1,
      lessons: [
        {
          id: 'les-1',
          title: '1. Introducción al Patrón Ports and Adapters',
          slug: 'introduccion-puertos-y-adaptadores',
          videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
          durationSeconds: 596,
          order: 1,
          isFreePreview: true,
        },
      ],
      resources: [
        {
          id: 'res-1',
          title: 'Guía Completa de Arquitectura Hexagonal.pdf',
          fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
          fileType: 'pdf',
        },
        {
          id: 'res-2',
          title: 'Plantilla de Especificación de Dominio.docx',
          fileUrl: 'https://calibre-ebook.com/downloads/demos/demo.docx',
          fileType: 'word',
        },
      ],
    },
  ]);

  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Real-time Slug Generator
  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setTitle(val);
    if (!isSlugCustom) {
      const generated = val
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)+/g, '');
      setSlug(generated);
    }
  };

  // Module Management
  const addModule = () => {
    const newModOrder = modules.length + 1;
    const newMod: ModuleDraft = {
      id: `mod-${Date.now()}`,
      title: `Módulo ${newModOrder}: Nuevo Módulo`,
      order: newModOrder,
      lessons: [],
      resources: [],
    };
    setModules([...modules, newMod]);
  };

  const removeModule = (moduleId: string) => {
    setModules(modules.filter((m) => m.id !== moduleId));
  };

  const updateModuleTitle = (moduleId: string, newTitle: string) => {
    setModules(
      modules.map((m) => (m.id === moduleId ? { ...m, title: newTitle } : m))
    );
  };

  // Lesson Management
  const addLesson = (moduleId: string) => {
    setModules(
      modules.map((m) => {
        if (m.id === moduleId) {
          const newLessonOrder = m.lessons.length + 1;
          const newLesson: LessonDraft = {
            id: `les-${Date.now()}`,
            title: `Clase ${newLessonOrder}`,
            slug: `clase-${newLessonOrder}`,
            videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
            durationSeconds: 600,
            order: newLessonOrder,
            isFreePreview: false,
          };
          return { ...m, lessons: [...m.lessons, newLesson] };
        }
        return m;
      })
    );
  };

  const removeLesson = (moduleId: string, lessonId: string) => {
    setModules(
      modules.map((m) => {
        if (m.id === moduleId) {
          return { ...m, lessons: m.lessons.filter((l) => l.id !== lessonId) };
        }
        return m;
      })
    );
  };

  const updateLesson = (
    moduleId: string,
    lessonId: string,
    field: keyof LessonDraft,
    value: any
  ) => {
    setModules(
      modules.map((m) => {
        if (m.id === moduleId) {
          return {
            ...m,
            lessons: m.lessons.map((l) => {
              if (l.id === lessonId) {
                const updated = { ...l, [field]: value };
                if (field === 'title' && typeof value === 'string') {
                  updated.slug = value
                    .toLowerCase()
                    .normalize('NFD')
                    .replace(/[\u0300-\u036f]/g, '')
                    .replace(/[^a-z0-9]+/g, '-')
                    .replace(/(^-|-$)+/g, '');
                }
                return updated;
              }
              return l;
            }),
          };
        }
        return m;
      })
    );
  };

  // Resource Management (PDF, Word, Code)
  const addResource = (moduleId: string) => {
    setModules(
      modules.map((m) => {
        if (m.id === moduleId) {
          const newResource: ResourceDraft = {
            id: `res-${Date.now()}`,
            title: 'Nueva Guía o Material Adjunto',
            fileUrl: 'https://example.com/material.pdf',
            fileType: 'pdf',
          };
          return { ...m, resources: [...(m.resources || []), newResource] };
        }
        return m;
      })
    );
  };

  const removeResource = (moduleId: string, resId: string) => {
    setModules(
      modules.map((m) => {
        if (m.id === moduleId) {
          return { ...m, resources: (m.resources || []).filter((r) => r.id !== resId) };
        }
        return m;
      })
    );
  };

  const updateResource = (
    moduleId: string,
    resId: string,
    field: keyof ResourceDraft,
    value: any
  ) => {
    setModules(
      modules.map((m) => {
        if (m.id === moduleId) {
          return {
            ...m,
            resources: (m.resources || []).map((r) =>
              r.id === resId ? { ...r, [field]: value } : r
            ),
          };
        }
        return m;
      })
    );
  };

  // Submission Flow
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    // Client Validation
    if (!title.trim() || !slug.trim() || !description.trim() || !thumbnailUrl.trim()) {
      setFeedback({ type: 'error', message: 'Completa todos los campos obligatorios del curso.' });
      return;
    }

    if (modules.length === 0) {
      setFeedback({ type: 'error', message: 'Debes añadir al menos 1 módulo al curso.' });
      return;
    }

    setLoading(true);

    try {
      // 1. Crear Curso base
      const courseRes = await fetch('/api/admin/courses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          slug,
          description,
          thumbnailUrl,
          isPublished,
        }),
      });

      if (courseRes.status === 401) {
        window.location.href = '/login?expired=1';
        return;
      }

      const courseData = await courseRes.json();
      if (!courseRes.ok) {
        throw new Error(courseData.error || 'Error al registrar el curso.');
      }

      const courseId = courseData.data.id;

      // 2. Crear Módulos, Lecciones y Recursos adjuntos
      for (const mod of modules) {
        if (mod.lessons.length > 0) {
          const modRes = await fetch(`/api/admin/courses/${courseId}/modules`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              moduleTitle: mod.title,
              moduleOrder: mod.order,
              lessons: mod.lessons.map((l) => ({
                title: l.title,
                slug: l.slug,
                videoUrl: l.videoUrl,
                durationSeconds: Number(l.durationSeconds),
                order: l.order,
                isFreePreview: l.isFreePreview,
              })),
              resources: (mod.resources || []).map((r) => ({
                title: r.title,
                fileUrl: r.fileUrl,
                fileType: r.fileType,
              })),
            }),
          });

          if (!modRes.ok) {
            const modErr = await modRes.json();
            throw new Error(modErr.error || `Error al registrar módulo: ${mod.title}`);
          }
        }
      }

      setFeedback({
        type: 'success',
        message: `¡Curso "${title}", módulos, clases y archivos descargables (PDF/Word) fueron creados con éxito!`,
      });

      // Reset
      setTitle('');
      setSlug('');
      setDescription('');
      setThumbnailUrl('');
    } catch (err: any) {
      setFeedback({
        type: 'error',
        message: err.message || 'Ocurrió un error inesperado al publicar el curso.',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* Toast Feedback */}
      {feedback && (
        <div
          className={`p-4 rounded-xl flex items-start gap-3 text-sm animate-fade-in border shadow-lg ${
            feedback.type === 'success'
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
              : 'bg-red-500/10 border-red-500/30 text-red-400'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle className="w-5 h-5 shrink-0 mt-0.5" />
          ) : (
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          )}
          <span className="font-medium">{feedback.message}</span>
        </div>
      )}

      {/* 1. Información General del Curso */}
      <div className="glass-panel p-6 sm:p-8 rounded-2xl border border-slate-800 space-y-6 shadow-xl">
        <div className="border-b border-slate-800 pb-4 flex items-center justify-between">
          <div className="flex items-center gap-2 text-brand-400 font-bold text-lg">
            <BookPlus className="w-5 h-5" />
            <h3>1. Información Principal del Curso</h3>
          </div>
          <label className="flex items-center gap-2 text-xs font-semibold text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={isPublished}
              onChange={(e) => setIsPublished(e.target.checked)}
              className="w-4 h-4 text-brand-500 rounded bg-slate-900 border-slate-700"
            />
            <span>Publicar inmediatamente</span>
          </label>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Form Fields */}
          <div className="lg:col-span-2 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                Título del Curso *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={handleTitleChange}
                placeholder="Ej. Curso Profesional de Arquitectura Hexagonal"
                className="w-full px-4 py-2.5 bg-slate-900/90 border border-slate-700/80 rounded-xl text-white text-sm placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2 flex justify-between">
                <span>Slug del Curso (URL) *</span>
                <span className="text-[10px] text-slate-500 font-normal">Autogenerado en tiempo real</span>
              </label>
              <div className="relative">
                <LinkIcon className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
                <input
                  type="text"
                  required
                  value={slug}
                  onChange={(e) => {
                    setIsSlugCustom(true);
                    setSlug(e.target.value);
                  }}
                  placeholder="curso-profesional-arquitectura-hexagonal"
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-900/90 border border-slate-700/80 rounded-xl text-white font-mono text-xs placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                Descripción Académica *
              </label>
              <textarea
                required
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Aprende los conceptos fundamentales de dominio, casos de uso, puertos y adaptadores..."
                className="w-full px-4 py-2.5 bg-slate-900/90 border border-slate-700/80 rounded-xl text-white text-sm placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                URL de Portada / Miniatura (Thumbnail) *
              </label>
              <input
                type="url"
                required
                value={thumbnailUrl}
                onChange={(e) => setThumbnailUrl(e.target.value)}
                placeholder="https://images.unsplash.com/photo-..."
                className="w-full px-4 py-2.5 bg-slate-900/90 border border-slate-700/80 rounded-xl text-white text-sm placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
          </div>

          {/* Visual 16:9 Thumbnail Preview */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">
              Vista Previa de Tarjeta (16:9)
            </label>
            <div className="glass-card rounded-2xl overflow-hidden border border-slate-800 aspect-video relative flex flex-col justify-end p-4 bg-slate-900">
              {thumbnailUrl ? (
                <img
                  src={thumbnailUrl}
                  alt="Preview"
                  className="absolute inset-0 w-full h-full object-cover"
                  onError={(e) => {
                    (e.target as HTMLElement).style.display = 'none';
                  }}
                />
              ) : (
                <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-600 gap-2">
                  <ImageIcon className="w-8 h-8" />
                  <span className="text-xs">Sin imagen seleccionada</span>
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent pointer-events-none" />
              <div className="relative z-10 space-y-1">
                <span className="px-2 py-0.5 rounded-md bg-brand-500/80 text-white text-[10px] font-bold">
                  {isPublished ? 'PUBLICADO' : 'BORRADOR'}
                </span>
                <h4 className="text-sm font-bold text-white line-clamp-1">
                  {title || 'Título del Curso'}
                </h4>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Constructor Dinámico de Módulos, Lecciones y Recursos (PDF/Word) */}
      <div className="glass-panel p-6 sm:p-8 rounded-2xl border border-slate-800 space-y-6 shadow-xl">
        <div className="border-b border-slate-800 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-indigo-400 font-bold text-lg">
            <Layers className="w-5 h-5" />
            <h3>2. Plan de Estudios & Material Adjunto (PDF / Word / Clases)</h3>
          </div>
          <button
            type="button"
            onClick={addModule}
            className="flex items-center gap-1.5 px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold shadow-md transition-colors cursor-pointer self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>Añadir Módulo</span>
          </button>
        </div>

        {/* Modules List */}
        <div className="space-y-8">
          {modules.map((mod, modIdx) => (
            <div
              key={mod.id}
              className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-6"
            >
              {/* Module Header */}
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 flex-1">
                  <span className="w-7 h-7 rounded-lg bg-indigo-500/20 text-indigo-300 font-bold text-xs flex items-center justify-center border border-indigo-500/30">
                    {modIdx + 1}
                  </span>
                  <input
                    type="text"
                    required
                    value={mod.title}
                    onChange={(e) => updateModuleTitle(mod.id, e.target.value)}
                    placeholder="Título del Módulo"
                    className="flex-1 px-3 py-1.5 bg-slate-950 border border-slate-700/80 rounded-xl text-white font-semibold text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => addLesson(mod.id)}
                    className="flex items-center gap-1 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-medium border border-slate-700 transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Añadir Clase</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => addResource(mod.id)}
                    className="flex items-center gap-1 px-3 py-1.5 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-300 rounded-lg text-xs font-medium border border-indigo-500/30 transition-colors"
                  >
                    <Paperclip className="w-3.5 h-3.5" />
                    <span>Adjuntar PDF / Word</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => removeModule(mod.id)}
                    className="p-1.5 text-slate-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                    title="Eliminar módulo"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Module Lessons */}
              <div className="space-y-3 pl-4 border-l-2 border-slate-800">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Video className="w-3.5 h-3.5 text-brand-400" />
                  <span>Clases en Video ({mod.lessons.length})</span>
                </h4>

                {mod.lessons.length === 0 ? (
                  <div className="p-3 rounded-xl bg-slate-950/60 border border-dashed border-slate-800 text-center text-xs text-slate-500">
                    No hay clases en este módulo aún. Haz clic en "Añadir Clase".
                  </div>
                ) : (
                  mod.lessons.map((lesson, lessonIdx) => (
                    <div
                      key={lesson.id}
                      className="p-4 rounded-xl bg-slate-950/90 border border-slate-800 grid grid-cols-1 md:grid-cols-12 gap-3 items-center"
                    >
                      {/* Lesson Title */}
                      <div className="md:col-span-4 space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-slate-500">{lessonIdx + 1}.</span>
                          <input
                            type="text"
                            required
                            value={lesson.title}
                            onChange={(e) => updateLesson(mod.id, lesson.id, 'title', e.target.value)}
                            placeholder="Nombre de la clase"
                            className="w-full px-2.5 py-1 bg-slate-900 border border-slate-700/80 rounded-lg text-xs text-white"
                          />
                        </div>
                        <div className="text-[10px] font-mono text-slate-500 pl-4 truncate">
                          /{lesson.slug}
                        </div>
                      </div>

                      {/* Video URL */}
                      <div className="md:col-span-4">
                        <input
                          type="url"
                          required
                          value={lesson.videoUrl}
                          onChange={(e) => updateLesson(mod.id, lesson.id, 'videoUrl', e.target.value)}
                          placeholder="URL del video (MP4, Vimeo o YouTube)"
                          className="w-full px-2.5 py-1 bg-slate-900 border border-slate-700/80 rounded-lg text-xs text-slate-300"
                        />
                      </div>

                      {/* Duration */}
                      <div className="md:col-span-2">
                        <input
                          type="number"
                          min="0"
                          value={lesson.durationSeconds}
                          onChange={(e) => updateLesson(mod.id, lesson.id, 'durationSeconds', e.target.value)}
                          placeholder="Segundos (ej. 600)"
                          className="w-full px-2.5 py-1 bg-slate-900 border border-slate-700/80 rounded-lg text-xs text-slate-300"
                        />
                      </div>

                      {/* Free Preview & Delete */}
                      <div className="md:col-span-2 flex items-center justify-between gap-2">
                        <label className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-300 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={lesson.isFreePreview}
                            onChange={(e) => updateLesson(mod.id, lesson.id, 'isFreePreview', e.target.checked)}
                            className="w-3.5 h-3.5 text-emerald-500 rounded bg-slate-900 border-slate-700"
                          />
                          <span className={lesson.isFreePreview ? 'text-emerald-400' : 'text-slate-500'}>
                            {lesson.isFreePreview ? 'Clase Gratis' : 'VIP'}
                          </span>
                        </label>

                        <button
                          type="button"
                          onClick={() => removeLesson(mod.id, lesson.id)}
                          className="p-1 text-slate-500 hover:text-red-400 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Module Downloadable Resources (PDF, Word, Code) */}
              <div className="space-y-3 pl-4 border-l-2 border-indigo-500/40">
                <h4 className="text-xs font-bold text-indigo-300 uppercase tracking-wider flex items-center gap-1.5">
                  <Paperclip className="w-3.5 h-3.5" />
                  <span>Material Descargable del Módulo (PDF / Word / Guías)</span>
                </h4>

                {(!mod.resources || mod.resources.length === 0) ? (
                  <div className="p-3 rounded-xl bg-slate-950/40 border border-dashed border-slate-800/80 text-center text-xs text-slate-500">
                    No hay archivos adjuntos en este módulo. Puedes adjuntar guías PDF, diapositivas o documentos Word.
                  </div>
                ) : (
                  mod.resources.map((res) => (
                    <div
                      key={res.id}
                      className="p-3 rounded-xl bg-slate-950/80 border border-indigo-500/20 grid grid-cols-1 md:grid-cols-12 gap-3 items-center"
                    >
                      {/* Resource Title */}
                      <div className="md:col-span-5 flex items-center gap-2">
                        <FileText className={`w-4 h-4 shrink-0 ${res.fileType === 'pdf' ? 'text-red-400' : res.fileType === 'word' ? 'text-blue-400' : 'text-amber-400'}`} />
                        <input
                          type="text"
                          required
                          value={res.title}
                          onChange={(e) => updateResource(mod.id, res.id, 'title', e.target.value)}
                          placeholder="Ej. Guía de Arquitectura.pdf"
                          className="w-full px-2.5 py-1 bg-slate-900 border border-slate-700/80 rounded-lg text-xs text-white"
                        />
                      </div>

                      {/* Resource File URL */}
                      <div className="md:col-span-4">
                        <input
                          type="url"
                          required
                          value={res.fileUrl}
                          onChange={(e) => updateResource(mod.id, res.id, 'fileUrl', e.target.value)}
                          placeholder="URL del archivo (PDF / DOCX / Drive)"
                          className="w-full px-2.5 py-1 bg-slate-900 border border-slate-700/80 rounded-lg text-xs text-slate-300"
                        />
                      </div>

                      {/* Resource Type Selector */}
                      <div className="md:col-span-2">
                        <select
                          value={res.fileType}
                          onChange={(e) => updateResource(mod.id, res.id, 'fileType', e.target.value as any)}
                          className="w-full px-2 py-1 bg-slate-900 border border-slate-700/80 rounded-lg text-xs text-slate-200"
                        >
                          <option value="pdf">📄 Documento PDF</option>
                          <option value="word">📝 Archivo Word</option>
                          <option value="zip">📦 Archivo ZIP / Código</option>
                          <option value="link">🔗 Enlace Externo</option>
                        </select>
                      </div>

                      {/* Delete */}
                      <div className="md:col-span-1 flex justify-end">
                        <button
                          type="button"
                          onClick={() => removeResource(mod.id, res.id)}
                          className="p-1 text-slate-500 hover:text-red-400 transition-colors"
                          title="Eliminar recurso"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Submit Button */}
      <div className="flex justify-end">
        <button
          type="submit"
          disabled={loading}
          className="px-8 py-3.5 rounded-xl font-bold text-white bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 shadow-xl shadow-brand-500/25 transition-all flex items-center gap-2 disabled:opacity-50 cursor-pointer"
        >
          {loading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              <span>Publicando Curso, Clases y Archivos...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-5 h-5" />
              <span>Guardar y Publicar Curso Completo</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
};
