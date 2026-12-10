import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Link } from "react-router";
import type { Project } from "~/lib/constants";

export function ProjectCard({ project }: { project: Project }) {
  return (
    <article className="project-feature">
      <h3>{project.title}</h3>
      <p>{project.description}</p>
      <ul className="project-tools" role="list" aria-label="Technologies">
        {project.tech.map((tech) => <li key={tech}>{tech}</li>)}
      </ul>
      <div className="link-group">
        {project.article && (
          <Link className="text-link" to={project.article} viewTransition>
            Read the write-up <ArrowRight aria-hidden="true" size={16} />
          </Link>
        )}
        {project.github && (
          <a className="text-link" href={project.github}>
            View source <ArrowUpRight aria-hidden="true" size={16} />
          </a>
        )}
        {project.link && (
          <a className="text-link" href={project.link}>
            Visit site <ArrowUpRight aria-hidden="true" size={16} />
          </a>
        )}
      </div>
    </article>
  );
}
