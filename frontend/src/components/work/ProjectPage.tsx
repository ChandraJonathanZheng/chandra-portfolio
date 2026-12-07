import { useEffect } from "react";
import { profile, projects } from "@/lib/content";
import { Link } from "@/lib/router";
import { ThemeToggle } from "@/components/ThemeToggle";
import { ProjectMedia } from "./ProjectMedia";

const HOME_TITLE = document.title;

export function ProjectPage({ id }: { id: string }) {
  const index = projects.findIndex((p) => p.id === id);
  const project = projects[index];
  const next = project && projects.length > 1 ? projects[(index + 1) % projects.length] : undefined;

  useEffect(() => {
    document.title = `${project ? project.name : "Project not found"} | ${profile.name}`;
    return () => void (document.title = HOME_TITLE);
  }, [project]);

  return (
    <div className="page-bg min-h-dvh">
      <header className="grid grid-cols-[1fr_auto_1fr] items-center gap-4 border-b border-[var(--line)] px-6 py-3 sm:px-14 lg:px-20">
        <Link href="/#work" className="justify-self-start text-[15px] font-medium underline-offset-4 hover:underline">
          All work
        </Link>
        <Link href="/" className="text-[15px] font-bold tracking-[0.02em] uppercase sm:text-[17px]">
          {profile.name}
        </Link>
        <div className="flex items-center gap-1 justify-self-end">
          <ThemeToggle className="hover:bg-[var(--line)] focus-visible:outline-[#2563EB]" />
          <Link href="/#contact" className="px-2 text-[15px] font-medium underline-offset-4 hover:underline">
            Contact
          </Link>
        </div>
      </header>

      {project ? (
        <main>
          <article className="mx-auto max-w-[1120px] px-6 pt-14 pb-20 sm:px-10 sm:pt-20">
            <h1 className="text-[clamp(44px,7vw,96px)] leading-[0.95] font-semibold tracking-[-0.05em]">{project.name}</h1>
            <p className="mt-5 max-w-[40ch] text-[clamp(18px,1.8vw,24px)] leading-snug text-[var(--muted)]">{project.description}</p>

            <div className="card mt-10 p-2.5 sm:mt-14">
              <div className="relative aspect-[16/10] overflow-clip rounded-[20px]">
                <div className="px-media absolute inset-x-0 -inset-y-[8%]">
                  <ProjectMedia project={project} />
                </div>
              </div>
            </div>

            <div className="mt-12 grid gap-12 sm:mt-16 lg:grid-cols-[220px_1fr] lg:gap-20">
              <dl className="grid content-start gap-6 text-[15px]">
                <div>
                  <dt className="text-[var(--muted)]">Type</dt>
                  <dd className="mt-1 font-medium">{project.category}</dd>
                </div>
                <div>
                  <dt className="text-[var(--muted)]">Stack</dt>
                  <dd className="mt-1 font-medium">{project.technologies.join(", ")}</dd>
                </div>
                {(project.demoUrl || project.sourceUrl) && (
                  <div>
                    <dt className="text-[var(--muted)]">Links</dt>
                    <dd className="mt-1 grid gap-1 font-medium">
                      {project.demoUrl && <a href={project.demoUrl} target="_blank" rel="noreferrer" className="underline underline-offset-4">Live demo ↗</a>}
                      {project.sourceUrl && <a href={project.sourceUrl} target="_blank" rel="noreferrer" className="underline underline-offset-4">Source code ↗</a>}
                    </dd>
                  </div>
                )}
              </dl>

              {project.story?.length ? (
                <div className="grid max-w-[62ch] gap-12">
                  {project.story.map((section) => (
                    <section key={section.heading} className="px-rise">
                      <h2 className="text-[clamp(22px,2.2vw,30px)] leading-tight font-semibold tracking-[-0.02em]">{section.heading}</h2>
                      {section.body.split(/\n{2,}/).map((para, i) => (
                        <p key={i} className="mt-4 text-[17px] leading-relaxed text-[var(--muted)]">{para}</p>
                      ))}
                    </section>
                  ))}
                </div>
              ) : null}
            </div>
          </article>

          {next && (
            <nav aria-label="More work" className="border-t border-[var(--line)]">
              <Link
                href={`/work/${next.id}`}
                className="mx-auto block max-w-[1120px] px-6 py-12 text-[clamp(24px,3vw,40px)] font-semibold tracking-[-0.03em] hover:underline sm:px-10"
              >
                Next project: {next.name}
              </Link>
            </nav>
          )}
        </main>
      ) : (
        <main className="mx-auto max-w-[1120px] px-6 py-24 sm:px-10">
          <h1 className="text-[clamp(32px,4vw,56px)] font-semibold tracking-[-0.04em]">Project not found</h1>
          <p className="mt-4 text-[17px] text-[var(--muted)]">There is no project at this address.</p>
          <Link href="/#work" className="mt-6 inline-block font-medium underline underline-offset-4">See all work</Link>
        </main>
      )}
    </div>
  );
}
