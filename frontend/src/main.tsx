import { StrictMode, useEffect } from "react";
import { createRoot } from "react-dom/client";
import { Hero } from "@/components/Hero";
import { Showcase } from "@/components/work/Showcase";
import { Contact } from "@/components/contact/Contact";
import { Experience } from "@/components/Experience";
import { TechStack } from "@/components/TechStack";
import { ProjectPage } from "@/components/work/ProjectPage";
import { scrollToHash, usePath } from "@/lib/router";
import "./index.css";

function App() {
  const path = usePath();
  // The content renders after load, so the browser can't jump to a #hash on its own.
  useEffect(() => scrollToHash(window.location.hash), []);

  const project = path.match(/^\/work\/([^/]+)\/?$/);
  if (project) return <ProjectPage id={decodeURIComponent(project[1])} />;

  return (
    <main>
      <Hero />
      <Showcase />
      <Experience />
      <TechStack />
      <Contact />
    </main>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
