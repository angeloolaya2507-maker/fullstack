/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from "react";
import { Course, StudyPlanItem } from "./types";
import CourseCard from "./components/CourseCard";
import SyllabusView from "./components/SyllabusView";
import PlannerView from "./components/PlannerView";
import AssistantChat from "./components/AssistantChat";
import DeployGuide from "./components/DeployGuide";

import {
  GraduationCap,
  Sparkles,
  Compass,
  Calendar,
  Bot,
  RefreshCw,
  Award,
  BookOpen,
  Layers,
  HelpCircle
} from "lucide-react";

export default function App() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [registeredCourses, setRegisteredCourses] = useState<Course[]>([]);
  const [activeTab, setActiveTab] = useState<"courses" | "planner" | "assistant">("courses");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Inicializar metas predeterminadas para que la aplicación muestre valor desde el primer uso
  const [plannerItems, setPlannerItems] = useState<StudyPlanItem[]>([
    {
      id: "d1",
      courseId: "ing-soft-1",
      courseName: "ING301",
      week: 1,
      objective: "Repasar el ciclo de vida de desarrollo de software clásico (cascada) y contrastarlo con metodologías ágiles Scrum.",
      estimatedTime: "3 horas",
      completed: false,
    },
    {
      id: "d2",
      courseId: "calc-multi",
      courseName: "MAT202",
      week: 2,
      objective: "Ejercicios de determinantes jacobianos y transformaciones de coordenadas cilíndricas.",
      estimatedTime: "4 horas",
      completed: true,
    },
    {
      id: "d3",
      courseId: "intro-ia",
      courseName: "IA450",
      week: 1,
      objective: "Configurar el entorno de desarrollo local con Python y Jupyter Notebooks para la unidad 1.",
      estimatedTime: "2 horas",
      completed: false,
    },
  ]);

  // Cargar lista de materias desde la API de Express
  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const response = await fetch("/api/courses");
        if (!response.ok) {
          throw new Error("No se pudo obtener la lista de asignaturas.");
        }
        const data = await response.json();
        setCourses(data.courses);
        
        // Seleccionar el primer curso por defecto para mostrar su sílabo
        if (data.courses && data.courses.length > 0) {
          setSelectedCourse(data.courses[0]);
          
          // Registrar automáticamente dos asignaturas de ejemplo para poblar el planner inicial
          const preRegistered = data.courses.filter(
            (c: Course) => c.id === "ing-soft-1" || c.id === "calc-multi" || c.id === "intro-ia"
          );
          setRegisteredCourses(preRegistered);
        }
      } catch (err: any) {
        setError(err.message || "Error al conectar con la API de Express.");
      } finally {
        setLoading(false);
      }
    };

    fetchCourses();
  }, []);

  // Matricular / Desmatricular materias
  const handleToggleRegister = (course: Course) => {
    const isEnrolled = registeredCourses.some((c) => c.id === course.id);
    if (isEnrolled) {
      // Remover
      setRegisteredCourses(registeredCourses.filter((c) => c.id !== course.id));
      // Remover también las metas asociadas al curso para mantener consistencia
      setPlannerItems(plannerItems.filter((item) => item.courseId !== course.id));
    } else {
      // Agregar
      setRegisteredCourses([...registeredCourses, course]);
      
      // Auto-generar una meta inicial para la materia recién matriculada
      const newAutoItem: StudyPlanItem = {
        id: `auto-${Date.now()}`,
        courseId: course.id,
        courseName: course.code,
        week: 1,
        objective: `Revisar lecturas fundamentales de la primera unidad: ${course.description.substring(0, 70)}...`,
        estimatedTime: "3 horas",
        completed: false,
      };
      setPlannerItems((prev) => [...prev, newAutoItem]);
    }
  };

  // Acciones sobre el planeador (Check / Uncheck / Add / Delete)
  const handleToggleItem = (id: string) => {
    setPlannerItems(
      plannerItems.map((item) => (item.id === id ? { ...item, completed: !item.completed } : item))
    );
  };

  const handleAddItem = (courseId: string, objective: string, estimatedTime: string) => {
    const matchedCourse = courses.find((c) => c.id === courseId);
    if (!matchedCourse) return;

    const newItem: StudyPlanItem = {
      id: `task-${Date.now()}`,
      courseId,
      courseName: matchedCourse.code,
      week: Math.ceil((plannerItems.length + 1) / 2), // autoincremental de semanas sutil
      objective,
      estimatedTime,
      completed: false,
    };

    setPlannerItems((prev) => [...prev, newItem]);
  };

  const handleRemoveItem = (id: string) => {
    setPlannerItems(plannerItems.filter((item) => item.id !== id));
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800 selection:bg-indigo-100 selection:text-indigo-900 pb-12">
      {/* Navbar Superior */}
      <header className="bg-white border-b border-slate-205 py-4 px-6 sticky top-0 z-50 shadow-xs">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          
          {/* Logo y Título */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-indigo-700 flex items-center justify-center text-white shadow-sm shadow-indigo-500/20">
              <GraduationCap className="w-5.5 h-5.5" />
            </div>
            <div>
              <h1 className="font-sans font-bold text-slate-800 text-lg tracking-tight leading-none">
                Planificador Universitario Full Stack
              </h1>
              <p className="text-slate-500 text-[11px] mt-1 font-medium">
                Arquitectura cliente-servidor para gestión de aprendizaje • Universidad de Ingeniería
              </p>
            </div>
          </div>

          {/* Menú de Navegación del Estudiante */}
          <nav className="flex bg-slate-100 p-1 rounded-xl border border-slate-200">
            <button
              onClick={() => setActiveTab("courses")}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === "courses"
                  ? "bg-white text-indigo-700 shadow-xs"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              <Compass className="w-3.5 h-3.5" />
              <span>Cursos & Sílabos</span>
            </button>
            <button
              id="tab-planner"
              onClick={() => setActiveTab("planner")}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === "planner"
                  ? "bg-white text-indigo-700 shadow-xs"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>Mi Cronograma ({plannerItems.length})</span>
            </button>
            <button
              id="tab-assistant"
              onClick={() => setActiveTab("assistant")}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === "assistant"
                  ? "bg-white text-indigo-700 shadow-xs"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              <Bot className="w-3.5 h-3.5" />
              <span>Tutor IA</span>
            </button>
          </nav>
        </div>
      </header>

      {/* Contenido Principal */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 flex flex-col gap-8">
        
        {/* Banner Informativo Consumo API */}
        <div className="bg-gradient-to-r from-slate-900 to-indigo-950 text-white rounded-3xl p-6 shadow-sm relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="relative z-10 max-w-xl">
            <span className="text-[10px] font-mono font-medium text-indigo-300 uppercase tracking-widest bg-indigo-500/10 px-2.5 py-1 rounded-full border border-indigo-400/20">
              CONSUMO DE APIS • EXPRESS BACKEND
            </span>
            <h2 className="text-xl md:text-2xl font-bold mt-3 tracking-tight text-white leading-tight">
              Portal Académico de Éxito Estudiantil
            </h2>
            <p className="text-slate-300 text-xs mt-1.5 leading-relaxed">
              Consumiendo endpoints nativos de Node.js que consultan bases de datos en memoria y se complementan con análisis cognitivo de Inteligencia Artificial para el autoaprendizaje.
            </p>
          </div>

          <div className="flex gap-4 items-center flex-wrap z-10 shrink-0">
            {/* Registro rápido stats */}
            <div className="bg-white/10 backdrop-blur-xs border border-white/10 rounded-2xl px-4 py-3 text-center min-w-[100px]">
              <span className="block text-[10px] text-indigo-200 uppercase font-mono tracking-wider">Cursos Disp.</span>
              <span className="font-bold text-white text-xl">{courses.length}</span>
            </div>
            <div className="bg-white/10 backdrop-blur-xs border border-white/10 rounded-2xl px-4 py-3 text-center min-w-[100px]">
              <span className="block text-[10px] text-indigo-200 uppercase font-mono tracking-wider">Matriculados</span>
              <span className="font-bold text-indigo-300 text-xl">{registeredCourses.length}</span>
            </div>
          </div>

          {/* Círculo decorativo futurista */}
          <div className="absolute -right-16 -top-16 w-48 h-48 rounded-full bg-indigo-500/10 blur-xl pointer-events-none" />
        </div>

        {/* Sección condicional basada en el Tab Activo */}
        {loading ? (
          <div className="p-16 flex flex-col items-center justify-center min-h-[350px]">
            <RefreshCw className="w-8 h-8 text-indigo-600 animate-spin mb-4" />
            <p className="text-slate-550 font-sans text-sm font-medium">
              Autenticando credenciales de estudiante y cargando data académica...
            </p>
          </div>
        ) : error ? (
          <div className="p-12 border border-rose-100 bg-rose-50/50 rounded-2xl text-center flex flex-col items-center justify-center">
            <span className="text-rose-500 text-3xl mb-2">⚠️</span>
            <h3 className="font-sans font-bold text-rose-700 text-base mb-1">Error de Enlace Servidor</h3>
            <p className="text-rose-600 text-xs max-w-sm mb-4">{error}</p>
            <p className="text-slate-500 text-xs">
              Por favor, confirma que puedes ejecutar <code className="bg-slate-200 px-1 py-0.5 rounded font-mono text-slate-750">npm run dev</code> para iniciar Express.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-8">
            
            {/* TABS 1: Cursos y Sílabos */}
            {activeTab === "courses" && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                
                {/* Panel catálogo lateral */}
                <div className="lg:col-span-5 flex flex-col gap-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-sans font-bold text-slate-850 text-sm flex items-center gap-2">
                       Asignaturas Disponibles ({courses.length})
                    </h3>
                    <span className="text-[11px] text-slate-450 uppercase font-mono">Quinto Ciclo</span>
                  </div>

                  <div className="flex flex-col gap-4 overflow-y-auto max-h-[580px] pr-1">
                    {courses.map((course) => (
                      <CourseCard
                        key={course.id}
                        course={course}
                        isSelected={selectedCourse?.id === course.id}
                        onSelect={() => setSelectedCourse(course)}
                        isRegistered={registeredCourses.some((c) => c.id === course.id)}
                        onToggleRegister={() => handleToggleRegister(course)}
                      />
                    ))}
                  </div>
                </div>

                {/* Panel detalle oficial */}
                <div className="lg:col-span-7">
                  {selectedCourse ? (
                    <SyllabusView course={selectedCourse} />
                  ) : (
                    <div className="h-[400px] border border-dashed border-slate-200 rounded-2xl flex flex-col items-center justify-center text-slate-400 bg-white">
                      <span>👀 Seleccione un curso del panel de la izquierda para ver su sílabo oficial</span>
                    </div>
                  )}
                </div>

              </div>
            )}

            {/* TABS 2: Planeador e Itinerario */}
            {activeTab === "planner" && (
              <PlannerView
                registeredCourses={registeredCourses}
                plannerItems={plannerItems}
                onToggleItem={handleToggleItem}
                onAddItem={handleAddItem}
                onRemoveItem={handleRemoveItem}
              />
            )}

            {/* TABS 3: Chat de Consulta de IA */}
            {activeTab === "assistant" && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-8">
                  <AssistantChat registeredCourses={registeredCourses} />
                </div>
                
                {/* Panel de contexto lateral */}
                <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-5 flex flex-col gap-4 h-full">
                  <h4 className="font-sans font-bold text-slate-800 text-sm flex items-center gap-1.5">
                    Contexto de Matricula Actual
                  </h4>
                  <p className="text-slate-500 text-xs">
                    El Tutor de Inteligencia Artificial tiene conocimiento de tus asignaturas inscritas para responder de forma personalizada:
                  </p>

                  {registeredCourses.length === 0 ? (
                    <div className="text-center p-6 border border-dashed border-slate-200 rounded-xl text-slate-400 text-[11px] bg-slate-50/50">
                      Sin materias matriculadas para análisis del agente.
                    </div>
                  ) : (
                    <div className="flex flex-col gap-3">
                      {registeredCourses.map((c) => (
                        <div key={c.id} className="p-3 bg-indigo-50/30 rounded-xl border border-indigo-100 flex justify-between items-center text-xs">
                          <div>
                            <p className="font-semibold text-indigo-900 leading-tight">{c.name}</p>
                            <span className="text-[10px] font-mono text-indigo-500">{c.code}</span>
                          </div>
                          <span className="text-[10px] bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded font-mono font-bold shrink-0 text-center">
                            {c.credits} Cr.
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                  <hr className="border-slate-200" />

                  {/* Buenas prácticas */}
                  <div className="flex flex-col gap-2">
                    <span className="text-[10px] font-mono uppercase tracking-widest text-slate-400 font-semibold">Consejos útiles:</span>
                    <ul className="list-disc pl-4 text-[11px] text-slate-500 flex flex-col gap-1.5 leading-relaxed">
                      <li>Pide que te formule un plan estructurado por horas o días.</li>
                      <li>Haz preguntas sobre conceptos técnicos del sílabo, como patrones de diseño o derivadas parciales.</li>
                      <li>Inscribe más asignaturas en la pestaña de cursos para ampliar los temas del plan de estudio unificado.</li>
                    </ul>
                  </div>
                </div>
              </div>
            )}

          </div>
        )}

        {/* Guía de Despliegue Técnica Collapsible en el footer */}
        <DeployGuide />
      </main>
    </div>
  );
}
