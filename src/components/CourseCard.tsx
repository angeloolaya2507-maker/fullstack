/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { Course } from "../types";
import { BookOpen, Award, User, Layers } from "lucide-react";

interface CourseCardProps {
  course: Course;
  isSelected: boolean;
  onSelect: () => void;
  isRegistered: boolean;
  onToggleRegister: () => void;
  key?: any;
}

export default function CourseCard({
  course,
  isSelected,
  onSelect,
  isRegistered,
  onToggleRegister,
}: CourseCardProps) {
  // Cambiar el color del borde y badge según la categoría/departamento
  const getDeptColor = (dept: string) => {
    switch (dept) {
      case "Ciencias de la Computación":
        return "bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950 dark:text-indigo-200";
      case "Colegio de Matemáticas":
        return "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950 dark:text-emerald-200";
      case "Sistemas de Información":
        return "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950 dark:text-amber-200";
      default:
        return "bg-slate-50 text-slate-750 border-slate-200 dark:bg-slate-900 dark:text-slate-200";
    }
  };

  return (
    <div
      id={`course-card-${course.id}`}
      onClick={onSelect}
      className={`p-5 rounded-2xl border transition-all duration-300 cursor-pointer overflow-hidden relative flex flex-col justify-between ${
        isSelected
          ? "border-indigo-600 bg-white shadow-md ring-2 ring-indigo-500/20"
          : "border-slate-200 bg-slate-50/50 hover:bg-white hover:border-slate-300 hover:shadow-sm"
      }`}
    >
      <div>
        {/* Cabecera del Curso */}
        <div className="flex justify-between items-start gap-2 mb-3">
          <span className="text-[11px] font-mono font-medium uppercase tracking-wider text-slate-400">
            {course.code}
          </span>
          <span className={`text-[11px] px-2.5 py-1 rounded-full font-medium border ${getDeptColor(course.department)}`}>
            {course.department}
          </span>
        </div>

        {/* Nombre */}
        <h3 className="font-sans font-semibold text-slate-800 text-lg leading-snug tracking-tight mb-2">
          {course.name}
        </h3>

        {/* Descripción Breve */}
        <p className="text-slate-500 text-xs line-clamp-2 mb-4">
          {course.description}
        </p>

        {/* Metadatos */}
        <div className="grid grid-cols-2 gap-y-2 gap-x-1 border-t border-slate-100 pt-3 text-[11px] text-slate-500">
          <div className="flex items-center gap-1.5">
            <Award className="w-3.5 h-3.5 text-indigo-500" />
            <span>{course.credits} Créditos</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-indigo-500" />
            <span>{course.semester}</span>
          </div>
          <div className="flex items-center gap-1.5 col-span-2">
            <User className="w-3.5 h-3.5 text-slate-400" />
            <span className="truncate">Prof: {course.instructor}</span>
          </div>
        </div>
      </div>

      {/* Botón de Selección / Matrícula */}
      <div className="mt-4 pt-3 flex items-center justify-between border-t border-dashed border-slate-100">
        <span className="text-[10px] text-slate-450 uppercase tracking-widest font-mono">
          {isSelected ? "📋 Viendo Sílabo" : "👀 Ver detalles"}
        </span>
        <button
          id={`btn-register-${course.id}`}
          onClick={(e) => {
            e.stopPropagation();
            onToggleRegister();
          }}
          className={`text-xs px-3 py-1.5 rounded-lg font-medium transition-all duration-200 ${
            isRegistered
              ? "bg-indigo-600 text-white hover:bg-indigo-700"
              : "bg-slate-200 text-slate-750 hover:bg-slate-300"
          }`}
        >
          {isRegistered ? "Matriculado" : "Matricularse"}
        </button>
      </div>

      {/* Indicador de registro lateral sutil */}
      {isRegistered && (
        <div className="absolute top-0 right-0 w-1.5 h-full bg-indigo-600" />
      )}
    </div>
  );
}
