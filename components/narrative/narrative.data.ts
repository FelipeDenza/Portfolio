import type { IconType } from "react-icons";
import { DiJava } from "react-icons/di";
import {
  SiApachemaven,
  SiC,
  SiCss,
  SiDocker,
  SiGit,
  SiHtml5,
  SiIntellijidea,
  SiJavascript,
  SiJunit5,
  SiMongodb,
  SiMysql,
  SiPostman,
  SiSpringboot,
} from "react-icons/si";
import { VscVscode } from "react-icons/vsc";
import { siteData } from "@/lib/siteData";

/**
 * The whole page is one scroll-driven narrative (à la aboutluca.com): the DOM
 * only provides an empty track of full-height steps, and each "act" forms its
 * word out of particles in the persistent canvas while its step range owns the
 * scroll. Copy here is the distilled survivor of the old content sections.
 */

export interface NarrativeAct {
  id: string;
  /** Word assembled from particles in the canvas. */
  word: string;
  /**
   * One-line mono caption shown near the bottom while the act is active.
   * Acts with a richer overlay (stack, experiencia) leave this out.
   */
  caption?: string;
  /** Optional link target — the caption renders as an anchor when present. */
  href?: string;
  position: [number, number, number];
  /** Sampling size — bigger keeps particle density when maxScale enlarges short words. */
  fontSizePx: number;
  maxScale: number;
  /** Steps of the track this act owns (snap resting points). */
  steps: number;
  /**
   * How many of those steps the particle word holds before dispersing.
   * Defaults to all of them — experiencia holds its word only on the first
   * step and hands the rest to the project card deck.
   */
  wordHoldSteps?: number;
}

/* ————— Proyectos (cards apiladas en el acto EXPERIENCIA) ————— */

export type ProjectImage = { src: string; alt: string; caption: string };

export type ProjectLink =
  | { type: "repo"; href: string }
  | { type: "gallery"; images: ProjectImage[] };

export interface NarrativeProject {
  code: string;
  title: string;
  year: string;
  role: string;
  stack: string[];
  description: string;
  link: ProjectLink;
  /**
   * Light-toned accent unique to the project — the card title renders in it
   * and the card border glows with it (hex, no alpha; consumers append one).
   */
  accent: string;
}

// Plain <img> src values aren't basePath-aware like next/link, so static
// assets need this prefix manually — see NEXT_PUBLIC_BASE_PATH in next.config.ts.
const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const withBasePath = (path: string) => `${BASE_PATH}${path}`;

