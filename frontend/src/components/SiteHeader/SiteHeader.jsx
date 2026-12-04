import './SiteHeader.css';

export function SiteHeader({ profile }) {
  return (
    <header className="site-header" id="top">
      <div className="container site-header__inner">
        <a className="site-header__name" href="#top" aria-label={`${profile.name}, back to top`}>
          {profile.name}
        </a>
        <p className="site-header__role">{profile.role}</p>
      </div>
    </header>
  );
}
