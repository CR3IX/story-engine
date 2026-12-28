/**
 * Archive: an app that holds evidence (by default every `search`; any evidence can say "app": "archive").
 * With one piece it opens straight into it (a call archive, a mail backup, a cloud drive); with several it
 * lists them. Generic: the same view serves any app id a case points evidence at.
 */
import type { AppProps, BadgeProps } from '../../phone/types';
import { AppScreen } from '../../phone/AppScreen';
import { status } from '../../engine/runtime';
import { EvidenceDetail, hostApp } from '../evidence/Evidence';

const hosted = (p: BadgeProps) => p.ctx.def.evidence.filter((e) => hostApp(p.ctx.def, e, p.phone.setup.apps) === p.id && status(e, p.save) !== 'hidden');

export const hostedBadge = (p: BadgeProps) => hosted(p).filter((e) => status(e, p.save) === 'open' && !p.save.seen[e.id]).length;

export function HostedEvidenceApp(props: AppProps) {
  const { phone, ctx, session, id } = props;
  const list = hosted(props);
  const name = phone.setup.names[id] ?? ctx.def.registry.app(id)?.name ?? id;
  if (list.length === 1) return <EvidenceDetail session={session} id={list[0].id} ctx={ctx} onBack={() => phone.back()} backLabel="" />;
  return (
    <AppScreen className="hostedapp" large={name} title={name}>
      {!list.length && <p className="empty">Nothing here yet.</p>}
      <ul className="listgroup">
        {list.map((e) => (
          <li key={e.id}>
            <button className="hostedrow" onClick={() => phone.open(id, { evidence: e.id })}>
              <strong>{e.title}</strong>
              <span className="muted">{status(e, props.save) === 'solved' ? 'Done' : e.prompt}</span>
            </button>
          </li>
        ))}
      </ul>
    </AppScreen>
  );
}
