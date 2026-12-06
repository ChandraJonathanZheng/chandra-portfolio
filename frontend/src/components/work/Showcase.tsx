import { projects, work } from "@/lib/content";
import { ProjectCard } from "./ProjectCard";

export function Showcase() {
  return (
    <section id="work" aria-labelledby="work-title" className="page-bg scroll-mt-4 px-6 pt-16 pb-24 sm:px-14 sm:pt-20 lg:px-20">
      <h2 id="work-title" className="text-[clamp(28px,3.2vw,44px)] leading-tight font-semibold tracking-[-0.03em]">
        {work.title}
      </h2>
      <div className="mt-8 grid gap-5 sm:mt-10 md:grid-cols-2 lg:gap-6">
        {projects.map((p) => (
          <ProjectCard key={p.id} project={p} />
        ))}
      </div>
    </section>
  );
}
