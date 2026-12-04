import './Hero.css';

export function Hero({ content }) {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="container">
        <p className="hero__eyebrow">{content.eyebrow}</p>
        <h1 className="hero__title" id="hero-title">{content.title}</h1>
        <p className="hero__description">{content.description}</p>
      </div>
    </section>
  );
}
