import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

// Cargar variables de entorno
dotenv.config();

const app = express();
app.use(express.json());

// Permitir cambiar el puerto según su red universitaria (por ejemplo, PORT=4000)
// Nota: En nuestro entorno de pruebas e integración, este puerto se mantiene en 3000 para el correcto ruteo.
const PORT = process.env.PORT || "5050";

// Base de Datos Académica Completa en Memoria
const courses = [
  {
    id: "ing-soft-1",
    code: "ING301",
    name: "Ingeniería de Software I",
    department: "Ciencias de la Computación",
    credits: 4,
    semester: "Quinto Semestre",
    instructor: "Dra. Elisa Martínez",
    description: "Principios, de metodologías de desarrollo de software tradicionales y ágiles (Scrum, Kanban). Análisis de requerimientos, diseño arquitectónico y modelado UML."
  },
  {
    id: "calc-multi",
    code: "MAT202",
    name: "Cálculo Multivariable",
    department: "Colegio de Matemáticas",
    credits: 5,
    semester: "Tercer Semestre",
    instructor: "Dr. Carlos Rodríguez",
    description: "Cálculo diferencial e integral para funciones de varias variables. Vectores, gradientes, integrales de línea y teoremas integrales clásicos (Green, Stokes, Gauss)."
  },
  {
    id: "intro-ia",
    code: "IA450",
    name: "Introducción a la Inteligencia Artificial",
    department: "Ciencias de la Computación",
    credits: 4,
    semester: "Séptimo Semestre",
    instructor: "MSc. Sofía Varela",
    description: "Conceptos fundamentales de machine learning, búsqueda heurística, sistemas expertos, redes neuronales básicas y ética aplicada en implementaciones de IA."
  },
  {
    id: "bases-datos",
    code: "BD310",
    name: "Bases de Datos Relacionales",
    department: "Sistemas de Información",
    credits: 3,
    semester: "Cuarto Semestre",
    instructor: "Ing. Jorge Valenzuela",
    description: "Diseño conceptual y lógico usando modelo Entidad-Relación. Normalización de tablas, lenguaje SQL avanzado, transacciones, índices y seguridad de datos."
  },
  {
    id: "est-datos",
    code: "ED102",
    name: "Estructuras de Datos y Algoritmos",
    department: "Ciencias de la Computación",
    credits: 4,
    semester: "Segundo Semestre",
    instructor: "Dra. Amalia Pérez",
    description: "Análisis de algoritmos, complejidad asintótica (Big O). Listas ligadas, pilas, colas, árboles binarios de búsqueda, grafos y algoritmos de ordenamiento eficientes."
  }
];