export const projectsData: NarrativeProject[] = [
  {
    code: "001",
    title: "Psicovictoria",
    year: "2026",
    role: "Freelance (individual)",
    stack: [
      "Java",
      "Spring Boot",
      "JPA",
      "JUnit",
      "JS",
      "HTML",
      "CSS",
      "MySQL",
      "Docker",
    ],
    description:
      "Plataforma para una psicóloga que centraliza gestión de turnos y pacientes, y venta de contenido propio. Turnos fijos (semanales) o puntuales por día. Módulo de e-books: publica contenido que los pacientes compran y leen en la misma plataforma. Backend en Java/Spring Boot, persistencia MySQL, frontend HTML/CSS/JS. En desarrollo activo.",
    link: {
      type: "gallery",
      images: [
        {
          src: withBasePath("/images/psicovictoria/home.jpg"),
          alt: "Página de inicio de Psicovictoria",
          caption: "Inicio",
        },
        {
          src: withBasePath("/images/psicovictoria/login.jpg"),
          alt: "Panel del paciente ya logueado",
          caption: "Panel del paciente",
        },
        {
          src: withBasePath("/images/psicovictoria/mis-turnos.jpg"),
          alt: "Listado de turnos del paciente",
          caption: "Mis turnos",
        },
        {
          src: withBasePath("/images/psicovictoria/reservar-turno.jpg"),
          alt: "Formulario para reservar un turno",
          caption: "Reservar turno",
        },
        {
          src: withBasePath("/images/psicovictoria/progreso.jpg"),
          alt: "Seguimiento de progreso del paciente",
          caption: "Seguimiento de progreso",
        },
        {
          src: withBasePath("/images/psicovictoria/recursos.jpg"),
          alt: "Sección de recursos para pacientes",
          caption: "Recursos",
        },
        {
          src: withBasePath("/images/psicovictoria/ebook.jpg"),
          alt: "Módulo de e-books de la plataforma",
          caption: "Módulo de e-books",
        },
        {
          src: withBasePath("/images/psicovictoria/comprar-ebook.jpg"),
          alt: "Vista de compra de un e-book",
          caption: "Comprar e-book",
        },
        {
          src: withBasePath("/images/psicovictoria/admin.jpg"),
          alt: "Panel de administración",
          caption: "Panel de administración",
        },
      ],
    },
    accent: "#C99B72",
  },
  {
    code: "002",
    title: "MetaMapa",
    year: "2025",
    role: "Proyecto universitario (equipo)",
    stack: ["Java", "Javalin", "JPA", "JUnit", "HTML", "CSS", "MySQL", "Docker"],
    description:
      "Buscador y gestor de noticias con frontend web y backend en Java. API REST con Javalin; frontend en HTML/CSS/JS sin framework; persistencia JPA sobre MySQL; pruebas unitarias con JUnit. Patrones de diseño y separación de capas. Enfoque en arquitectura backend y diseño de la API.",
    link: { type: "repo", href: "https://github.com/FelipeDenza/MetaMapa" },
    accent: "#7FBFB0",
  },
  {
    code: "003",
    title: "Sistema Operativo en C",
    year: "2025",
    role: "Proyecto universitario (equipo)",
    stack: ["C", "Hilos", "Sincronización", "POSIX"],
    description:
      "Simulación modular de un sistema operativo. Módulos: Master (kernel/planificador), Query Control, Worker (CPU) y Storage (filesystem/memoria). Hilos, sincronización, manejo de memoria y conceptos core de SO. Participé mayormente en el módulo de filesystem.",
    link: { type: "repo", href: "https://github.com/FelipeDenza/Operating-system" },
    accent: "#8FAECB",
  },
  {
    code: "004",
    title: "Compilador en C",
    year: "2025",
    role: "Proyecto universitario (equipo)",
    stack: ["C", "Flex", "Bison", "GCC"],
    description:
      "Compilador de lenguaje simplificado. Análisis léxico y sintáctico con versiones reducidas de Flex y Bison. Gramáticas formales, árboles de sintaxis y generación de código.",
    link: { type: "repo", href: "https://github.com/FelipeDenza/C-compiler" },
    accent: "#AC93CF",
  },
];

/* ————— Materias (plan de estudio, mostrado en el acto MATERIAS) ————— */

export interface Subject {
  code: string;
  name: string;
  description: string;
  /** Renders under a separate "Electivas" heading within its level column. */
  elective?: boolean;
  /** Undefined = not yet started/no status effect applied. */
  status?: "aprobada" | "firmada" | "cursando";
}

export interface SubjectLevel {
  level: number;
  subjects: Subject[];
}

