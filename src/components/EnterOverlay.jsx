export default function EnterOverlay({ visible, onEnter, brandTitle }) {
  return (
    <div
      className={`enter-overlay ${visible ? 'is-visible' : 'is-hidden'}`}
      role="button"
      tabIndex={visible ? 0 : -1}
      aria-label="Click anywhere to enter and enable audio"
      onClick={onEnter}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onEnter();
        }
      }}
    >
      <div className="enter-overlay-inner">
        <div className="enter-brand">{brandTitle}</div>
        <div className="enter-prompt">
          <span className="section-badge-dot" aria-hidden="true" />
          <span>click anywhere to enter</span>
        </div>
      </div>
    </div>
  );
}
