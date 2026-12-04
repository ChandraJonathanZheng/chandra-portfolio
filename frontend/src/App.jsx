import { SiteHeader } from './components/SiteHeader/SiteHeader.jsx';
import { Hero } from './components/Hero/Hero.jsx';
import { SelectedWork } from './components/SelectedWork/SelectedWork.jsx';
import { About } from './components/About/About.jsx';
import { Contact } from './components/Contact/Contact.jsx';
import { SiteFooter } from './components/SiteFooter/SiteFooter.jsx';
import { PageState } from './components/PageState/PageState.jsx';
import { usePortfolio } from './hooks/usePortfolio.js';

/** Change the order of these components to rearrange the page. */
export default function App() {
  const { content, status, reload, designMode } = usePortfolio();

  if (status !== 'ready') {
    return <PageState status={status} onRetry={reload} />;
  }

  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <SiteHeader profile={content.profile} />
      <main id="main">
        <Hero content={content.hero} />
        <div className="container">
          <SelectedWork content={content.work} projects={content.projects} />
          <About content={content.about} />
          <Contact content={content.contact} designMode={designMode} />
        </div>
      </main>
      <SiteFooter name={content.profile.name} note={content.footer.note} />
    </>
  );
}
