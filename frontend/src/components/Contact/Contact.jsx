import { ContactForm } from '../ContactForm/ContactForm.jsx';
import { safeWebUrl } from '../../lib/api.js';
import './Contact.css';

export function Contact({ content, designMode }) {
  const socials = (content.socials || []).filter((link) => safeWebUrl(link.url));
  return (
    <section className="contact" id="contact" aria-labelledby="contact-title">
      <h2 id="contact-title">{content.title}</h2>
      <p className="contact__description">{content.description}</p>

      {(content.email || socials.length > 0) && (
        <div className="contact__links">
          {content.email && <a href={`mailto:${encodeURIComponent(content.email)}`}>{content.email}</a>}
          {socials.map((link) => (
            <a key={link.url} href={safeWebUrl(link.url)} target="_blank" rel="noopener noreferrer">
              {link.label}<span className="visually-hidden"> (opens in a new tab)</span>
            </a>
          ))}
        </div>
      )}

      {content.enableForm && (
        <details className="contact__form-disclosure">
          <summary>
            {content.buttonLabel || 'Start a conversation'}
            <span className="contact__toggle" aria-hidden="true" />
          </summary>
          <ContactForm designMode={designMode} />
        </details>
      )}
    </section>
  );
}
