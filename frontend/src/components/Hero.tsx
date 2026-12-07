import { useEffect, useState } from "react";
import { Braces, Code2, Database, GitBranch, Globe, Server, Terminal } from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";
import { hero, profile } from "@/lib/content";
import { Link } from "@/lib/router";
import { cn } from "@/lib/utils";

/* Tiles that circle the avatar: ring 0 is the inner orbit, ring 1 the outer. */
const tiles = [
  { icon: Code2, ring: 1, angle: -70, label: "Frontend", tile: "bg-white", color: "text-[#2563EB]" },
  { icon: Database, ring: 0, angle: -150, label: "Databases", tile: "bg-[#B9E6A1]", color: "text-[#2F6B1F]" },
  { icon: Terminal, ring: 1, angle: -20, label: "Tooling", tile: "bg-[#111318]", color: "text-white" },
  { icon: Server, ring: 0, angle: 150, label: "Backend", tile: "bg-[#111318]", color: "text-[#7DD3FC]" },
  { icon: Globe, ring: 0, angle: 30, label: "The web", tile: "bg-white", color: "text-[#111318]" },
  { icon: GitBranch, ring: 1, angle: 100, label: "Version control", tile: "bg-white", color: "text-[#F05133]" },
  { icon: Braces, ring: 1, angle: 165, label: "APIs", tile: "bg-[#FDE68A]", color: "text-[#92400E]" },
] as const;

function useLocalTime() {
  const read = () => {
    const parts = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", timeZoneName: "short" }).formatToParts(new Date());
    const zone = parts.find((p) => p.type === "timeZoneName")?.value ?? "";
    const time = parts.filter((p) => p.type !== "timeZoneName").map((p) => p.value).join("").trim();
    return { time, zone };
  };
  const [now, setNow] = useState(read);
  useEffect(() => {
    const id = window.setInterval(() => setNow(read()), 15_000);
    return () => window.clearInterval(id);
  }, []);
  return now;
}

function Avatar({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "grid place-items-center rounded-full bg-gradient-to-br from-[#FFD7A8] via-[#F9A8D4] to-[#A5B4FC] font-semibold tracking-[-0.04em] text-[#1E1B4B] shadow-[inset_0_-6px_14px_rgba(30,27,75,0.18)]",
        className,
      )}
    >
      {profile.initials}
    </span>
  );
}

export function Hero() {
  const { time, zone } = useLocalTime();

  return (
    <section className="sky relative isolate flex min-h-dvh flex-col overflow-hidden" aria-labelledby="hero-title">
      {/* clouds */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="px-hero-clouds absolute inset-0">
          <span className="cloud left-[52%] top-[18%] h-[260px] w-[520px]" />
          <span className="cloud cloud--slow left-[40%] top-[44%] h-[220px] w-[640px]" />
          <span className="cloud left-[6%] top-[58%] h-[200px] w-[480px] opacity-60" />
          <span className="cloud cloud--slow left-[70%] top-[64%] h-[240px] w-[420px]" />
        </div>
        <div className="absolute inset-x-0 bottom-0 h-[34%] bg-gradient-to-t from-[var(--horizon)] to-transparent" />
      </div>

      {/* top bar */}
      <header className="relative z-10 flex items-start justify-between gap-3 max-sm:flex-col-reverse max-sm:items-stretch px-5 pt-5 sm:px-8 sm:pt-6">
        <p className="min-w-[72px] text-white">
          <span className="block text-[11px] font-semibold tracking-[0.08em] uppercase opacity-80">{zone}</span>
          <span className="block text-[17px] leading-tight font-semibold">{time}</span>
        </p>

        <nav className="glass flex w-full max-w-[620px] items-center justify-between rounded-full py-2 pr-2 pl-2.5">
          <a href="#top" className="flex min-w-0 items-center gap-2.5 rounded-full pr-2 sm:gap-3 sm:pr-3 text-[#0F1E3D] dark:text-white">
            <Avatar className="size-10 text-[14px]" />
            <span className="truncate text-[14px] font-bold whitespace-nowrap uppercase sm:text-[17px] sm:tracking-[0.02em]">{profile.name}</span>
          </a>
          <div className="flex shrink-0 items-center gap-0.5 sm:gap-1">
            <ThemeToggle className="text-[#0F1E3D] hover:bg-white/30 focus-visible:outline-white dark:text-white" />
            <Link
              href="/#contact"
              className="rounded-full bg-[#0F1E3D] px-3.5 py-2.5 text-[15px] sm:px-4 font-semibold text-white transition hover:bg-[#1c3160] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white dark:bg-white dark:text-[#0F1E3D] dark:hover:bg-white/85"
            >
              Contact
            </Link>
          </div>
        </nav>

        <span className="hidden min-w-[72px] md:block" aria-hidden />
      </header>

      {/* body */}
      <div id="top" className="relative grid flex-1 items-center gap-10 px-6 pt-10 pb-8 sm:px-14 lg:grid-cols-[1.1fr_1fr] lg:px-20">
        <div className="px-hero-text relative z-10 text-white [text-shadow:0_2px_18px_rgba(15,30,61,0.28)]">
          <p className="mb-2 text-[clamp(20px,2.2vw,30px)] font-medium">
            Hey, I'm <strong className="font-bold">{profile.firstName}</strong>
          </p>
          <h1 id="hero-title" className="leading-none">
            <span className="block text-[clamp(64px,10.5vw,176px)] font-semibold tracking-[-0.055em]">{hero.headline}</span>
            <span className="font-script -mt-[0.18em] block -rotate-3 pl-[18%] text-[clamp(64px,9vw,150px)] font-bold">{hero.script}</span>
          </h1>
          <p className="mt-6 max-w-[34ch] text-[clamp(16px,1.5vw,21px)] leading-snug text-white/85">{hero.description}</p>
        </div>

        <Orbit />
      </div>
    </section>
  );
}

function Orbit() {
  return (
    <div aria-hidden className="px-hero-orbit orbit relative mx-auto aspect-square w-full max-w-[560px] max-lg:max-w-[420px] max-lg:opacity-90">
      <span className="absolute inset-[22%] rounded-full border border-white/25" />
      <span className="absolute inset-[4%] rounded-full border border-white/20" />

      {[0, 1].map((ring) => (
        <div key={ring} className={cn("orbit__ring absolute inset-0", ring === 1 && "orbit__ring--outer")}>
          {tiles
            .filter((t) => t.ring === ring)
            .map(({ icon: Icon, angle, label, tile, color }) => (
              <span
                key={label}
                className="absolute top-1/2 left-1/2"
                style={{ transform: `rotate(${angle}deg) translateX(var(--r${ring})) rotate(${-angle}deg)` }}
              >
                <span
                  className={cn(
                    "orbit__tile -mt-7 -ml-7 grid size-14 place-items-center rounded-[16px] shadow-[0_10px_24px_-8px_rgba(15,30,61,0.45)] ring-1 ring-black/5 sm:size-16 sm:-mt-8 sm:-ml-8 sm:rounded-[18px]",
                    tile,
                  )}
                  title={label}
                >
                  <Icon className={cn("size-7 sm:size-8", color)} strokeWidth={2.2} />
                </span>
              </span>
            ))}
        </div>
      ))}

      <div className="absolute inset-0 grid place-items-center">
        <Avatar className="float size-[30%] text-[clamp(36px,5vw,64px)] shadow-[0_24px_50px_-18px_rgba(15,30,61,0.55)]" />
      </div>
    </div>
  );
}
