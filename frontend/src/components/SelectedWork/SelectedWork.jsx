import { ProjectCard } from '../ProjectCard/ProjectCard.jsx';
import './SelectedWork.css';

export function SelectedWork({ content, projects }) {
  return (
    <section className="selected-work" id="work" aria-labelledby="work-title">
      <div className="selected-work__heading">
        <h2 id="work-title">{content.title}</h2>
        <p>{String(projects.length).padStart(2, '0')} / {content.label}</p>
      </div>
      <div className="selected-work__grid">
        {projects.map((project, index) => (
          <ProjectCard key={project.id} project={project} index={index} />
        ))}
      </div>
    </section>
  );
}
