/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useRef, useEffect } from "react";
import { Course, ChatMessage } from "../types";
import { Send, Bot, User, Sparkles, RefreshCw, AlertCircle, HelpCircle } from "lucide-react";

interface AssistantChatProps {
  registeredCourses: Course[];
}

export default function AssistantChat({ registeredCourses }: AssistantChatProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      sender: "assistant",
      text: "👋 ¡Hola! Soy tu **Tutor y Asistente Académico Universitario**. Puedo diseñar un plan de estudio semanal, resolver dudas conceptuales de tus cursos, sugerir temas de repaso para exámenes, o aconsejarte sobre gestión del tiempo. ¿En qué puedo apoyarte hoy?",
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    },
  ]);
  const [inputText, setInputText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto scroll al último mensaje
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  // Enviar mensaje al backend
  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || loading) return;

    // Crear mensaje del usuario
    const userMsg: ChatMessage = {
      sender: "user",
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText("");
    setLoading(true);
    setError(null);

    try {
      const selectedIds = registeredCourses.map((c) => c.id);
      
      const response = await fetch("/api/assistant", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: textToSend,
          selectedCourses: selectedIds,
        }),
      });

      if (!response.ok) {
        throw new Error("No se pudo obtener la respuesta del servidor académico.");
      }

      const data = await response.json();
      
      const assistantMsg: ChatMessage = {
        sender: "assistant",
        text: data.text || "No obtuve una respuesta estructurada.",
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };

      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err: any) {
      setError(err.message || "Error al conectar con la API de IA en el backend.");
      // Añadir mensaje de error al chat de forma elegante
      setMessages((prev) => [
        ...prev,
        {
          sender: "assistant",
          text: "⚠️ **Error del Sistema**: No se pudo establecer conexión con el tutor académico de Express. Asegúrese de que el servidor Express esté activo en el backend.",
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  // Chips de preguntas sugeridas
  const suggestionChips = [
    { label: "📅 Crear horario de estudio semanal", prompt: "Ayúdame a diseñar un plan de horario semanal ordenado para organizar mi tiempo con este conjunto de asignaturas matriculadas de forma que no me sature. Dame horas estimadas y temas clave." },
    { label: "🧮 Tips para Calculus", prompt: "¿Cuáles son las habilidades esenciales y mejores prácticas para salir bien en un examen de Cálculo Multivariable, específicamente integrales triples y teoremas vectoriales?" },
    { label: "💻 Scrum vs Waterfall en Ingeniería", prompt: "Explícame de manera simplificada pero con tecnicismos universitarios la diferencia entre metodologías ágiles como Scrum y el ciclo de cascada tradicional en Ingeniería de Software." },
    { label: "🎓 Consejos para proyectos finales", prompt: "¿Cómo estructurar eficazmente el avance de mi proyecto semestral integrador (por ejemplo, para bases de datos o software) de manera incremental y ordenada?" },
  ];

  // Función de apoyo para renderizar texto básico con negritas simples
  const renderMessageText = (text: string) => {
    // Reemplaza marcas de negrita comunes
    const parts = text.split(/(\*\*.*?\*\*)/g);
    return parts.map((part, index) => {
      if (part.startsWith("**") && part.endsWith("**")) {
        return <strong key={index} className="font-bold text-slate-800">{part.slice(2, -2)}</strong>;
      }
      // Reemplazar saltos de línea simples
      const lines = part.split("\n");
      return lines.map((line, lIdx) => (
        <span key={`${index}-${lIdx}`}>
          {line}
          {lIdx < lines.length - 1 && <br />}
        </span>
      ));
    });
  };

  return (
    <div className="bg-slate-50 rounded-2xl border border-slate-150 p-5 flex flex-col gap-4 h-[580px] justify-between shadow-xs">
      {/* Cabecera Chat */}
      <div className="flex items-center justify-between border-b border-slate-200 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center text-white">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-sans font-semibold text-slate-800 text-sm flex items-center gap-1.5">
              Consejero IA Universitario
              <Sparkles className="w-3.5 h-3.5 text-indigo-500 animate-pulse" />
            </h3>
            <span className="text-[10px] text-green-600 font-mono flex items-center gap-1 font-medium">
              <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-ping" />
              Tutor en Línea (Consumiendo API)
            </span>
          </div>
        </div>

        {/* Cursos matriculados contador */}
        <div className="text-[11px] bg-indigo-50 text-indigo-700 px-2.5 py-1 rounded-full font-medium border border-indigo-100">
          Matrícula: {registeredCourses.length} Asigs.
        </div>
      </div>

      {/* Caja de mensajes */}
      <div className="flex-1 overflow-y-auto pr-1 flex flex-col gap-3.5 pt-2 custom-scrollbar">
        {messages.map((msg, i) => (
          <div
            key={i}
            className={`flex gap-3 max-w-[85%] ${
              msg.sender === "user" ? "self-end flex-row-reverse" : "self-start"
            }`}
          >
            {/* Avatar */}
            <div
              className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs shrink-0 ${
                msg.sender === "user" ? "bg-slate-200 text-slate-750" : "bg-indigo-100 text-indigo-700"
              }`}
            >
              {msg.sender === "user" ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
            </div>

            {/* Burbuja */}
            <div
              className={`p-3.5 rounded-2xl text-xs leading-relaxed ${
                msg.sender === "user"
                  ? "bg-slate-750 text-white rounded-tr-none shadow-sm"
                  : "bg-white text-slate-650 border border-slate-150 rounded-tl-none shadow-xs"
              }`}
            >
              <div className="prose whitespace-pre-wrap">{renderMessageText(msg.text)}</div>
              <span className={`block text-[9px] mt-1.5 text-right ${msg.sender === "user" ? "text-slate-350" : "text-slate-400"}`}>
                {msg.timestamp}
              </span>
            </div>
          </div>
        ))}

        {/* Indicador de escribiendo */}
        {loading && (
          <div className="flex gap-3 self-start max-w-[80%]">
            <div className="w-7 h-7 rounded-lg bg-indigo-100 text-indigo-700 flex items-center justify-center text-xs shrink-0 animate-pulse">
              <Bot className="w-4 h-4" />
            </div>
            <div className="p-3.5 rounded-2xl bg-white border border-slate-150 rounded-tl-none text-xs text-slate-500 flex items-center gap-2">
              <RefreshCw className="w-3.5 h-3.5 animate-spin text-indigo-600" />
              <span>Conectando con el servidor...</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Sugerencias de prompt sutiles en la parte inferior */}
      {messages.length === 1 && !loading && (
        <div className="flex flex-col gap-1.5 pt-1.5 border-t border-slate-250/20">
          <span className="text-[10px] text-slate-400 font-mono tracking-wider font-semibold uppercase flex items-center gap-1">
            <HelpCircle className="w-3.5 h-3.5" /> ¿No sabes qué preguntar? Prueba un atajo académico:
          </span>
          <div className="flex gap-2 overflow-x-auto pb-1.5 scrollbar-thin max-w-full">
            {suggestionChips.map((chip, i) => (
              <button
                key={i}
                onClick={() => handleSendMessage(chip.prompt)}
                className="shrink-0 text-[10px] bg-white border border-slate-200 text-slate-600 px-3 py-1.5 rounded-full hover:border-indigo-600 hover:text-indigo-600 hover:bg-indigo-50/20 transition-all font-medium"
              >
                {chip.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input de envío de mensajes */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (inputText.trim()) {
            handleSendMessage(inputText);
          }
        }}
        className="flex gap-2 bg-white border border-slate-200 rounded-xl p-1.5 focus-within:ring-2 focus-within:ring-indigo-500/10 focus-within:border-indigo-500 transition-all"
      >
        <input
          type="text"
          id="input-assistant-message"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="Escribe tu consulta o pide un plan semanal..."
          className="flex-1 bg-transparent border-0 text-xs text-slate-705 px-2.5 focus:outline-none focus:ring-0 placeholder-slate-400 py-1.5"
          disabled={loading}
        />
        <button
          type="submit"
          id="btn-send-assistant-message"
          disabled={loading || !inputText.trim()}
          className="bg-indigo-600 text-white w-8 h-8 rounded-lg hover:bg-indigo-700 transition-all duration-200 active:scale-[0.98] flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}
