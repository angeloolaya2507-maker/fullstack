/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Course, StudyPlanItem } from "../types";
import { Check, CheckSquare, Square, Award, PlayCircle, BarChart3, Plus, Trash2 } from "lucide-react";

interface PlannerViewProps {
  registeredCourses: Course[];
  plannerItems: StudyPlanItem[];
  onToggleItem: (id: string) => void;
  onAddItem: (courseId: string, objective: string, estimatedTime: string) => void;
  onRemoveItem: (id: string) => void;
}

export default function PlannerView({
  registeredCourses,
  plannerItems,
  onToggleItem,
  onAddItem,
  onRemoveItem,
}: PlannerViewProps) {
  const [newObjective, setNewObjective] = useState("");
  const [selectedCourseId, setSelectedCourseId] = useState("");
  const [estimatedHours, setEstimatedHours] = useState("2");

  const completedCount = plannerItems.filter((item) => item.completed).length;
  const totalCount = plannerItems.length;
  const progressPercent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newObjective.trim() || !selectedCourseId) return;

    onAddItem(selectedCourseId, newObjective, `${estimatedHours} horas`);
    setNewObjective("");
    // Reajustar por defecto
    setEstimatedHours("2");
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 flex flex-col gap-6">
      {/* Cabecera Planner */}
      <div className="border-b border-slate-150 pb-4 flex flex-col md:flex-row md:justify-between md:items-center gap-4">
        <div>
          <div className="flex items-center gap-2 text-[11px] font-mono font-medium text-emerald-600 uppercase tracking-widest mb-1">
            <CheckSquare className="w-3.5 h-3.5" />
            <span>Planificador & Cronograma</span>
          </div>
          <h2 className="text-xl font-sans font-bold text-slate-800 leading-tight">
            Agenda de Metas Semanales
          </h2>
          <p className="text-slate-500 text-xs mt-1">
            Revisa tus compromisos de estudio y mantén tus asignaturas al día.
          </p>
        </div>

        {/* Indicador de progreso de metas */}
        <div className="bg-slate-50 border border-slate-150 rounded-xl p-3 flex items-center gap-3 shrink-0">
          <div className="relative flex items-center justify-center">
            {/* Anillo de progreso SVG */}
            <svg className="w-12 h-12 transform -rotate-90">
              <circle
                cx="24"
                cy="24"
                r="18"
                className="stroke-slate-200 fill-transparent"
                strokeWidth="4"
              />
              <circle
                cx="24"
                cy="24"
                r="18"
                className="stroke-emerald-500 fill-transparent transition-all duration-500"
                strokeWidth="4"
                strokeDasharray={`${2 * Math.PI * 18}`}
                strokeDashoffset={`${2 * Math.PI * 18 * (1 - progressPercent / 100)}`}
              />
            </svg>
            <span className="absolute text-xs font-mono font-bold text-emerald-600">
              {progressPercent}%
            </span>
          </div>
          <div className="flex flex-col text-left">
            <span className="text-[10px] text-slate-400 uppercase tracking-wider font-medium">Progreso</span>
            <span className="text-slate-750 font-sans font-bold text-sm">
              {completedCount} / {totalCount} Metas
            </span>
          </div>
        </div>
      </div>

      {registeredCourses.length === 0 ? (
        <div className="p-8 text-center border border-dashed border-slate-200 rounded-2xl flex flex-col items-center justify-center bg-slate-50/50">
          <span className="text-slate-400 text-2xl mb-2">📚</span>
          <h3 className="font-sans font-semibold text-slate-750 text-sm mb-1">Sin materias registradas</h3>
          <p className="text-slate-500 text-xs max-w-sm mb-4">
            Matricúlate en algún curso en el catálogo de materias para empezar a organizar tu planificador de estudio de forma guiada.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Formulario de Nueva Meta */}
          <div className="lg:col-span-4 bg-slate-50 rounded-2xl p-5 border border-slate-105 flex flex-col gap-4">
            <h3 className="text-slate-800 text-sm font-semibold font-sans flex items-center gap-2">
              <Plus className="w-4 h-4 text-indigo-600" />
              Nueva Meta de Repaso
            </h3>
            <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
              {/* Asignatura */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] text-slate-450 uppercase tracking-wider font-semibold font-mono">
                  Materia correspondiente
                </label>
                <select
                  id="select-planner-course"
                  value={selectedCourseId}
                  onChange={(e) => setSelectedCourseId(e.target.value)}
                  className="bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                  required
                >
                  <option value="">Seleccione materia...</option>
                  {registeredCourses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.code})
                    </option>
                  ))}
                </select>
              </div>

              {/* Meta */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] text-slate-450 uppercase tracking-wider font-semibold font-mono">
                  ¿Cuál es el objetivo de estudio?
                </label>
                <textarea
                  id="input-planner-objective"
                  value={newObjective}
                  onChange={(e) => setNewObjective(e.target.value)}
                  placeholder="Ej: Resolver ejercicios de multiplicación de matrices..."
                  rows={3}
                  className="bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 resize-none"
                  required
                />
              </div>

              {/* Horas Recomendadas */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] text-slate-450 uppercase tracking-wider font-semibold font-mono">
                  Tiempo Estimado ({estimatedHours} horas)
                </label>
                <input
                  type="range"
                  min="1"
                  max="12"
                  value={estimatedHours}
                  onChange={(e) => setEstimatedHours(e.target.value)}
                  className="accent-indigo-600 h-1.5 bg-slate-200 rounded-lg cursor-pointer"
                />
              </div>

              <button
                type="submit"
                id="btn-add-planner-item"
                className="w-full bg-indigo-600 text-white font-medium text-xs py-2.5 rounded-xl hover:bg-indigo-700 transition-all duration-200 active:scale-[0.99] flex items-center justify-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                Añadir al Horario
              </button>
            </form>
          </div>

          {/* Listado de Metas */}
          <div className="lg:col-span-8 flex flex-col gap-3">
            <h3 className="text-slate-800 text-sm font-semibold font-sans flex items-center gap-2">
              <BarChart3 className="w-4.5 h-4.5 text-indigo-600" />
              Lista de Metas y Objetivos Activos
            </h3>

            {plannerItems.length === 0 ? (
              <div className="p-8 text-center border border-dashed border-slate-200 rounded-2xl bg-white flex flex-col items-center justify-center">
                <p className="text-slate-400 text-xs text-center">
                  Aún no hay metas programadas en este ciclo de estudio. Registre actividades en el panel de la izquierda.
                </p>
              </div>
            ) : (
              <div className="flex flex-col gap-2 max-h-[380px] overflow-y-auto pr-1">
                {plannerItems.map((item) => (
                  <div
                    key={item.id}
                    className={`p-3.5 rounded-xl border flex items-center justify-between gap-3 transition-all duration-200 ${
                      item.completed
                        ? "border-emerald-100 bg-emerald-50/20"
                        : "border-slate-100 bg-white hover:border-slate-200"
                    }`}
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      {/* Checkbox de meta */}
                      <button
                        onClick={() => onToggleItem(item.id)}
                        className={`mt-0.5 shrink-0 transition-all ${
                          item.completed ? "text-emerald-500" : "text-slate-400 hover:text-slate-600"
                        }`}
                      >
                        {item.completed ? (
                          <CheckSquare className="w-5 h-5" />
                        ) : (
                          <Square className="w-5 h-5" />
                        )}
                      </button>

                      {/* Descripción */}
                      <div className="min-w-0">
                        <span className="text-[10px] font-mono text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-md font-medium uppercase mr-2">
                          {item.courseName}
                        </span>
                        <span className="text-[10px] text-slate-400 uppercase font-mono tracking-wider font-semibold">
                          Semana {item.week}
                        </span>
                        <p
                          className={`text-xs mt-1 leading-snug font-medium text-slate-750 break-words ${
                            item.completed ? "line-through text-slate-400" : ""
                          }`}
                        >
                          {item.objective}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-[10px] font-mono font-medium px-2 py-1 rounded bg-slate-100 text-slate-500">
                        ⏱️ {item.estimatedTime}
                      </span>
                      <button
                        onClick={() => onRemoveItem(item.id)}
                        className="text-slate-300 hover:text-rose-500 p-1 rounded-md hover:bg-rose-50/50 transition-colors"
                        title="Eliminar tarea"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
