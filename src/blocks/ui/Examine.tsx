/**
 * The gentle examine marker (docs/visual-evidence-v4.md rule 3): a small magnifier badge on a photo, a chat
 * attachment, an album or a page that holds something to examine, and a card with the detective's own note.
 * Shown only while the evidence is open (not yet solved). Plain components over BlockContext.
 */
import type { BlockContext } from '../types';
import type { EvidenceDef } from '../../engine/types';
import { CoverArt } from '../../phone/AppScreen';
import { resolvePhone } from '../../phone/config';
import { leadById, leadCleared, leadPlace } from '../../engine/visual';

/** The marker itself: a magnifier in a soft pulsing ring. */
export function ExamineMark({ label = 'Examine', small }: { label?: string; small?: boolean }) {
  return (
    <span className={`exmark ${small ? 'small' : ''}`} aria-label={label} role="img">
      <svg viewBox="0 0 20 20" aria-hidden="true">
        <circle cx="8.5" cy="8.5" r="5" fill="none" stroke="currentColor" strokeWidth="2.1" />
        <path d="M12.3 12.3l4.4 4.4" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" />
      </svg>
      {!small && <span>{label}</span>}
    </span>
  );
}

/** The picture an evidence item shows: its thumb, else its config's picture (inspect, riddle scene, first item). */
export function evidencePicture(ev: EvidenceDef, ctx: BlockContext): string | undefined {
  if (ev.thumb) return ctx.art(ev.thumb);
  if (ev.presentation?.photo) return ctx.art(ev.presentation.photo);
  const c = (ev.config ?? {}) as { picture?: string; scene?: string; wallpaper?: string; pictures?: { art: string }[]; items?: { art?: string }[]; left?: { art?: string }[] };
  return c.picture ?? c.scene ?? c.pictures?.[0]?.art ?? c.items?.[0]?.art ?? c.left?.[0]?.art ?? c.wallpaper;
}

/**
 * A card at the top of an album or a page (or over a locked one): the picture with the marker, the detective's
 * note and a button. `locked`: the place stays shut until this is solved.
 */
export function ExamineCard({ ev, ctx, locked }: { ev: EvidenceDef; ctx: BlockContext; locked?: boolean }) {
  const pic = evidencePicture(ev, ctx);
  const note = ev.presentation?.note ?? ev.prompt;
  return (
    <button className={`excard ${locked ? 'locked' : ''}`} onClick={() => ctx.openEvidence(ev.id)}>
      <span className="excard-pic">
        {pic ? <CoverArt src={pic} /> : null}
        <ExamineMark small />
      </span>
      <span className="excard-text">
        <span className="excard-kicker">{locked ? 'Locked' : (ev.presentation?.marker ?? 'Something to examine')}</span>
        <strong>{ev.title}</strong>
        <span className="excard-note">{note}</span>
      </span>
      <span className="excard-go">{locked ? 'Unlock' : 'Examine'}</span>
    </button>
  );
}

/**
 * Under a message tagged #lead:<id>: the lead as a chip with the app it points into. Tap opens the exact place;
 * once the lead is cleared it reads as followed.
 */
export function LeadChips({ ids, ctx }: { ids: string; ctx: BlockContext }) {
  const def = ctx.def;
  const apps = resolvePhone(def).apps;
  const leads = ids.split(/[\s,]+/).map((id) => leadById(def, id)).filter(Boolean);
  if (!leads.length) return null;
  return (
    <span className="leadchips">
      {leads.map((l) => {
        const done = leadCleared(l!, ctx.save);
        const place = leadPlace(def, l!, apps);
        const name = place ? (def.phone?.names?.[place.app] ?? def.registry.app(place.app)?.name ?? place.app) : '';
        return (
          <button key={l!.id} className={`leadchip ${done ? 'done' : ''}`} disabled={done || !place || !ctx.openApp} onClick={() => place && ctx.openApp?.(place.app, place.params)}>
            {done ? (
              <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
            ) : (
              <svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5" fill="none" stroke="currentColor" strokeWidth="2.1" /><path d="M12.3 12.3l4.4 4.4" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" /></svg>
            )}
            {done ? 'Lead followed' : `Lead · ${name}`}
          </button>
        );
      })}
    </span>
  );
}
