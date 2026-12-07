import { projects, work } from "@/lib/content";
import { ProjectCard } from "./ProjectCard";

export function Showcase() {
  return (
    <section id="work" aria-labelledby="work-title" className="page-bg scroll-mt-4 px-6 pt-16 pb-24 sm:px-14 sm:pt-20 lg:px-20">
      <h2 id="work-title" className="px-rise text-[clamp(28px,3.2vw,44px)] leading-tight font-semibold tracking-[-0.03em]">
        {work.title}
      </h2>
      <div className="mt-8 grid gap-5 sm:mt-10 md:grid-cols-2 lg:gap-6">
        {projects.map((p, i) => (
          // the right-hand column scrolls at a different speed
          <ProjectCard key={p.id} project={p} className={i % 2 === 1 ? "px-drift-md" : undefined} />
        ))}
      </div>
    </section>
  );
}
