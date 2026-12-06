import data from "../../../content/portfolio.json";

export type StorySection = { heading: string; body: string };

export type Project = {
  id: string;
  name: string;
  category: string;
  description: string;
  technologies: string[];
  preview: string | null;
  imageUrl: string | null;
  imageAlt: string;
  demoUrl: string | null;
  sourceUrl: string | null;
  /** The case study shown on /work/:id. Sections render in order; an empty list shows none. */
  story?: StorySection[];
};

export type Social = { label: string; url: string };

export type ContactContent = {
  title: string;
  /** Shown as a mailto link when set. */
  email: string;
  socials: Social[];
  enableForm: boolean;
};

export const profile = data.profile;
export const hero = data.hero;
export const work = data.work;
export const projects = data.projects as Project[];
export const contact = data.contact as ContactContent;
