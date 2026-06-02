/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from "react";
import { Terminal, GitBranch, Server, Settings, ChevronDown, ChevronUp } from "lucide-react";

export default function DeployGuide() {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-between p-4 bg-slate-50 hover:bg-slate-100/70 transition-all font-sans font-semibold text-slate-750 text-sm"
      >
        <div className="flex items-center gap-2.5">
          <Terminal className="w-4.5 h-4.5 text-indigo-600" />
          <span>📖 Guía de Despliegue y Cambio de Puerto (Evitando Puerto 3000)</span>
        </div>
        {expanded ? <ChevronUp className="w-4 h-4 text-slate-500" /> : <ChevronDown className="w-4 h-4 text-slate-500" />}
      </button>

      {expanded && (
        <div className="p-5 border-t border-slate-100 flex flex-col gap-6 font-sans text-xs text-slate-600 leading-relaxed">
          {/* Introducción */}
          <div>
            <h4 className="font-semibold text-slate-800 text-sm mb-1.5 flex items-center gap-1.5">
              <Server className="w-4 h-4 text-indigo-500" /> Estructura Cliente-Servidor Real
            </h4>
            <p className="text-slate-500">
              Esta aplicación cuenta con un frontend construido en **React + Vite** y un backend en **Express (Node.js)** que consume la API de **Google Gemini** bajo seguridad del lado del servidor. Todo el proyecto se unifica en producción gracias al empaquetador **Esbuild**, compilando el backend a CommonJS para su despliegue seguro en un único contenedor.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Paso 1: Configurar otro puerto */}
            <div className="bg-slate-50 rounded-xl p-4 border border-slate-105">
              <h5 className="font-semibold text-slate-750 flex items-center gap-1.5 mb-2">
                <Settings className="w-4 h-4 text-amber-500" /> Cambio de Puerto Universitario
              </h5>
              <p className="mb-2.5 text-slate-500">
                Como las pautas académicas exigen no utilizar el puerto predeterminado **3000**, puedes cambiarlo fácilmente a **4000**, **5000** o **8080**:
              </p>
              <ol className="list-decimal pl-4 flex flex-col gap-1.5 text-slate-500 font-medium">
                <li>
                  Abre el archivo <code className="bg-slate-200 px-1 py-0.5 rounded font-mono text-[10px] text-slate-750">server.ts</code>.
                </li>
                <li>
                  Modifica la línea <code className="bg-slate-200 px-1 py-0.5 rounded font-mono text-[10px] text-slate-750">const PORT = process.env.PORT || "3000";</code> reemplazándola por tu puerto (ej: <code className="text-indigo-600">"5000"</code>).
                </li>
                <li>
                  Sube el archivo a GitLab o GitHub. El servidor Express se conectará y escuchará automáticamente en ese puerto alternativo al desplegarlo.
                </li>
              </ol>
            </div>

            {/* Paso 2: Pasos para GitHub */}
            <div className="bg-slate-50 rounded-xl p-4 border border-slate-105">
              <h5 className="font-semibold text-slate-750 flex items-center gap-1.5 mb-2">
                <GitBranch className="w-4 h-4 text-indigo-500" /> Subir y Publicar en GitHub
              </h5>
              <p className="mb-2.5 text-slate-500">
                Sigue la siguiente secuencia estándar en la terminal de tu máquina para subir este proyecto limpio:
              </p>
              <pre className="bg-slate-750 text-white p-3 rounded-lg font-mono text-[10px] leading-relaxed select-all">
{`# 1. Inicializar repositorio local
git init

# 2. Agregar origen remoto de GitHub
git remote add origin https://github.com/tu-usuario/nombre-repositorio.git

# 3. Guardar cambios y subir a tu rama main
git add .
git commit -m "feat: implementacion fullstack con puerto configurable"
git branch -M main
git push -u origin main`}
              </pre>
            </div>
          </div>

          {/* Ejecución en Local */}
          <div>
            <h4 className="font-semibold text-slate-800 text-sm mb-2">💻 Comandos para Ejecutar el Servidor Universitario en Local</h4>
            <div className="bg-slate-750 text-white rounded-lg p-4 font-mono text-[10px] leading-relaxed flex flex-col gap-2.5 select-all">
              <div>
                <span className="text-emerald-400"># Instalar todas las dependencias</span>
                <br />
                <span className="text-slate-350">npm install</span>
              </div>
              <div>
                <span className="text-emerald-400"># Configurar llave de IA en variables de entorno (Opcional)</span>
                <br />
                <span className="text-slate-350">export GEMINI_API_KEY="AIzaSy..."</span>
              </div>
              <div>
                <span className="text-emerald-400"># Correr en modo de Desarrollo Full Stack (Express + Vite)</span>
                <br />
                <span className="text-slate-350">npm run dev</span>
              </div>
              <div>
                <span className="text-emerald-400"># Compilar y empaquetar para Producción / Despliegue</span>
                <br />
                <span className="text-slate-350">npm run build</span>
              </div>
              <div>
                <span className="text-emerald-400"># Iniciar servidor unificado en el puerto elegido</span>
                <br />
                <span className="text-slate-350">npm start</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
