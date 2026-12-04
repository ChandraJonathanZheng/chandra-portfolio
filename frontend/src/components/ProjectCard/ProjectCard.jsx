import { ProjectPreview } from '../ProjectPreview/ProjectPreview.jsx';
import { safeWebUrl } from '../../lib/api.js';
import './ProjectCard.css';

export function ProjectCard({ project, index }) {
  const demoUrl = safeWebUrl(project.demoUrl);
  const sourceUrl = safeWebUrl(project.sourceUrl);
  return (
    <article className="project-card" aria-labelledby={`project-${project.id}`}>
      <ProjectPreview project={project} />
      <div className="project-card__body">
        <p className="project-card__category">
          {String(index + 1).padStart(2, '0')} / {project.category}
        </p>
        <h3 className="project-card__name" id={`project-${project.id}`}>{project.name}</h3>
        <p className="project-card__description">{project.description}</p>
        <p className="project-card__stack">{project.technologies.join(' / ')}</p>
        {(demoUrl || sourceUrl) && (
          <div className="project-card__links">
            {demoUrl && <a className="text-link" href={demoUrl} target="_blank" rel="noopener noreferrer">Visit project<span className="visually-hidden"> (opens in a new tab)</span></a>}
            {sourceUrl && <a className="text-link" href={sourceUrl} target="_blank" rel="noopener noreferrer">Source code<span className="visually-hidden"> (opens in a new tab)</span></a>}
          </div>
        )}
      </div>
    </article>
  );
}
