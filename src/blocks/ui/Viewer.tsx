import { useState, type ReactNode } from 'react';

/** Full-screen viewer with zoom; pans by native scrolling. */
export function Viewer({ children, onClose, title, start = 0, caption }: { children: ReactNode; onClose: () => void; title: string; start?: number; caption?: string }) {
  const [z, setZ] = useState(start);
  return (
    <div className="viewer" role="dialog" aria-label={title}>
      <div className="viewerbar">
        <button className="ghost" onClick={() => setZ(Math.max(0, z - 1))} aria-label="Zoom out">−</button>
        <span className="muted">{z === 0 ? 'Fit' : `${z + 1}×`}</span>
        <button className="ghost" onClick={() => setZ(Math.min(4, z + 1))} aria-label="Zoom in">+</button>
        <strong className="viewertitle">{title}</strong>
        <button className="primary" onClick={onClose}>Done</button>
      </div>
      <div className={`viewerpane ${z === 0 ? 'fit' : ''}`}>
        <div style={z === 0 ? { width: '100%' } : { width: `${(z + 1) * 100}%` }}>{children}</div>
      </div>
      {caption && <p className="viewercap">{caption}</p>}
    </div>
  );
}
