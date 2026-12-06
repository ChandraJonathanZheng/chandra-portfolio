import type { Project } from "@/lib/content";
import { cn } from "@/lib/utils";

/** Drawn in HTML/CSS so colors stay editable. Add a key here, then use it as "preview" in portfolio.json. */
const previews: Record<string, { tint: string; Drawing: () => React.JSX.Element }> = {
  gather: { tint: "bg-[#E4EBDD]", Drawing: GatherDrawing },
  forma: { tint: "bg-[#ECE4D8]", Drawing: FormaDrawing },
};

type Props = { project: Project; className?: string; /** Inside a link that already names the project. */ decorative?: boolean };

export function ProjectMedia({ project, className, decorative }: Props) {
  if (project.imageUrl) {
    return (
      <img
        src={project.imageUrl}
        alt={decorative ? "" : project.imageAlt}
        loading="lazy"
        className={cn("size-full object-cover", className)}
      />
    );
  }

  const preview = project.preview ? previews[project.preview] : undefined;
  return (
    <div
      role={decorative ? undefined : "img"}
      aria-label={decorative ? undefined : project.imageAlt}
      aria-hidden={decorative || undefined}
      className={cn(
        "preview grid size-full place-items-center",
        decorative && "pb-12", // room for the card's labels
        preview?.tint ?? "bg-[#E7EDF6]",
        className,
      )}
    >
      <div className="preview__drawing" aria-hidden>
        {preview ? <preview.Drawing /> : <div className="preview__window preview__title">{project.name}</div>}
      </div>
    </div>
  );
}

function GatherDrawing() {
  const columns = [
    { title: "Planned", tasks: ["Website refresh", "Design system"] },
    { title: "In progress", tasks: ["Build the dashboard", "Connect the API"] },
  ];
  return (
    <div className="preview__window">
      <div className="preview__bar"><span>gather</span><span>Workspace</span></div>
      <div className="preview__grid">
        {columns.map((column) => (
          <div key={column.title} className="preview__column bg-[#E4EBDD]">
            <p className="preview__label">{column.title}</p>
            {column.tasks.map((task) => <p key={task} className="preview__task">{task}</p>)}
          </div>
        ))}
      </div>
    </div>
  );
}

function FormaDrawing() {
  const products = [
    { name: "Everyday vessel", tile: "bg-[#E4EBDD]" },
    { name: "Table collection", tile: "bg-[#ECE4D8]" },
  ];
  return (
    <div className="preview__window">
      <div className="preview__bar"><span>forma</span><span>Objects for everyday</span></div>
      <div className="preview__grid">
        {products.map((product) => (
          <div key={product.name}>
            <div className={cn("preview__tile", product.tile)}><div className="preview__vessel" /></div>
            <p className="preview__label mt-[1.5cqw]">{product.name}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
