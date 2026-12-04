import { GatherPreview } from './GatherPreview.jsx';
import { FormaPreview } from './FormaPreview.jsx';
import './ProjectPreview.css';

// Add new preview components to this map, then use their key in portfolio.json.
const previews = { gather: GatherPreview, forma: FormaPreview };

export function ProjectPreview({ project }) {
  const Preview = previews[project.preview];

  if (project.imageUrl) {
    return (
      <div className="project-preview project-preview--image">
        <img src={project.imageUrl} alt={project.imageAlt || project.name} loading="lazy" />
      </div>
    );
  }

  return (
    <div
      className={`project-preview project-preview--${Preview ? project.preview : 'plain'}`}
      role="img"
      aria-label={project.imageAlt || `${project.name} concept preview`}
    >
      <div className="project-preview__drawing" aria-hidden="true">
        {Preview ? <Preview /> : <div className="preview-window"><p className="preview-title">{project.name}</p></div>}
      </div>
    </div>
  );
}
