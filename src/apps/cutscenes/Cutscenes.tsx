/**
 * Cutscenes: every cutscene seen so far, in order, to watch again. The list comes from save data
 * (`save.cutscenes`, kept by the cutscene block); playing one asks the registry for the story block of
 * tag "cutscene" and shows its Takeover. The app knows nothing else about cutscenes.
 */
import type { AppProps } from '../../phone/types';
import type { CaseSave } from '../../engine/types';
import { AppScreen } from '../../phone/AppScreen';

interface Seen {
  id: string;
  title?: string;
}

/** save.cutscenes as a list, whatever its shape (ids, or objects with an id). */
export function seenCutscenes(save: CaseSave): Seen[] {
  const raw = (save as CaseSave & { cutscenes?: unknown }).cutscenes;
  const list: unknown[] = Array.isArray(raw) ? raw : raw && typeof raw === 'object' ? Object.keys(raw as object) : [];
  const out: Seen[] = [];
  for (const x of list) {
    if (typeof x === 'string') out.push({ id: x });
    else if (x && typeof x === 'object' && typeof (x as Seen).id === 'string') out.push({ id: (x as Seen).id, title: (x as Seen).title });
  }
  return out.filter((s, i) => out.findIndex((o) => o.id === s.id) === i);
}

const pretty = (id: string) => id.replace(/[_-]+/g, ' ').replace(/^\w/, (c) => c.toUpperCase());

export function CutscenesApp({ phone, ctx, save }: AppProps) {
  const list = seenCutscenes(save);
  const player = ctx.def.registry.storyBlock('cutscene')?.Takeover;
  const titles = (ctx.def as unknown as { cutscenes?: Record<string, { title?: string }> }).cutscenes ?? {};
  return (
    <AppScreen className="cutscenesapp" large="Cutscenes" title="Cutscenes">
      <p className="subline">Every scene you have watched, in order.</p>
      {!list.length && <p className="empty">No cutscenes yet.</p>}
      <ol className="scenelist">
        {list.map((s, i) => (
          <li key={s.id}>
            <button className="scenerow" disabled={!player} onClick={() => phone.playTakeover('cutscene', s.id)}>
              <span className="scenenum">{i + 1}</span>
              <span className="scenetitle">{s.title ?? titles[s.id]?.title ?? pretty(s.id)}</span>
              <span className="sceneplay" aria-hidden="true">
                <svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z" fill="currentColor" /></svg>
              </span>
            </button>
          </li>
        ))}
      </ol>
      {!player && list.length > 0 && <p className="muted pad">The cutscene player isn't installed.</p>}
    </AppScreen>
  );
}
