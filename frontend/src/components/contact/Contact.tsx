import { contact } from "@/lib/content";
import { safeWebUrl } from "@/lib/api";
import { ContactForm } from "./ContactForm";
import { SocialIcon, hasSocialIcon } from "./SocialIcon";

export function Contact() {
  const socials = contact.socials.flatMap((s) => {
    const url = safeWebUrl(s.url);
    return url ? [{ ...s, url }] : [];
  });

  return (
    <section id="contact" aria-labelledby="contact-title" className="page-bg scroll-mt-4 border-t border-[var(--line)] px-6 pt-16 pb-24 sm:px-14 sm:pt-20 lg:px-20">
      <div className="grid gap-10 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
        <div>
          <h2 id="contact-title" className="px-rise text-[clamp(28px,3.2vw,44px)] leading-tight font-semibold tracking-[-0.03em]">
            {contact.title}
          </h2>
          {contact.email && (
            <p className="mt-6 text-[17px] font-medium">
              <a href={`mailto:${contact.email}`} className="underline underline-offset-4">{contact.email}</a>
            </p>
          )}
          {socials.length > 0 && (
            <ul className="px-rise mt-6 flex flex-wrap gap-2">
              {socials.map((s) => (
                <li key={s.url}>
                  <a
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${s.label} (opens in a new tab)`}
                    title={s.label}
                    className="grid size-12 place-items-center rounded-full border border-[var(--line)] transition hover:bg-[#0F1E3D] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] dark:hover:bg-white dark:hover:text-[#0F1E3D]"
                  >
                    {hasSocialIcon(s.icon) ? <SocialIcon name={s.icon!} className="size-5" /> : <span className="text-[13px] font-semibold">{s.label.slice(0, 2)}</span>}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
        {contact.enableForm && (
          <div className="px-drift card relative p-6 sm:p-8">
            <ContactForm />
          </div>
        )}
      </div>
    </section>
  );
}
