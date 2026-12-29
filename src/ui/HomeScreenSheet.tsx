/**
 * iPhone Safari can't put a web page in full screen; added to the Home Screen the game opens as a full-screen app.
 * This sheet shows how, in three steps. Generic: no case knowledge.
 */
export function HomeScreenSheet({ onClose, onPlay }: { onClose: () => void; onPlay?: () => void }) {
  return (
    <div className="a2hs" role="dialog" aria-modal="true" aria-label="Play full screen" onClick={onClose}>
      <div className="a2hs-sheet" onClick={(e) => e.stopPropagation()}>
        <i className="a2hs-grab" aria-hidden="true" />
        <h2>Play full screen</h2>
        <p className="muted">Safari on iPhone keeps its bars on web pages. Add Nightdesk to your Home Screen and it opens full screen, like an app. Your saves come along.</p>
        <ol className="a2hs-steps">
          <li>
            <span className="a2hs-ico" aria-hidden="true">
              <svg viewBox="0 0 24 24"><path d="M12 3v12M7.5 7.5 12 3l4.5 4.5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" /><path d="M8 10H6a1 1 0 0 0-1 1v9a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-9a1 1 0 0 0-1-1h-2" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" /></svg>
            </span>
            <span>
              Tap <strong>Share</strong> in Safari's bar
            </span>
          </li>
          <li>
            <span className="a2hs-ico" aria-hidden="true">
              <svg viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="4" fill="none" stroke="currentColor" strokeWidth="1.9" /><path d="M12 8.5v7M8.5 12h7" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" /></svg>
            </span>
            <span>
              Choose <strong>Add to Home Screen</strong>
            </span>
          </li>
          <li>
            <span className="a2hs-ico app" aria-hidden="true">N</span>
            <span>
              Open <strong>Nightdesk</strong> from your Home Screen
            </span>
          </li>
        </ol>
        {onPlay && (
          <button className="primary" onClick={onPlay}>
            Play here for now
          </button>
        )}
        <button className="ghost" onClick={onClose}>
          Close
        </button>
      </div>
    </div>
  );
}
