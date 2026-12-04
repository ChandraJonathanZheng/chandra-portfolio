import './About.css';

export function About({ content }) {
  return (
    <section className="about" id="about" aria-labelledby="about-title">
      <h2 id="about-title">{content.title}</h2>
      <p className="about__description">{content.description}</p>
      <p className="about__skills">{content.skills.join(' / ')}</p>
    </section>
  );
}
