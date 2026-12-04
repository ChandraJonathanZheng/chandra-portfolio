import { useEffect, useState } from 'react';
import { getPortfolio } from '../lib/api.js';

const designMode = import.meta.env.MODE === 'design';

export function usePortfolio() {
  const [content, setContent] = useState(null);
  const [status, setStatus] = useState('loading');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    setStatus('loading');

    const timeout = setTimeout(() => controller.abort(), 12000);
    const fetchContent = designMode
      ? import('@content/portfolio.json').then((module) => module.default)
      : getPortfolio(controller.signal);

    fetchContent.then((data) => {
      if (!data?.profile?.name || !data.hero || !data.work || !Array.isArray(data.projects)
          || !data.about || !data.contact || !data.footer) {
        throw new Error('Invalid portfolio content.');
      }
      if (active) {
        setContent(data);
        setStatus('ready');
        document.title = `${data.profile.name} — Full-stack developer`;
      }
    }).catch(() => {
      if (active) setStatus('error');
    }).finally(() => clearTimeout(timeout));

    return () => {
      active = false;
      clearTimeout(timeout);
      controller.abort();
    };
  }, [attempt]);

  return { content, status, designMode, reload: () => setAttempt((value) => value + 1) };
}
