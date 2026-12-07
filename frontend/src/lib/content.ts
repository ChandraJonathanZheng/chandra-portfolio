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

export type Social = { label: string; url: string; icon?: string };

export type Role = { company: string; role: string; start: string; /** null while it is the current job. */ end: string | null };

export type ContactContent = {
  title: string;
  /** Shown as a mailto link when set. */
  email: string;
  socials: Social[];
  enableForm: boolean;
};

/** `icon` names a file in public/tech/ (without .svg); null shows the name's initials instead. */
export type Tech = { name: string; icon: string | null };

export const profile = data.profile;
export const hero = data.hero;
export const work = data.work;
export const projects = data.projects as Project[];
export const contact = data.contact as ContactContent;
export const experience = data.experience as { title: string; roles: Role[] };
export const stack = data.stack as { title: string; items: Tech[] };