export const subjectLevels: SubjectLevel[] = [
  {
    level: 1,
    subjects: [
      {
        code: "082021",
        name: "Algoritmos y Estructura de Datos",
        description:
          "Fundamentos de programación, diseño de algoritmos y estructuras como listas, pilas, colas y árboles.",
        status: "aprobada",
      },
      {
        code: "232010",
        name: "Lógica y Estructuras Discretas",
        description:
          "Lógica proposicional, conjuntos, relaciones, grafos y matemática discreta como base del pensamiento formal.",
        status: "aprobada",
      },
      {
        code: "232011",
        name: "Sistemas y Procesos de Negocio",
        description:
          "Cómo funcionan las organizaciones y sus procesos, para entender el contexto donde vive un sistema de información.",
        status: "aprobada",
      },
      {
        code: "950701",
        name: "Álgebra y Geometría Analítica",
        description:
          "Vectores, matrices, sistemas de ecuaciones y geometría en el plano y el espacio.",
        status: "aprobada",
      },
      {
        code: "950702",
        name: "Análisis Matemático I",
        description: "Cálculo de una variable: límites, derivadas e integrales.",
        status: "aprobada",
      },
      {
        code: "951602",
        name: "Inglés Técnico Nivel I",
        description: "Comprensión de textos técnicos en inglés.",
        status: "aprobada",
      },
      {
        code: "082022",
        name: "Arquitectura de Computadores",
        description:
          "Cómo está construida una computadora por dentro: CPU, memoria, buses, representación de datos.",
        status: "firmada",
      },
      {
        code: "950605",
        name: "Física I",
        description: "Mecánica clásica: cinemática, dinámica, energía.",
        status: "firmada",
      },
    ],
  },
  {
    level: 2,
    subjects: [
      {
        code: "950703",
        name: "Análisis Matemático II",
        description:
          "Cálculo de varias variables, integrales múltiples y ecuaciones diferenciales.",
        status: "aprobada",
      },
      {
        code: "951604",
        name: "Ingeniería y Sociedad",
        description:
          "Rol del ingeniero, ética profesional y el impacto social y ambiental de la tecnología.",
        status: "aprobada",
      },
      {
        code: "950606",
        name: "Física II",
        description: "Electricidad, magnetismo y ondas.",
        status: "cursando",
      },
      {
        code: "082025",
        name: "Sintaxis y Semántica de los Lenguajes",
        description:
          "Cómo se definen y procesan los lenguajes de programación: gramáticas, autómatas, compiladores.",
        status: "firmada",
      },
      {
        code: "082026",
        name: "Paradigmas de Programación",
        description:
          "Estilos de programación como el orientado a objetos, funcional y lógico.",
        status: "firmada",
      },
      {
        code: "082027",
        name: "Sistemas Operativos",
        description: "Gestión de procesos, memoria, archivos y concurrencia.",
        status: "firmada",
      },
      {
        code: "232020",
        name: "Análisis de Sistemas de Información",
        description: "Relevar requerimientos y modelar qué debe hacer un sistema.",
        status: "firmada",
      },
      {
        code: "951603",
        name: "Inglés Técnico Nivel II",
        description: "Continuación del inglés técnico, con textos más complejos.",
      },
    ],
  },
  {
    level: 3,
    subjects: [
      {
        code: "232033",
        name: "Análisis Numérico",
        description:
          "Métodos para resolver problemas matemáticos con la computadora de forma aproximada.",
        status: "aprobada",
      },
      {
        code: "232030",
        name: "Bases de Datos",
        description: "Diseño de modelos de datos, SQL y gestión de bases de datos relacionales.",
        status: "cursando",
      },
      {
        code: "232034",
        name: "Diseño de Sistemas de Información",
        description:
          "Pasar del análisis al diseño de la solución: arquitectura, componentes, interfaces.",
        status: "cursando",
      },
      {
        code: "950309",
        name: "Economía",
        description: "Conceptos económicos aplicados a la toma de decisiones y a los proyectos.",
        status: "cursando",
      },
      {
        code: "232031",
        name: "Desarrollo de Software",
        description:
          "Construcción de software, buenas prácticas de programación y trabajo en equipo.",
        status: "firmada",
      },
      {
        code: "950704",
        name: "Probabilidad y Estadística",
        description: "Análisis de datos, distribuciones y modelos probabilísticos.",
        status: "firmada",
      },
      {
        code: "232032",
        name: "Comunicación de Datos",
        description: "Cómo se transmite la información entre dispositivos: señales, protocolos básicos.",
      },
    ],
  },
  {
    level: 4,
    subjects: [
      {
        code: "232042",
        name: "Investigación Operativa",
        description:
          "Modelos matemáticos para optimizar decisiones: programación lineal, colas, etc.",
        status: "aprobada",
      },
      {
        code: "232043",
        name: "Simulación",
        description:
          "Modelar sistemas reales para experimentar y analizar su comportamiento por computadora.",
        status: "cursando",
      },
      {
        code: "950310",
        name: "Legislación",
        description:
          "Marco legal de la actividad profesional, contratos, propiedad intelectual y datos personales.",
        status: "firmada",
      },
      {
        code: "232040",
        name: "Ingeniería y Calidad de Software",
        description: "Procesos, métricas y gestión de la calidad en el desarrollo de software.",
      },
      {
        code: "232041",
        name: "Redes de Datos",
        description: "Arquitecturas de red, protocolos (TCP/IP) y diseño de redes.",
      },
      {
        code: "232044",
        name: "Tecnologías para la Automatización",
        description: "Sistemas de control, sensores y automatización de procesos.",
      },
      {
        code: "232045",
        name: "Administración de Sistemas de Información",
        description:
          "Gestión de proyectos y del área de sistemas dentro de una organización.",
      },
    ],
  },
  {
    level: 5,
    subjects: [
      {
        code: "082035",
        name: "Sistemas de Gestión",
        description:
          "Sistemas empresariales integrados (tipo ERP) que soportan la operación de una empresa.",
      },
      {
        code: "082037",
        name: "Proyecto Final",
        description: "Desarrollo completo de un sistema como trabajo culminante de la carrera.",
      },
      {
        code: "082040",
        name: "Inteligencia Artificial",
        description: "Técnicas de aprendizaje automático, razonamiento y agentes inteligentes.",
      },
      {
        code: "232050",
        name: "Ciencia de Datos",
        description: "Extracción de conocimiento a partir de grandes volúmenes de datos.",
      },
      {
        code: "232051",
        name: "Gestión Gerencial",
        description: "Visión de negocio, liderazgo y dirección aplicada a la ingeniería.",
      },
      {
        code: "232052",
        name: "Seguridad en los Sistemas de Información",
        description:
          "Protección de datos y sistemas frente a amenazas: confidencialidad, integridad, disponibilidad.",
      },
      {
        code: "232065",
        name: "Ingeniería de Requisitos",
        description:
          "Técnicas para relevar, documentar y gestionar los requerimientos de un sistema.",
        elective: true,
        status: "aprobada",
      },
      {
        code: "232067",
        name: "Técnicas Avanzadas de Programación",
        description: "Patrones de diseño y técnicas de programación más sofisticadas.",
        elective: true,
        status: "cursando",
      },
    ],
  },
];

