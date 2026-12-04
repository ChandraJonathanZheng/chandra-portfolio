import { useEffect, useRef, useState } from 'react';
import { sendContact } from '../../lib/api.js';
import './ContactForm.css';

const emptyValues = { name: '', email: '', message: '', website: '' };

function validate(values) {
  const errors = {};
  if (values.name.length < 2 || values.name.length > 100) errors.name = 'Please enter a name between 2 and 100 characters.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email) || values.email.length > 254) errors.email = 'Please enter a valid email address.';
  if (values.message.length < 10 || values.message.length > 5000) errors.message = 'Please write between 10 and 5,000 characters.';
  return errors;
}

export function ContactForm({ designMode = false }) {
  const [values, setValues] = useState(emptyValues);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle');
  const [feedback, setFeedback] = useState('');
  const formRef = useRef(null);
  const requestRef = useRef(null);

  useEffect(() => () => requestRef.current?.abort(), []);

  function focusField(field) {
    requestAnimationFrame(() => formRef.current?.elements.namedItem(field)?.focus());
  }

  function update(event) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
  }

  async function submit(event) {
    event.preventDefault();
    if (designMode || status === 'submitting') return;
    const data = Object.fromEntries(Object.entries(values).map(([key, value]) => [key, value.trim()]));
    const fieldErrors = validate(data);
    setErrors(fieldErrors);
    setFeedback('');
    if (Object.keys(fieldErrors).length) {
      focusField(Object.keys(fieldErrors)[0]);
      return;
    }

    const controller = new AbortController();
    requestRef.current = controller;
    const timeout = setTimeout(() => controller.abort(), 20000);
    setStatus('submitting');
    try {
      await sendContact(data, controller.signal);
      setStatus('success');
      setValues(emptyValues);
    } catch (error) {
      const serverErrors = Object.fromEntries(
        Object.entries(error.errors || {}).map(([key, messages]) => [key.toLowerCase(), Array.isArray(messages) ? messages[0] : messages]),
      );
      setErrors(serverErrors);
      setStatus('error');
      setFeedback(error.status === 429
        ? 'A few messages have arrived at once. Please try again in a minute.'
        : 'We couldn’t confirm your message. Please check the fields or try again shortly.');
      if (Object.keys(serverErrors).length) focusField(Object.keys(serverErrors)[0]);
    } finally {
      clearTimeout(timeout);
      requestRef.current = null;
    }
  }

  if (status === 'success') {
    return (
      <div className="contact-form__success" role="status" aria-live="polite">
        <h3>Thank you for reaching out.</h3>
        <p>Your message has been saved.</p>
        <button type="button" className="contact-form__again" onClick={() => setStatus('idle')}>Write another message</button>
      </div>
    );
  }

  return (
    <form ref={formRef} className="contact-form" onSubmit={submit} noValidate aria-busy={status === 'submitting'}>
      {designMode && <p className="contact-form__note">Messages aren’t submitted in this preview.</p>}
      <div className="contact-form__row">
        <div className="contact-form__field">
          <label htmlFor="contact-name">Your name</label>
          <input id="contact-name" name="name" autoComplete="name" required minLength={2} maxLength={100} value={values.name} onChange={update} aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? 'contact-name-error' : undefined} disabled={status === 'submitting'} />
          {errors.name && <p className="contact-form__error" id="contact-name-error">{errors.name}</p>}
        </div>
        <div className="contact-form__field">
          <label htmlFor="contact-email">Your email</label>
          <input id="contact-email" name="email" type="email" autoComplete="email" required maxLength={254} value={values.email} onChange={update} aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? 'contact-email-error' : undefined} disabled={status === 'submitting'} />
          {errors.email && <p className="contact-form__error" id="contact-email-error">{errors.email}</p>}
        </div>
      </div>
      <div className="contact-form__field">
        <label htmlFor="contact-message">What would you like to build?</label>
        <textarea id="contact-message" name="message" rows={5} required minLength={10} maxLength={5000} value={values.message} onChange={update} aria-invalid={Boolean(errors.message)} aria-describedby={errors.message ? 'contact-message-error' : undefined} disabled={status === 'submitting'} />
        {errors.message && <p className="contact-form__error" id="contact-message-error">{errors.message}</p>}
      </div>
      <div className="contact-form__honeypot" aria-hidden="true">
        <label htmlFor="contact-website">Leave this field empty</label>
        <input id="contact-website" name="website" tabIndex={-1} autoComplete="off" value={values.website} onChange={update} />
      </div>
      <p className="contact-form__note">Your name, email and message will be saved so I can reply.</p>
      <button className="contact-form__submit" type="submit" disabled={designMode || status === 'submitting'}>
        {status === 'submitting' ? 'Saving your message…' : 'Send message'}
      </button>
      {feedback && <p className="contact-form__error" role="alert">{feedback}</p>}
    </form>
  );
}
