/** Shapes are CSS, so their colors and proportions remain easy to customize. */
export function FormaPreview() {
  return (
    <div className="preview-window forma-preview">
      <div className="preview-bar"><span>forma</span><span>Objects for everyday</span></div>
      <p className="preview-title">Less, but better.</p>
      <div className="forma-preview__products">
        <div>
          <div className="forma-preview__tile"><div className="forma-preview__vessel" /></div>
          <p className="forma-preview__label">Everyday vessel</p>
        </div>
        <div>
          <div className="forma-preview__tile forma-preview__tile--stone"><div className="forma-preview__vessel" /></div>
          <p className="forma-preview__label">Table collection</p>
        </div>
      </div>
    </div>
  );
}
