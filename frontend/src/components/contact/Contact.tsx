import { contact } from "@/lib/content";
import { safeWebUrl } from "@/lib/api";
import { ContactForm } from "./ContactForm";

export function Contact() {
  const socials = contact.socials.flatMap((s) => {
    const url = safeWebUrl(s.url);
    return url ? [{ ...s, url }] : [];
  });
  const hasLinks = Boolean(contact.email) || socials.length > 0;

  return (
    <section id="contact" aria-labelledby="contact-title" className="page-bg scroll-mt-4 border-t border-[var(--line)] px-6 pt-16 pb-24 sm:px-14 sm:pt-20 lg:px-20">
      <div className="grid gap-10 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
        <div>
          <h2 id="contact-title" className="text-[clamp(28px,3.2vw,44px)] leading-tight font-semibold tracking-[-0.03em]">
            {contact.title}
          </h2>
          {hasLinks && (
            <ul className="mt-6 grid gap-2 text-[17px] font-medium">
              {contact.email && (
                <li><a href={`mailto:${contact.email}`} className="underline underline-offset-4">{contact.email}</a></li>
              )}
              {socials.map((s) => (
                <li key={s.url}>
                  <a href={s.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">
                    {s.label} ↗<span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
        {contact.enableForm && (
          <div className="card relative p-6 sm:p-8">
            <ContactForm />
          </div>
        )}
      </div>
    </section>
  );
}
