import './SiteFooter.css';

export function SiteFooter({ name, note }) {
  return (
    <footer className="site-footer">
      <div className="container">
        <p>© {new Date().getFullYear()} {name} · {note}</p>
      </div>
    </footer>
  );
}