export const narrativeActs: NarrativeAct[] = [
  {
    id: "nombre",
    word: "FELIPE DENZA",
    caption: siteData.role,
    position: [0, 0.3, 0],
    fontSizePx: 220,
    maxScale: 1.1,
    steps: 1,
  },
  {
    id: "vision",
    word: "VISIÓN",
    caption:
      "Hoy construyo APIs REST, bases de datos y backends robustos en Java. La meta es llevar esa base hacia la ciberseguridad ofensiva —pentesting y análisis de vulnerabilidades— entendiendo los sistemas desde adentro para saber cómo se rompen y cómo se protegen",
    position: [0, 0.1, 0],
    fontSizePx: 400,
    maxScale: 2,
    steps: 1,
  },
  {
    // Word sits high and smaller so the pill grid (NarrativeStack) owns the
    // center-lower stage of the viewport. fontSizePx also sets the particle
    // sampling resolution (fixed 3px raster stride) — lower than the other
    // acts so STACK's short word doesn't render as an overly dense, clumped
    // point cloud.
    id: "stack",
    word: "STACK",
    position: [0, 1.35, 0],
    fontSizePx: 320,
    maxScale: 1.2,
    steps: 1,
  },
  {
    // 1 step for the word, then one step per project: ProjectStack pins a card
    // deck (à la Vue Bits ScrollStack) over steps 2-5 of this act.
    id: "experiencia",
    word: "EXPERIENCIA",
    position: [0, 0.25, 0],
    fontSizePx: 300,
    maxScale: 1.5,
    steps: 1 + projectsData.length,
    wordHoldSteps: 1,
  },
  {
    // Word sits high like STACK and holds through every step (no
    // wordHoldSteps override — default is "all of them"): one step per
    // level, each swapping in below while the MATERIAS title stays put.
    id: "materias",
    word: "MATERIAS",
    position: [0, 1.65, 0],
    fontSizePx: 260,
    maxScale: 1.1,
    steps: subjectLevels.length,
  },
  {
    // Contact caption retired: NarrativeContact renders the full block
    // (email + GitHub + LinkedIn) while this act is active.
    id: "hablemos",
    word: "HABLEMOS",
    position: [0, 0.1, 0],
    fontSizePx: 340,
    maxScale: 1.7,
    steps: 2,
  },
];

export interface ActRange {
  firstStep: number;
  lastStep: number;
  wordFirstStep: number;
  wordLastStep: number;
}

export const actRanges: ActRange[] = (() => {
  let cursor = 0;
  return narrativeActs.map((act) => {
    const firstStep = cursor;
    cursor += act.steps;
    const hold = act.wordHoldSteps ?? act.steps;
    return {
      firstStep,
      lastStep: cursor - 1,
      wordFirstStep: firstStep,
      wordLastStep: firstStep + hold - 1,
    };
  });
})();

export const STEP_COUNT = narrativeActs.reduce((sum, act) => sum + act.steps, 0);

