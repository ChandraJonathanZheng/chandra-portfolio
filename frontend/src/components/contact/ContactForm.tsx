import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { ApiError, sendContact, type ContactValues } from "@/lib/api";
import { cn } from "@/lib/utils";

type Field = "name" | "email" | "message";
type Errors = Partial<Record<Field, string>>;

const empty: ContactValues = { name: "", email: "", message: "", website: "" };

/** Same limits as backend/Endpoints/ContactEndpoints.cs, checked here first to save a round trip. */
function validate(v: ContactValues): Errors {
  const errors: Errors = {};
  if (v.name.length < 2 || v.name.length > 100) errors.name = "Enter a name between 2 and 100 characters.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email) || v.email.length > 254) errors.email = "Enter a valid email address.";
  if (v.message.length < 10 || v.message.length > 5000) errors.message = "Write between 10 and 5,000 characters.";
  return errors;
}

const input =
  "mt-2 block w-full rounded-xl border border-[var(--line)] bg-white px-4 py-3 text-[16px] text-[#0F1E3D] outline-none transition " +
  "placeholder:text-[#8A94A6] focus:border-[#2563EB] focus:ring-3 focus:ring-[#2563EB]/20 disabled:opacity-60 " +
  "aria-invalid:border-[#DC2626] dark:bg-white/5 dark:text-white";

export function ContactForm() {
  const [values, setValues] = useState(empty);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [failure, setFailure] = useState("");
  const [sentTo, setSentTo] = useState("");
  const form = useRef<HTMLFormElement>(null);
  const pending = useRef<AbortController | null>(null);

  useEffect(() => () => pending.current?.abort(), []);

  const focus = (field: string) =>
    requestAnimationFrame(() => (form.current?.elements.namedItem(field) as HTMLElement | null)?.focus());

  function update(e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    const { name, value } = e.target;
    setValues((v) => ({ ...v, [name]: value }));
    setErrors((er) => ({ ...er, [name]: undefined }));
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (status === "sending") return;
    const data = Object.fromEntries(Object.entries(values).map(([k, v]) => [k, v.trim()])) as ContactValues;
    const fieldErrors = validate(data);
    setErrors(fieldErrors);
    setFailure("");
    const first = Object.keys(fieldErrors)[0];
    if (first) return focus(first);

    const controller = new AbortController();
    pending.current = controller;
    const timeout = window.setTimeout(() => controller.abort(), 20_000);
    setStatus("sending");
    try {
      await sendContact(data, controller.signal);
      setSentTo(data.email);
      setValues(empty);
      setStatus("sent");
    } catch (err) {
      const server = err instanceof ApiError ? err : null;
      const serverErrors: Errors = Object.fromEntries(
        Object.entries(server?.errors ?? {}).map(([k, msgs]) => [k.toLowerCase(), msgs[0]]),
      );
      setErrors(serverErrors);
      setStatus("idle");
      setFailure(
        server?.status === 429
          ? "Too many messages in a short time. Wait a minute, then send it again."
          : "Your message wasn't sent. Check your connection and send it again.",
      );
      const firstServer = Object.keys(serverErrors)[0];
      if (firstServer) focus(firstServer);
    } finally {
      window.clearTimeout(timeout);
      pending.current = null;
    }
  }

  if (status === "sent") {
    return (
      <div role="status" className="grid content-start gap-3">
        <h3 className="text-[22px] font-semibold tracking-[-0.02em]">Message sent</h3>
        <p className="text-[var(--muted)]">I'll reply to {sentTo}.</p>
        <button type="button" onClick={() => setStatus("idle")} className="justify-self-start font-medium underline underline-offset-4">
          Write another message
        </button>
      </div>
    );
  }

  const sending = status === "sending";
  const fieldProps = (name: Field) => ({
    id: `contact-${name}`,
    name,
    value: values[name],
    onChange: update,
    disabled: sending,
    "aria-invalid": Boolean(errors[name]) || undefined,
    "aria-describedby": errors[name] ? `contact-${name}-error` : undefined,
    className: input,
  });
  const error = (name: Field) =>
    errors[name] && <p id={`contact-${name}-error`} className="mt-2 text-[14px] text-[#DC2626] dark:text-[#FCA5A5]">{errors[name]}</p>;

  return (
    <form ref={form} onSubmit={submit} noValidate aria-busy={sending} className="grid gap-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-name" className="text-[15px] font-medium">Name</label>
          <input {...fieldProps("name")} autoComplete="name" maxLength={100} />
          {error("name")}
        </div>
        <div>
          <label htmlFor="contact-email" className="text-[15px] font-medium">Email</label>
          <input {...fieldProps("email")} type="email" autoComplete="email" maxLength={254} placeholder="name@company.com" />
          {error("email")}
        </div>
      </div>
      <div>
        <label htmlFor="contact-message" className="text-[15px] font-medium">Message</label>
        <textarea {...fieldProps("message")} rows={6} maxLength={5000} className={cn(input, "resize-y")} />
        {error("message")}
      </div>

      {/* Hidden from people; bots that fill every field get rejected by the API. */}
      <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="contact-website">Website</label>
        <input id="contact-website" name="website" tabIndex={-1} autoComplete="off" value={values.website} onChange={update} />
      </div>

      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
        <button
          type="submit"
          disabled={sending}
          className="rounded-full bg-[#0F1E3D] px-6 py-3 text-[15px] font-semibold text-white transition hover:bg-[#1c3160] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] disabled:opacity-60 dark:bg-white dark:text-[#0F1E3D] dark:hover:bg-white/85"
        >
          {sending ? "Sending…" : "Send message"}
        </button>
        <p className="text-[14px] text-[var(--muted)]">Your name, email and message are stored so I can reply.</p>
      </div>
      {failure && <p role="alert" className="text-[15px] text-[#DC2626] dark:text-[#FCA5A5]">{failure}</p>}
    </form>
  );
}
