import React, { useState, useEffect } from 'react';
import {
  BookOpen,
  BookPlus,
  Edit3,
  Trash2,
  ExternalLink,
  Plus,
  Sparkles,
  Video,
  FileText,
  Paperclip,
  CheckCircle,
  AlertCircle,
  Loader2,
  Image as ImageIcon,
  Layers,
  ArrowLeft,
  Search,
  RefreshCw,
  Save,
  Link as LinkIcon,
  Eye
} from 'lucide-react';

interface LessonDraft {
  id?: string;
  title: string;
  slug: string;
  videoUrl: string;
  durationSeconds: number;
  order: number;
  isFreePreview: boolean;
}

interface ResourceDraft {
  id?: string;
  title: string;
  fileUrl: string;
  fileType: 'pdf' | 'word' | 'zip' | 'link';
  fileSizeBytes?: number;
}

interface ModuleDraft {
  id?: string;
  title: string;
  order: number;
  lessons: LessonDraft[];
  resources: ResourceDraft[];
}

interface CourseItem {
  id: string;
  title: string;
  slug: string;
  description: string;
  thumbnailUrl: string;
  isPublished: boolean;
  modulesCount: number;
  lessonsCount: number;
  createdAt: string;
}

export const CourseManager: React.FC = () => {
  const [viewMode, setViewMode] = useState<'list' | 'editor'>('list');
  const [courses, setCourses] = useState<CourseItem[]>([]);
  const [loadingList, setLoadingList] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  // Editor State
  const [editingCourseId, setEditingCourseId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [isSlugCustom, setIsSlugCustom] = useState(false);
  const [description, setDescription] = useState('');
  const [thumbnailUrl, setThumbnailUrl] = useState('');
  const [isPublished, setIsPublished] = useState(true);
  const [modules, setModules] = useState<ModuleDraft[]>([]);

  const [saving, setSaving] = useState(false);
  const [loadingEditor, setLoadingEditor] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // 1. Fetch Courses List
  const fetchCourses = async () => {
    setLoadingList(true);
    try {
      const res = await fetch('/api/admin/courses');
      if (res.status === 401) {
        window.location.href = '/login?expired=1';
        return;
      }
      const data = await res.json();
      if (res.ok && data.data) {
        setCourses(data.data);
      }
    } catch {
      setFeedback({ type: 'error', message: 'No se pudo cargar el listado de cursos.' });
    } finally {
      setLoadingList(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  // 2. Start Creating New Course
  const startCreateNew = () => {
    setEditingCourseId(null);
    setTitle('');
    setSlug('');
    setIsSlugCustom(false);
    setDescription('');
    setThumbnailUrl('');
    setIsPublished(true);
    setModules([
      {
        id: `mod-${Date.now()}`,
        title: 'Módulo 1: Fundamentos',
        order: 1,
        lessons: [
          {
            id: `les-${Date.now()}`,
            title: '1. Introducción al Curso',
            slug: 'introduccion-al-curso',
            videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
            durationSeconds: 600,
            order: 1,
            isFreePreview: true,
          },
        ],
        resources: [],
      },
    ]);
    setFeedback(null);
    setViewMode('editor');
  };

  // 3. Load Course for Editing
  const startEditCourse = async (courseId: string) => {
    setLoadingEditor(true);
    setFeedback(null);
    setViewMode('editor');
    setEditingCourseId(courseId);

    try {
      const res = await fetch(`/api/admin/courses/${courseId}`);
      if (res.status === 401) {
        window.location.href = '/login?expired=1';
        return;
      }
      const data = await res.json();

      if (res.ok && data.data) {
        const c = data.data.course;
        setTitle(c.title);
        setSlug(c.slug);
        setIsSlugCustom(true);
        setDescription(c.description);
        setThumbnailUrl(c.thumbnailUrl);
        setIsPublished(c.isPublished);
        setModules(
          data.data.modules.map((m: any) => ({
            id: m.id,
            title: m.title,
            order: m.order,
            lessons: (m.lessons || []).map((l: any) => ({
              id: l.id,
              title: l.title,
              slug: l.slug,
              videoUrl: l.videoUrl,
              durationSeconds: l.durationSeconds,
              order: l.order,
              isFreePreview: l.isFreePreview,
            })),
            resources: (m.resources || []).map((r: any) => ({
              id: r.id,
              title: r.title,
              fileUrl: r.fileUrl,
              fileType: r.fileType,
            })),
          }))
        );
      } else {
        setFeedback({ type: 'error', message: data.error || 'Error al cargar datos del curso.' });
      }
    } catch {
      setFeedback({ type: 'error', message: 'Error de conexión al cargar el curso.' });
    } finally {
      setLoadingEditor(false);
    }
  };

  // 4. Delete Course
  const handleDeleteCourse = async (courseId: string, courseTitle: string) => {
    if (!window.confirm(`¿Estás seguro de eliminar el curso "${courseTitle}" y todas sus lecciones? Esta acción no se puede deshacer.`)) {
      return;
    }

    try {
      const res = await fetch(`/api/admin/courses/${courseId}`, { method: 'DELETE' });
      if (res.status === 401) {
        window.location.href = '/login?expired=1';
        return;
      }
      if (res.ok) {
        setCourses((prev) => prev.filter((c) => c.id !== courseId));
        setFeedback({ type: 'success', message: `Curso "${courseTitle}" eliminado correctamente.` });
      } else {
        const err = await res.json();
        setFeedback({ type: 'error', message: err.error || 'Error al eliminar curso.' });
      }
    } catch {
      setFeedback({ type: 'error', message: 'Error al comunicarse con el servidor.' });
    }
  };

  // Title & Slug Sync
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

  // Module & Lesson helpers
  const addModule = () => {
    const newOrder = modules.length + 1;
    setModules([
      ...modules,
      {
        id: `mod-${Date.now()}`,
        title: `Módulo ${newOrder}: Nuevo Módulo`,
        order: newOrder,
        lessons: [],
        resources: [],
      },
    ]);
  };

  const removeModule = (idx: number) => {
    setModules(modules.filter((_, i) => i !== idx));
  };

  const updateModuleTitle = (idx: number, newTitle: string) => {
    setModules(modules.map((m, i) => (i === idx ? { ...m, title: newTitle } : m)));
  };

  const addLesson = (modIdx: number) => {
    setModules(
      modules.map((m, i) => {
        if (i === modIdx) {
          const lOrder = m.lessons.length + 1;
          const newLesson: LessonDraft = {
            id: `les-${Date.now()}`,
            title: `Clase ${lOrder}`,
            slug: `clase-${lOrder}`,
            videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
            durationSeconds: 600,
            order: lOrder,
            isFreePreview: false,
          };
          return { ...m, lessons: [...m.lessons, newLesson] };
        }
        return m;
      })
    );
  };

  const removeLesson = (modIdx: number, lessonIdx: number) => {
    setModules(
      modules.map((m, i) => {
        if (i === modIdx) {
          return { ...m, lessons: m.lessons.filter((_, li) => li !== lessonIdx) };
        }
        return m;
      })
    );
  };

  const updateLesson = (
    modIdx: number,
    lessonIdx: number,
    field: keyof LessonDraft,
    value: any
  ) => {
    setModules(
      modules.map((m, i) => {
        if (i === modIdx) {
          return {
            ...m,
            lessons: m.lessons.map((l, li) => {
              if (li === lessonIdx) {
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

  // Resource helpers
  const addResource = (modIdx: number) => {
    setModules(
      modules.map((m, i) => {
        if (i === modIdx) {
          const newRes: ResourceDraft = {
            id: `res-${Date.now()}`,
            title: 'Material de Apoyo.pdf',
            fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
            fileType: 'pdf',
          };
          return { ...m, resources: [...(m.resources || []), newRes] };
        }
        return m;
      })
    );
  };

  const removeResource = (modIdx: number, resIdx: number) => {
    setModules(
      modules.map((m, i) => {
        if (i === modIdx) {
          return { ...m, resources: (m.resources || []).filter((_, ri) => ri !== resIdx) };
        }
        return m;
      })
    );
  };

  const updateResource = (
    modIdx: number,
    resIdx: number,
    field: keyof ResourceDraft,
    value: any
  ) => {
    setModules(
      modules.map((m, i) => {
        if (i === modIdx) {
          return {
            ...m,
            resources: (m.resources || []).map((r, ri) =>
              ri === resIdx ? { ...r, [field]: value } : r
            ),
          };
        }
        return m;
      })
    );
  };

  // Submit Handler (Save Edits or Create)
  const handleSaveCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    if (!title.trim() || !slug.trim() || !description.trim() || !thumbnailUrl.trim()) {
      setFeedback({ type: 'error', message: 'Completa todos los campos obligatorios del curso.' });
      return;
    }

    if (modules.length === 0) {
      setFeedback({ type: 'error', message: 'Debes añadir al menos 1 módulo al curso.' });
      return;
    }

    setSaving(true);

    try {
      if (editingCourseId) {
        // Mode 1: Update Existing Course (PUT)
        const res = await fetch(`/api/admin/courses/${editingCourseId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title,
            slug,
            description,
            thumbnailUrl,
            isPublished,
            modules: modules.map((m, idx) => ({
              id: m.id,
              title: m.title,
              order: idx + 1,
              lessons: m.lessons.map((l, lIdx) => ({
                id: l.id,
                title: l.title,
                slug: l.slug,
                videoUrl: l.videoUrl,
                durationSeconds: Number(l.durationSeconds),
                order: lIdx + 1,
                isFreePreview: l.isFreePreview,
              })),
              resources: (m.resources || []).map((r) => ({
                id: r.id,
                title: r.title,
                fileUrl: r.fileUrl,
                fileType: r.fileType,
              })),
            })),
          }),
        });

        if (res.status === 401) {
          window.location.href = '/login?expired=1';
          return;
        }

        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Error al actualizar el curso.');

        setFeedback({
          type: 'success',
          message: `¡Curso "${title}" y su plan de estudios fueron actualizados exitosamente!`,
        });
      } else {
        // Mode 2: Create New Course (POST)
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
        if (!courseRes.ok) throw new Error(courseData.error || 'Error al crear el curso.');

        const newId = courseData.data.id;

        // Create Modules
        for (let i = 0; i < modules.length; i++) {
          const mod = modules[i];
          if (mod.lessons.length > 0) {
            await fetch(`/api/admin/courses/${newId}`, {
              method: 'PUT',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                title,
                slug,
                description,
                thumbnailUrl,
                isPublished,
                modules: modules.map((m, idx) => ({
                  title: m.title,
                  order: idx + 1,
                  lessons: m.lessons.map((l, lIdx) => ({
                    title: l.title,
                    slug: l.slug,
                    videoUrl: l.videoUrl,
                    durationSeconds: Number(l.durationSeconds),
                    order: lIdx + 1,
                    isFreePreview: l.isFreePreview,
                  })),
                  resources: (m.resources || []).map((r) => ({
                    title: r.title,
                    fileUrl: r.fileUrl,
                    fileType: r.fileType,
                  })),
                })),
              }),
            });
          }
        }

        setFeedback({
          type: 'success',
          message: `¡Nuevo curso "${title}" creado y publicado con éxito!`,
        });
      }

      await fetchCourses();
    } catch (err: any) {
      setFeedback({
        type: 'error',
        message: err.message || 'Ocurrió un error al guardar el curso.',
      });
    } finally {
      setSaving(false);
    }
  };

  // Filter courses for search
  const filteredCourses = courses.filter((c) => {
    const term = searchTerm.toLowerCase();
    return c.title.toLowerCase().includes(term) || c.slug.toLowerCase().includes(term);
  });

  return (
    <div className="space-y-6">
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

      {/* VIEW 1: COURSES LIST & MANAGER */}
      {viewMode === 'list' && (
        <div className="space-y-6">
          {/* Top Bar: Search & Create Button */}
          <div className="flex flex-col sm:flex-row gap-4 justify-between items-center">
            <div className="relative w-full sm:w-80">
              <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
              <input
                type="text"
                placeholder="Buscar cursos por título o slug..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>

            <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
              <button
                onClick={fetchCourses}
                disabled={loadingList}
                className="p-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl border border-slate-700 transition-colors cursor-pointer"
                title="Refrescar lista"
              >
                <RefreshCw className={`w-4 h-4 ${loadingList ? 'animate-spin text-brand-400' : ''}`} />
              </button>

              <button
                onClick={startCreateNew}
                className="px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 shadow-md shadow-brand-500/20 transition-all flex items-center gap-2 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Crear Nuevo Curso</span>
              </button>
            </div>
          </div>

          {/* Courses Table / Cards */}
          <div className="glass-panel rounded-3xl border border-slate-800 overflow-hidden shadow-xl">
            {loadingList ? (
              <div className="p-16 text-center text-slate-400 space-y-3">
                <Loader2 className="w-8 h-8 animate-spin text-brand-500 mx-auto" />
                <p className="text-sm font-medium">Cargando catálogo de cursos...</p>
              </div>
            ) : filteredCourses.length === 0 ? (
              <div className="p-16 text-center text-slate-400 space-y-3">
                <BookOpen className="w-12 h-12 text-slate-600 mx-auto mb-2" />
                <h3 className="text-lg font-bold text-white">No se encontraron cursos</h3>
                <p className="text-xs max-w-sm mx-auto text-slate-400">
                  Comienza creando tu primer curso con lecciones y material descargable.
                </p>
                <button
                  onClick={startCreateNew}
                  className="mt-3 px-4 py-2 bg-brand-600 hover:bg-brand-500 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer inline-flex items-center gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Crear Primer Curso</span>
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-slate-300">
                  <thead className="bg-slate-900/90 text-xs uppercase tracking-wider text-slate-400 border-b border-slate-800">
                    <tr>
                      <th className="px-6 py-4 font-semibold">Curso</th>
                      <th className="px-6 py-4 font-semibold">Estructura</th>
                      <th className="px-6 py-4 font-semibold">Estado</th>
                      <th className="px-6 py-4 font-semibold">Fecha Creación</th>
                      <th className="px-6 py-4 font-semibold text-right">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {filteredCourses.map((c) => (
                      <tr key={c.id} className="hover:bg-slate-800/25 transition-colors">
                        {/* Course Thumbnail & Title */}
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3.5">
                            <div className="w-16 h-10 rounded-xl overflow-hidden bg-slate-900 shrink-0 border border-slate-800">
                              <img src={c.thumbnailUrl} alt={c.title} className="w-full h-full object-cover" />
                            </div>
                            <div className="min-w-0">
                              <div className="font-bold text-white line-clamp-1">{c.title}</div>
                              <div className="text-xs font-mono text-slate-500 truncate">/{c.slug}</div>
                            </div>
                          </div>
                        </td>

                        {/* Modules & Lessons */}
                        <td className="px-6 py-4 text-xs">
                          <div className="flex items-center gap-2">
                            <span className="px-2 py-0.5 rounded-md bg-slate-800 text-slate-300 font-medium">
                              {c.modulesCount} Módulos
                            </span>
                            <span className="px-2 py-0.5 rounded-md bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 font-medium">
                              {c.lessonsCount} Clases
                            </span>
                          </div>
                        </td>

                        {/* Status */}
                        <td className="px-6 py-4">
                          <span
                            className={`px-2.5 py-1 rounded-full text-xs font-bold border ${
                              c.isPublished
                                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                                : 'bg-slate-800 text-slate-400 border-slate-700'
                            }`}
                          >
                            {c.isPublished ? 'PUBLICADO' : 'BORRADOR'}
                          </span>
                        </td>

                        {/* Date */}
                        <td className="px-6 py-4 text-xs text-slate-400">
                          {new Date(c.createdAt).toLocaleDateString()}
                        </td>

                        {/* Actions */}
                        <td className="px-6 py-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <a
                              href={`/courses`}
                              target="_blank"
                              rel="noreferrer"
                              className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-colors"
                              title="Ver en catálogo"
                            >
                              <Eye className="w-4 h-4" />
                            </a>

                            <button
                              onClick={() => startEditCourse(c.id)}
                              className="px-3 py-1.5 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-300 rounded-xl text-xs font-bold border border-indigo-500/30 transition-colors flex items-center gap-1.5 cursor-pointer"
                              title="Editar información y clases"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                              <span>Editar</span>
                            </button>

                            <button
                              onClick={() => handleDeleteCourse(c.id, c.title)}
                              className="p-2 text-slate-500 hover:text-red-400 hover:bg-red-500/10 rounded-xl transition-colors cursor-pointer"
                              title="Eliminar curso"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* VIEW 2: COURSE CREATOR / EDITOR */}
      {viewMode === 'editor' && (
        <div className="space-y-6">
          {/* Header with Back Button */}
          <div className="flex items-center justify-between gap-4 border-b border-slate-800 pb-4">
            <button
              onClick={() => {
                setViewMode('list');
                fetchCourses();
              }}
              className="flex items-center gap-2 px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white rounded-xl text-xs font-semibold border border-slate-800 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Volver al Catálogo de Gestión</span>
            </button>

            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              {editingCourseId ? (
                <>
                  <Edit3 className="w-5 h-5 text-indigo-400" />
                  <span>Editando Curso: <span className="text-brand-400">{title || 'Sin Título'}</span></span>
                </>
              ) : (
                <>
                  <BookPlus className="w-5 h-5 text-emerald-400" />
                  <span>Crear Nuevo Curso</span>
                </>
              )}
            </h2>
          </div>

          {loadingEditor ? (
            <div className="p-16 text-center text-slate-400 glass-panel rounded-3xl border border-slate-800">
              <Loader2 className="w-8 h-8 animate-spin mx-auto text-brand-500 mb-3" />
              <p className="text-sm font-medium">Cargando módulos y clases del curso...</p>
            </div>
          ) : (
            <form onSubmit={handleSaveCourse} className="space-y-8">
              {/* 1. Información General */}
              <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-800 space-y-6 shadow-xl">
                <div className="border-b border-slate-800 pb-4 flex items-center justify-between">
                  <div className="flex items-center gap-2 text-brand-400 font-bold text-lg">
                    <BookOpen className="w-5 h-5" />
                    <h3>1. Información Principal del Curso</h3>
                  </div>
                  <label className="flex items-center gap-2 text-xs font-semibold text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isPublished}
                      onChange={(e) => setIsPublished(e.target.checked)}
                      className="w-4 h-4 text-brand-500 rounded bg-slate-900 border-slate-700"
                    />
                    <span>Curso Publicado</span>
                  </label>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Fields */}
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
                        className="w-full px-4 py-2.5 bg-slate-900 border border-slate-700/80 rounded-xl text-white text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2 flex justify-between">
                        <span>Slug del Curso (URL) *</span>
                        <span className="text-[10px] text-slate-500 font-normal">Identificador único</span>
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
                          className="w-full pl-10 pr-4 py-2.5 bg-slate-900 border border-slate-700/80 rounded-xl text-white font-mono text-xs focus:outline-none focus:ring-2 focus:ring-brand-500"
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
                        className="w-full px-4 py-2.5 bg-slate-900 border border-slate-700/80 rounded-xl text-white text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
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
                        className="w-full px-4 py-2.5 bg-slate-900 border border-slate-700/80 rounded-xl text-white text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                      />
                    </div>
                  </div>

                  {/* Thumbnail Preview */}
                  <div className="space-y-2">
                    <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">
                      Vista Previa de Tarjeta (16:9)
                    </label>
                    <div className="rounded-2xl overflow-hidden border border-slate-800 aspect-video relative flex flex-col justify-end p-4 bg-slate-900">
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
                          <span className="text-xs">Sin imagen</span>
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

              {/* 2. Constructor de Módulos, Lecciones y Recursos */}
              <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-800 space-y-6 shadow-xl">
                <div className="border-b border-slate-800 pb-4 flex items-center justify-between">
                  <div className="flex items-center gap-2 text-indigo-400 font-bold text-lg">
                    <Layers className="w-5 h-5" />
                    <h3>2. Plan de Estudios y Material Adjunto (PDF / Word / Clases)</h3>
                  </div>
                  <button
                    type="button"
                    onClick={addModule}
                    className="flex items-center gap-1.5 px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold shadow-md transition-colors cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Añadir Módulo</span>
                  </button>
                </div>

                {/* Modules List */}
                <div className="space-y-8">
                  {modules.map((mod, modIdx) => (
                    <div
                      key={modIdx}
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
                            onChange={(e) => updateModuleTitle(modIdx, e.target.value)}
                            placeholder="Título del Módulo"
                            className="flex-1 px-3 py-1.5 bg-slate-950 border border-slate-700/80 rounded-xl text-white font-semibold text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                          />
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => addLesson(modIdx)}
                            className="flex items-center gap-1 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-medium border border-slate-700 transition-colors cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5 text-emerald-400" />
                            <span>Añadir Clase</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => addResource(modIdx)}
                            className="flex items-center gap-1 px-3 py-1.5 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-300 rounded-lg text-xs font-medium border border-indigo-500/30 transition-colors cursor-pointer"
                          >
                            <Paperclip className="w-3.5 h-3.5" />
                            <span>Adjuntar PDF / Word</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => removeModule(modIdx)}
                            className="p-1.5 text-slate-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors cursor-pointer"
                            title="Eliminar módulo"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      {/* Video Lessons */}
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
                              key={lessonIdx}
                              className="p-4 rounded-xl bg-slate-950/90 border border-slate-800 grid grid-cols-1 md:grid-cols-12 gap-3 items-center"
                            >
                              {/* Title */}
                              <div className="md:col-span-4 space-y-1">
                                <div className="flex items-center gap-2">
                                  <span className="text-xs font-bold text-slate-500">{lessonIdx + 1}.</span>
                                  <input
                                    type="text"
                                    required
                                    value={lesson.title}
                                    onChange={(e) => updateLesson(modIdx, lessonIdx, 'title', e.target.value)}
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
                                  onChange={(e) => updateLesson(modIdx, lessonIdx, 'videoUrl', e.target.value)}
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
                                  onChange={(e) => updateLesson(modIdx, lessonIdx, 'durationSeconds', e.target.value)}
                                  placeholder="Segundos"
                                  className="w-full px-2.5 py-1 bg-slate-900 border border-slate-700/80 rounded-lg text-xs text-slate-300"
                                />
                              </div>

                              {/* Preview Toggle & Delete */}
                              <div className="md:col-span-2 flex items-center justify-between gap-2">
                                <label className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-300 cursor-pointer">
                                  <input
                                    type="checkbox"
                                    checked={lesson.isFreePreview}
                                    onChange={(e) => updateLesson(modIdx, lessonIdx, 'isFreePreview', e.target.checked)}
                                    className="w-3.5 h-3.5 text-emerald-500 rounded bg-slate-900 border-slate-700"
                                  />
                                  <span className={lesson.isFreePreview ? 'text-emerald-400' : 'text-slate-500'}>
                                    {lesson.isFreePreview ? 'Gratis' : 'VIP'}
                                  </span>
                                </label>

                                <button
                                  type="button"
                                  onClick={() => removeLesson(modIdx, lessonIdx)}
                                  className="p-1 text-slate-500 hover:text-red-400 transition-colors cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          ))
                        )}
                      </div>

                      {/* Downloadable Resources */}
                      <div className="space-y-3 pl-4 border-l-2 border-indigo-500/40">
                        <h4 className="text-xs font-bold text-indigo-300 uppercase tracking-wider flex items-center gap-1.5">
                          <Paperclip className="w-3.5 h-3.5" />
                          <span>Material Descargable (PDF / Word / ZIP)</span>
                        </h4>

                        {(!mod.resources || mod.resources.length === 0) ? (
                          <div className="p-3 rounded-xl bg-slate-950/40 border border-dashed border-slate-800/80 text-center text-xs text-slate-500">
                            No hay archivos adjuntos en este módulo. Haz clic en "Adjuntar PDF / Word".
                          </div>
                        ) : (
                          mod.resources.map((res, resIdx) => (
                            <div
                              key={resIdx}
                              className="p-3 rounded-xl bg-slate-950/80 border border-indigo-500/20 grid grid-cols-1 md:grid-cols-12 gap-3 items-center"
                            >
                              {/* Title */}
                              <div className="md:col-span-5 flex items-center gap-2">
                                <FileText className="w-4 h-4 shrink-0 text-indigo-400" />
                                <input
                                  type="text"
                                  required
                                  value={res.title}
                                  onChange={(e) => updateResource(modIdx, resIdx, 'title', e.target.value)}
                                  placeholder="Ej. Guía de Arquitectura.pdf"
                                  className="w-full px-2.5 py-1 bg-slate-900 border border-slate-700/80 rounded-lg text-xs text-white"
                                />
                              </div>

                              {/* File URL */}
                              <div className="md:col-span-4">
                                <input
                                  type="url"
                                  required
                                  value={res.fileUrl}
                                  onChange={(e) => updateResource(modIdx, resIdx, 'fileUrl', e.target.value)}
                                  placeholder="URL del archivo (PDF / DOCX / Drive)"
                                  className="w-full px-2.5 py-1 bg-slate-900 border border-slate-700/80 rounded-lg text-xs text-slate-300"
                                />
                              </div>

                              {/* File Type */}
                              <div className="md:col-span-2">
                                <select
                                  value={res.fileType}
                                  onChange={(e) => updateResource(modIdx, resIdx, 'fileType', e.target.value as any)}
                                  className="w-full px-2 py-1 bg-slate-900 border border-slate-700/80 rounded-lg text-xs text-slate-200"
                                >
                                  <option value="pdf">📄 PDF</option>
                                  <option value="word">📝 Word</option>
                                  <option value="zip">📦 ZIP / Código</option>
                                  <option value="link">🔗 Enlace</option>
                                </select>
                              </div>

                              {/* Delete */}
                              <div className="md:col-span-1 flex justify-end">
                                <button
                                  type="button"
                                  onClick={() => removeResource(modIdx, resIdx)}
                                  className="p-1 text-slate-500 hover:text-red-400 transition-colors cursor-pointer"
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

              {/* Submit Buttons */}
              <div className="flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setViewMode('list');
                    fetchCourses();
                  }}
                  className="px-6 py-3.5 rounded-xl font-bold text-slate-300 bg-slate-800 hover:bg-slate-700 border border-slate-700 transition-colors cursor-pointer text-xs"
                >
                  Cancelar
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="px-8 py-3.5 rounded-xl font-bold text-white bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 shadow-xl shadow-brand-500/25 transition-all flex items-center gap-2 disabled:opacity-50 cursor-pointer text-xs"
                >
                  {saving ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Guardando Cambios del Curso...</span>
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4" />
                      <span>{editingCourseId ? 'Guardar Cambios del Curso' : 'Crear y Publicar Curso'}</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      )}
    </div>
  );
};
