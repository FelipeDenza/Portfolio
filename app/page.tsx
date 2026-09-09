import { siteData } from "@/lib/siteData";
import {
  portfolioContent,
  projectsData,
  stackLayers,
  subjectLevels,
  STEP_COUNT,
} from "@/components/narrative/narrative.data";

export default function Home() {
  return (
    <main>
      {/* Empty full-height steps: they only exist to give the scroll narrative
          its track (and Lenis its snap targets — see SmoothScrollProvider's
          `main > section` selector). Everything visible lives in the canvas. */}
      {Array.from({ length: STEP_COUNT }, (_, index) => (
        <section key={index} aria-hidden="true" className="h-screen" />
      ))}

      {/* The visual experience carries no readable DOM, so screen readers and
          crawlers get the actual portfolio here. */}
      <div className="sr-only">
        <h1>{siteData.name}</h1>
        <p>{siteData.role}</p>
        <p>{portfolioContent.about}</p>
        <p>
          {siteData.location.city} — {siteData.availability}
        </p>

        <h2>Proyectos</h2>
        <ul>
          {projectsData.map((project) => (
            <li key={project.code}>
              {project.title} ({project.year}) — {project.description}{" "}
              {project.link.type === "repo" && (
                <a href={project.link.href} target="_blank" rel="noreferrer">
                  Repositorio de {project.title}
                </a>
              )}
              {project.link.type === "gallery" && <span>Demo disponible en la sección de proyectos.</span>}
            </li>
          ))}
        </ul>

        <h2>Materias</h2>
        {subjectLevels.map((level) => (
          <div key={level.level}>
            <h3>Nivel {level.level}</h3>
            <ul>
              {level.subjects.map((subject) => (
                <li key={subject.code}>
                  [{subject.code}] {subject.name}
                  {subject.elective && " (electiva)"} — {subject.description}
                </li>
              ))}
            </ul>
          </div>
        ))}

        <h2>Stack</h2>
        <p>
          {stackLayers
            .flatMap((layer) => layer.items.map((item) => item.name))
            .join(", ")}
        </p>

        <h2>Contacto</h2>
        <ul>
          <li>
            <a href={`mailto:${siteData.email}`}>{siteData.email}</a>
          </li>
          <li>
            <a href={siteData.github} target="_blank" rel="noreferrer">
              GitHub
            </a>
          </li>
          <li>
            <a href={siteData.linkedin} target="_blank" rel="noreferrer">
              LinkedIn
            </a>
          </li>
        </ul>
      </div>
    </main>
  );
}
