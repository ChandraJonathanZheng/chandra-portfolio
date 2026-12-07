import { stack } from "@/lib/content";

export function TechStack() {
  return (
    <section id="stack" aria-labelledby="stack-title" className="page-bg scroll-mt-4 border-t border-[var(--line)] px-6 pt-16 pb-20 sm:px-14 sm:pt-20 lg:px-20">
      <div className="grid gap-10 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
        <h2 id="stack-title" className="px-rise text-[clamp(28px,3.2vw,44px)] leading-tight font-semibold tracking-[-0.03em]">
          {stack.title}
        </h2>
        <ul className="grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-3 xl:grid-cols-4">
          {stack.items.map((t) => (
            <li key={t.name} className="px-rise flex items-center gap-3">
              <span className="grid size-12 shrink-0 place-items-center rounded-[14px] bg-white shadow-[0_6px_16px_-10px_rgba(15,30,61,0.5)] ring-1 ring-black/5">
                {t.icon ? (
                  <img src={`/tech/${t.icon}.svg`} alt="" loading="lazy" className="size-7" />
                ) : (
                  <span aria-hidden className="text-[13px] font-bold tracking-[-0.02em] text-[#0F1E3D]">
                    {t.name.replace(/[^A-Za-z0-9]/g, "").slice(0, 3).toUpperCase()}
                  </span>
                )}
              </span>
              <span className="text-[16px] font-medium">{t.name}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
