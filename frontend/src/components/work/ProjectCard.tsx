import type { Project } from "@/lib/content";
import { Link } from "@/lib/router";
import { cn } from "@/lib/utils";
import { ProjectMedia } from "./ProjectMedia";

export function ProjectCard({ project, className }: { project: Project; className?: string }) {
  return (
    <Link
      href={`/work/${project.id}`}
      className={cn(className, "card group block p-2.5 transition-transform focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2563EB] motion-safe:hover:-translate-y-1")}
    >
      <div className="relative aspect-square overflow-clip rounded-[20px] md:aspect-[5/4]">
        {/* taller than the frame, so the parallax shift never shows an edge */}
        <div className="px-media absolute inset-x-0 -inset-y-[8%]">
          <ProjectMedia
            project={project}
            decorative
            className="absolute inset-0 transition-transform duration-500 motion-safe:group-hover:scale-[1.02]"
          />
        </div>
        <p className="absolute bottom-4 left-4 flex flex-wrap gap-1.5 text-[15px] leading-none font-medium">
          <span className="rounded-[10px] bg-white px-3 py-2 text-[#0F1E3D] shadow-sm ring-1 ring-black/5">{project.name}</span>
          <span className="rounded-[10px] bg-[#111318]/85 px-3 py-2 text-white backdrop-blur">{project.category}</span>
        </p>
      </div>
    </Link>
  );
}