const syllabi: Record<string, {
  courseId: string;
  outline: string[];
  gradingPolicy: { exams: number; tasks: number; project: number };
  bibliography: string[];
  recommendedHoursPerWeek: number;
}> = {
  "ing-soft-1": {
    courseId: "ing-soft-1",
    outline: [
      "Semana 1-2: Ciclo de vida de software y metodologías ágiles frente a tradicionales.",
      "Semana 3-4: Ingeniería de requerimientos y especificación de historias de usuario.",
      "Semana 5-7: Diseño de software: Patrones arquitectónicos y Patrones de diseño GoF.",
      "Semana 8-10: Desarrollo guiado por pruebas (TDD) y refactorización.",
      "Semana 11-14: Gestión de proyectos, DevOps básico, integración continua y Gitflow."
    ],
    gradingPolicy: { exams: 40, tasks: 20, project: 40 },
    bibliography: [
      "Pressman, R. S. - 'Software Engineering: A Practitioner's Approach'",
      "Martin, R. C. - 'Clean Code: A Handbook of Agile Software Craftsmanship'"
    ],
    recommendedHoursPerWeek: 8
  },
  "calc-multi": {
    courseId: "calc-multi",
    outline: [
      "Semana 1-3: Álgebra lineal en R^n, superficies cuádricas y curvas paramétricas.",
      "Semana 4-6: Límites, continuidad, derivadas parciales y el gradiente.",
      "Semana 7-9: Optimización: Máximos, mínimos y multiplicadores de Lagrange.",
      "Semana 10-12: Integrales dobles y triples en coordenadas polares, cilíndricas y esféricas.",
      "Semana 13-14: Campos vectoriales, teoremas fundamentales (Green, Stokes, Divergencia)."
    ],
    gradingPolicy: { exams: 60, tasks: 30, project: 10 },
    bibliography: [
      "Stewart, J. - 'Calculus: Early Transcendentals'",
      "Thomas, G. B. - 'Thomas' Calculus'"
    ],
    recommendedHoursPerWeek: 12
  },
  "intro-ia": {
    courseId: "intro-ia",
    outline: [
      "Semana 1-2: Historia de la IA y agentes inteligentes reflexivos.",
      "Semana 3-5: Búsqueda heurística, algoritmo A* y juegos competitivos (Minimax con Podado Alfa-Beta).",
      "Semana 6-8: Razonamiento lógico y lógica proposicional y de primer orden.",
      "Semana 9-11: Machine learning: Modelos predictivos guiados y agrupamientos no guiados.",
      "Semana 12-14: Redes neuronales artificiales, procesamiento de lenguaje natural y consideraciones de sesgo ético."
    ],
    gradingPolicy: { exams: 30, tasks: 35, project: 35 },
    bibliography: [
      "Russell, S. & Norvig, P. - 'Artificial Intelligence: A Modern Approach'",
      "Mitchell, T. - 'Machine Learning'"
    ],
    recommendedHoursPerWeek: 9
  },
  "bases-datos": {
    courseId: "bases-datos",
    outline: [
      "Semana 1-2: Arquitectura de Sistemas de Gestión de Bases de Datos (DBMS) y modelo relacional.",
      "Semana 3-5: Modelado de datos conceptual E-R y mapeo lógico de relaciones.",
      "Semana 6-8: Teoría de normalización (Formas Normales 1FN a BCNF).",
      "Semana 9-11: Lenguaje estructurado de consultas (DDL, DML y consultas SQL complejas).",
      "Semana 12-14: Administración de transacciones, concurrencia de acceso y optimización de índices."
    ],
    gradingPolicy: { exams: 50, tasks: 20, project: 30 },
    bibliography: [
      "Elmasri, R. & Navathe, S. B. - 'Fundamentals of Database Systems'",
      "Silberschatz, A., Korth, H. F. & Sudarshan, S. - 'Database System Concepts'"
    ],
    recommendedHoursPerWeek: 6
  },
  "est-datos": {
    courseId: "est-datos",
    outline: [
      "Semana 1-2: Complejidad algorítmica espacial y temporal. Notación omega, theta y O(n).",
      "Semana 3-5: Estructuras secuenciales: Pilas, colas tradicionales, colas de prioridad y arreglos dinámicos.",
      "Semana 6-8: Recursión y algoritmos de división y conquista (Quicksort, Mergesort).",
      "Semana 9-11: Estructuras no lineales: ÁrbolesAVL, tablas Hash y optimización de búsquedas.",
      "Semana 12-14: Grafos, matriz y lista de adyacencia, recorridos BFS y DFS, caminos más cortos (Dijkstra)."
    ],
    gradingPolicy: { exams: 45, tasks: 25, project: 30 },
    bibliography: [
      "Cormen, T. H. - 'Introduction to Algorithms'",
      "Goodrich, M. T. & Tamassia, R. - 'Data Structures and Algorithms in Java or C++'"
    ],
    recommendedHoursPerWeek: 10
  }
};