export function getActRange(id: string): ActRange {
  const index = narrativeActs.findIndex((act) => act.id === id);
  return actRanges[index];
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * 0→1 formation profile for an act at the given overall scroll progress.
 * Measured in step units (viewport-top position): a word assembles during the
 * approach to its first step, holds while its steps own the viewport, and
 * disperses on the way out — so at every snap resting point exactly one word
 * is fully formed, and cross-fades happen mid-scroll between acts.
 */
export function actFormationProfile(index: number, progress: number): number {
  const y = progress * (STEP_COUNT - 1);
  const { wordFirstStep, wordLastStep } = actRanges[index];
  const assemble = smoothstep(wordFirstStep - 0.9, wordFirstStep, y);
  const disperse = 1 - smoothstep(wordLastStep, wordLastStep + 0.9, y);
  return Math.min(assemble, disperse);
}

export function stepIndexFromProgress(progress: number): number {
  const raw = Math.round(progress * (STEP_COUNT - 1));
  return Math.min(STEP_COUNT - 1, Math.max(0, raw));
}

export function actIndexForStep(step: number): number {
  const index = actRanges.findIndex(
    (range) => step >= range.firstStep && step <= range.lastStep
  );
  return index === -1 ? narrativeActs.length - 1 : index;
}

export function actIndexFromProgress(progress: number): number {
  return actIndexForStep(stepIndexFromProgress(progress));
}

/* ————— Stack (shown in full during the STACK act, layered like the old Skills section) ————— */

export type SkillItem = {
  name: string;
  icon?: IconType;
  color?: string;
  /** Official docs/site — when present, the pill in NarrativeStack becomes a link. */
  url?: string;
};

export type SkillLayer = {
  label: string;
  items: SkillItem[];
};

export const stackLayers: SkillLayer[] = [
  {
    label: "Lenguajes",
    items: [
      { name: "Java", icon: DiJava, color: "#ED8B00", url: "https://docs.oracle.com/en/java/" },
      { name: "C", icon: SiC, color: "#A8B9CC", url: "https://en.cppreference.com/w/c" },
      {
        name: "JavaScript",
        icon: SiJavascript,
        color: "#F7DF1E",
        url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript",
      },
      {
        name: "HTML",
        icon: SiHtml5,
        color: "#E34F26",
        url: "https://developer.mozilla.org/en-US/docs/Web/HTML",
      },
      {
        name: "CSS",
        icon: SiCss,
        color: "#1572B6",
        url: "https://developer.mozilla.org/en-US/docs/Web/CSS",
      },
    ],
  },
  {
    label: "Frameworks",
    items: [
      {
        name: "Spring Boot",
        icon: SiSpringboot,
        color: "#6DB33F",
        url: "https://spring.io/projects/spring-boot",
      },
      { name: "Javalin", url: "https://javalin.io/documentation" },
    ],
  },
  {
    label: "Persistencia",
    items: [
      { name: "JPA", url: "https://jakarta.ee/specifications/persistence/" },
      { name: "MySQL", icon: SiMysql, color: "#4479A1", url: "https://dev.mysql.com/doc/" },
      { name: "MongoDB", icon: SiMongodb, color: "#47A248", url: "https://www.mongodb.com/docs/" },
    ],
  },
  {
    label: "Testing",
    items: [
      {
        name: "JUnit",
        icon: SiJunit5,
        color: "#25A162",
        url: "https://junit.org/junit5/docs/current/user-guide/",
      },
    ],
  },
  {
    label: "Herramientas",
    items: [
      { name: "Git", icon: SiGit, color: "#F05032", url: "https://git-scm.com/doc" },
      {
        name: "Maven",
        icon: SiApachemaven,
        color: "#C71A36",
        url: "https://maven.apache.org/guides/index.html",
      },
      {
        name: "IntelliJ IDEA",
        icon: SiIntellijidea,
        color: "#FE315D",
        url: "https://www.jetbrains.com/help/idea/",
      },
      {
        name: "VS Code",
        icon: VscVscode,
        color: "#007ACC",
        url: "https://code.visualstudio.com/docs",
      },
      { name: "PlantUML", url: "https://plantuml.com/" },
      { name: "Docker", icon: SiDocker, color: "#2496ED", url: "https://docs.docker.com/" },
      {
        name: "Postman",
        icon: SiPostman,
        color: "#FF6C37",
        url: "https://learning.postman.com/docs/getting-started/introduction/",
      },
    ],
  },
  {
    label: "Conceptos",
    items: [
      { name: "APIs REST" },
      { name: "Patrones de diseño" },
      { name: "Arquitectura de sistemas" },
      { name: "Hilos y sincronización" },
      { name: "Sistemas operativos" },
    ],
  },
];

/** Prose preserved for the sr-only/SEO block after the visual sections were retired. */
export const portfolioContent = {
  about:
    "Estudiante avanzado de Ingeniería en Sistemas en la UTN, con más de un año de experiencia práctica desarrollando en Java: APIs REST, bases de datos y aplicaciones backend robustas. Actualmente enfoco mi carrera hacia la ciberseguridad, con especial interés en el área ofensiva: pentesting y análisis de vulnerabilidades. Busco mi primera experiencia formal para seguir creciendo.",
} as const;
