/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from "react";
import { Course, Syllabus } from "../types";
import { BookOpen, Calendar, Star, FileText, CheckCircle2, RefreshCw } from "lucide-react";

interface SyllabusViewProps {
  course: Course;
}

export default function SyllabusView({ course }: SyllabusViewProps) {
  const [syllabus, setSyllabus] = useState<Syllabus | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Cargar datos del sílabo desde el servidor Express
  useEffect(() => {
    let active = true;
    const fetchSyllabus = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await fetch(`/api/courses/${course.id}/syllabus`);
        if (!response.ok) {
          throw new Error("No se pudo obtener el sílabo desde el servidor backend.");
        }
        const data = await response.json();
        if (active) {
          setSyllabus(data.syllabus);
        }
      } catch (err: any) {
        if (active) {
          setError(err.message || "Error al conectar con la API.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchSyllabus();

    return () => {
      active = false;
    };
  }, [course]);

  if (loading) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-8 flex flex-col items-center justify-center min-h-[300px]">
        <RefreshCw className="w-8 h-8 text-indigo-600 animate-spin mb-3" />
        <p className="text-slate-500 font-sans text-sm font-medium">
          Cargando sílabo oficial desde la API del servidor...
        </p>
      </div>
    );
  }

  if (error || !syllabus) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-8 flex flex-col items-center justify-center text-center min-h-[300px]">
        <p className="text-rose-500 text-sm font-medium mb-4">
          ⚠️ {error || "No se cargaron los detalles del sílabo."}
        </p>
        <p className="text-slate-550 text-xs max-w-md">
          Asegúrese de que el servidor Express esté encendido en la máquina universitaria.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 flex flex-col gap-6">
      {/* Cabecera Sílabo */}
      <div className="border-b border-slate-150 pb-4">
        <div className="flex items-center gap-2 text-[11px] font-mono font-medium text-indigo-600 uppercase tracking-widest mb-1">
          <BookOpen className="w-3.5 h-3.5" />
          <span>Plan Curricular & Evaluación</span>
        </div>
        <h2 className="text-xl font-sans font-bold text-slate-800 leading-tight">
          Programa Académico Oficial
        </h2>
        <p className="text-slate-500 text-xs mt-1">
           Plan de estudio oficial para la asignatura <strong className="text-slate-700 font-semibold">{course.name}</strong> ({course.code}).
        </p>
      </div>

      {/* Contenido dividido en columnas */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Contenido Temático */}
        <div className="md:col-span-7 flex flex-col gap-4">
          <h3 className="font-sans font-semibold text-slate-800 text-sm flex items-center gap-2">
            <Calendar className="w-4.5 h-4.5 text-indigo-600" />
            Estructura de Unidades Semanales
          </h3>
          
          <div className="flex flex-col gap-3">
            {syllabus.outline.map((topic, i) => (
              <div
                key={i}
                className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs text-slate-600 leading-relaxed"
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                <span>{topic}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Criterios de Evaluación y Bibliografía */}
        <div className="md:col-span-5 flex flex-col gap-6">
          {/* Criterios de Evaluación */}
          <div className="bg-slate-50/60 rounded-xl p-5 border border-slate-100 flex flex-col gap-4">
            <h3 className="font-sans font-semibold text-slate-800 text-sm flex items-center gap-2">
              <Star className="w-4.5 h-4.5 text-indigo-600" />
              Distribución de Calificaciones
            </h3>

            {/* Gráficos horizontales para evaluación */}
            <div className="flex flex-col gap-3">
              {/* Exámenes */}
              <div className="flex flex-col gap-1.5">
                <div className="flex justify-between text-xs font-medium text-slate-700">
                  <span>Exámenes Parciales</span>
                  <span className="font-mono text-indigo-600">{syllabus.gradingPolicy.exams}%</span>
                </div>
                <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                  <div
                    className="bg-indigo-600 h-full rounded-full transition-all duration-500"
                    style={{ width: `${syllabus.gradingPolicy.exams}%` }}
                  />
                </div>
              </div>

              {/* Tareas */}
              <div className="flex flex-col gap-1.5">
                <div className="flex justify-between text-xs font-medium text-slate-700">
                  <span>Trabajos y Talleres</span>
                  <span className="font-mono text-indigo-600">{syllabus.gradingPolicy.tasks}%</span>
                </div>
                <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                  <div
                    className="bg-sky-500 h-full rounded-full transition-all duration-500"
                    style={{ width: `${syllabus.gradingPolicy.tasks}%` }}
                  />
                </div>
              </div>

              {/* Proyecto */}
              <div className="flex flex-col gap-1.5">
                <div className="flex justify-between text-xs font-medium text-slate-700">
                  <span>Proyecto Integrador</span>
                  <span className="font-mono text-indigo-600">{syllabus.gradingPolicy.project}%</span>
                </div>
                <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                  <div
                    className="bg-emerald-500 h-full rounded-full transition-all duration-500"
                    style={{ width: `${syllabus.gradingPolicy.project}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="text-[11px] text-slate-500 text-center border-t border-slate-200/50 pt-2.5 mt-1">
              Esfuerzo estimado: <strong className="text-slate-700">{syllabus.recommendedHoursPerWeek} horas</strong> semanales.
            </div>
          </div>

          {/* Bibliografía */}
          <div className="flex flex-col gap-3">
            <h3 className="font-sans font-semibold text-slate-800 text-sm flex items-center gap-2">
              <FileText className="w-4.5 h-4.5 text-indigo-600" />
              Lectura y Bibliografía Recomendada
            </h3>
            <div className="flex flex-col gap-2">
              {syllabus.bibliography.map((book, idx) => (
                <div
                  key={idx}
                  className="p-3 border border-slate-100 rounded-xl bg-white text-[11px] text-slate-500 italic flex items-center gap-2 hover:border-slate-200 hover:shadow-xs"
                >
                  <div className="w-1.5 h-1.5 rounded-full bg-slate-300" />
                  <span>{book}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