// Configuración perezosa del SDK de Gemini
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  const key = process.env.GEMINI_API_KEY;
  if (!key || key.trim() === "MY_GEMINI_API_KEY" || key.trim() === "") {
    return null;
  }
  if (!aiClient) {
    aiClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

// === Endpoints de la API del Servidor ===

// Listar todos los cursos
app.get("/api/courses", (req, res) => {
  res.json({ courses });
});

// Obtener el sílabo de un curso
app.get("/api/courses/:id/syllabus", (req, res) => {
  const { id } = req.params;
  const syllabus = syllabi[id];
  if (!syllabus) {
    return res.status(404).json({ error: "Sílabo no encontrado para el curso especificado." });
  }
  res.json({ syllabus });
});

// Asistente Inteligente de Planificación Académica (Consume la API de Gemini)
app.post("/api/assistant", async (req, res) => {
  try {
    const { message, selectedCourses, currentPlan } = req.body;

    if (!message) {
      return res.status(400).json({ error: "Falta el mensaje del usuario." });
    }

    const client = getGeminiClient();

    // Si no hay API Key disponible, proveer una simulación altamente estructurada o respuesta local
    if (!client) {
      console.warn("GEMINI_API_KEY no configurado de manera válida. Corriendo en modo offline pedagógico.");

      // Simular respuestas valiosas de un asistente educativo
      let generatedText = "";
      if (message.toLowerCase().includes("plan") || message.toLowerCase().includes("calendario")) {
        generatedText = `📚 **[Simulador Educativo Offline]**
Hola, como la llave \`GEMINI_API_KEY\` no está configurada, el servidor académico de la universidad te genera este plan estructurado guiado por nuestro algoritmo local:

Para los cursos indicados, te recomendamos dividir el estudio semanal de la siguiente manera:
1. **Lunes y Miércoles**: Repasar lecturas teóricas fundamentales (~2 horas cada día).
2. **Martes y Jueves**: Ejercitar código y resolución de problemas técnicos (~3 horas para estructurar patrones de diseño).
3. **Sábado**: Repaso general de sílabos e integración de conceptos para el proyecto final.
4. **Domingo**: Descanso académico para evitar el síndrome del quemado (burnout).

*(Para personalizar este plan en tiempo real con Inteligencia Artificial con Gemini, agrega tu token GEMINI_API_KEY en la opción correspondiente en el panel lateral).*`;
      } else {
        generatedText = `🎓 **[Simulador Educativo de la Universidad]**
Recibí tu pregunta académica: "${message}". 

*Consejo del tutor*: Recuerda revisar el programa del sílabo, estructurar tus entregables y estudiar de 5 a 10 horas semanales por curso. 
(Configura la clave secreta \`GEMINI_API_KEY\` para habilitar la consulta interactiva de IA).`;
      }

      return res.json({ text: generatedText });
    }

    // Preparar el contexto de los cursos para el modelo
    let coursesContext = "No ha seleccionado ningún curso todavía.";
    if (selectedCourses && selectedCourses.length > 0) {
      const selectedDetails = courses.filter(c => selectedCourses.includes(c.id));
      coursesContext = selectedDetails.map(c => `- ${c.name} (${c.code}): ${c.description}`).join("\n");
    }

    const systemInstruction =
      "Eres un consultor de éxito estudiantil académico de alta trayectoria universitaria. " +
      "Ayudas a los estudiantes a entender sus cursos, diseñar planes de estudio semanales estructurados y " +
      "superparar exámenes. Proporciona explicaciones claras en español de nivel superior, con un tono motivador pero formal. " +
      "Usa Markdown para las listas, títulos y tablas. Si te piden un plan, entrega un itinerario detallado semestral o semanal.";

    const promptContext =
      `El estudiante tiene seleccionados los siguientes cursos en su matrícula virtual:\n${coursesContext}\n\n` +
      `Pregunta académica del estudiante: "${message}"`;

    const response = await client.models.generateContent({
      model: "gemini-3.5-flash",
      contents: promptContext,
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.7
      }
    });

    const replyText = response.text || "No se pudo obtener una respuesta del asistente de inteligencia de Google en este momento.";
    res.json({ text: replyText });

  } catch (error: any) {
    console.error("Error en el asistente de Express:", error);
    res.status(500).json({ error: "Error interno del servidor procesando la consulta con la API de IA: " + error.message });
  }
});


// === Configuración de Integración con Vite y Servidor de Archivos ===

async function startServer() {
  // Configurar las rutas o modo de desarrollo frente a producción de Vite
  if (process.env.NODE_ENV !== "production") {
    // Modo de desarrollo reactivo
    const viteOnServer = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });

    // Redirigir el ruteo hacia Vite
    app.use(viteOnServer.middlewares);
    console.log("Vite middleware cargado en el servidor Express.");
  } else {
    // Servir archivos construidos integrados en el build final de dist
    const distFullPath = path.join(process.cwd(), "dist");
    app.use(express.static(distFullPath));

    app.get("*", (req, res) => {
      res.sendFile(path.join(distFullPath, "index.html"));
    });
    console.log("Express sirviendo archivos estáticos optimizados desde /dist.");
  }

  // Escuchar en el puerto definido
  app.listen(Number(PORT), "0.0.0.0", () => {
    console.log(`================================================================`);
    console.log(`🏫 SERVIDOR ACADÉMICO UNIVERSITARIO EN LÍNEA`);
    console.log(`🚀 Corriendo en: http://localhost:${PORT}`);
    console.log(`📡 Arquitectura Cliente-Servidor lista para consumo de API`);
    console.log(`================================================================`);
  });
}

startServer();
