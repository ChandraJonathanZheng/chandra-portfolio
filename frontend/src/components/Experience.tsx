import { experience } from "@/lib/content";

/** Newest first, as listed in portfolio.json. */
export function Experience() {
  return (
    <section id="experience" aria-labelledby="experience-title" className="page-bg scroll-mt-4 border-t border-[var(--line)] px-6 pt-16 pb-20 sm:px-14 sm:pt-20 lg:px-20">
      <div className="grid gap-10 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
        <h2 id="experience-title" className="px-rise text-[clamp(28px,3.2vw,44px)] leading-tight font-semibold tracking-[-0.03em]">
          {experience.title}
        </h2>
        <ol className="relative">
          {experience.roles.map((r, i) => {
            const current = r.end === null;
            return (
              <li key={`${r.company}-${r.start}`} className="relative grid grid-cols-[20px_1fr] gap-x-4 pb-10 last:pb-0 sm:grid-cols-[20px_140px_1fr]">
                {/* the line runs from this marker down to the next one */}
                {i < experience.roles.length - 1 && <span aria-hidden className="absolute top-5 bottom-0 left-[9px] w-px bg-[var(--line)]" />}
                <span
                  aria-hidden
                  className={
                    "relative mt-1.5 size-[11px] justify-self-center rounded-full border-2 " +
                    (current ? "border-[#2563EB] bg-[#2563EB]" : "border-[var(--muted)] bg-[var(--surface)]")
                  }
                />
                <p className="px-rise text-[15px] text-[var(--muted)] tabular-nums max-sm:col-start-2">
                  {r.start}–{current ? "Present" : r.end}
                </p>
                <div className="px-rise max-sm:col-start-2 max-sm:mt-1">
                  <h3 className="text-[19px] leading-snug font-semibold tracking-[-0.01em]">{r.role}</h3>
                  <p className="mt-0.5 text-[16px] text-[var(--muted)]">{r.company}</p>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
