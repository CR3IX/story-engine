/**
 * Archive: an app that holds evidence (by default every `search`; any evidence can say "app": "archive").
 * With one piece it opens straight into it (a call archive, a mail backup, a cloud drive); with several it
 * lists them. Generic: the same view serves any app id a case points evidence at.
 */
import { useLayoutEffect, useRef } from 'react';
import type { AppProps, BadgeProps } from '../../phone/types';
import type { CaseSession } from '../../engine/session';
import type { EvidenceDef } from '../../engine/types';
import { AppScreen } from '../../phone/AppScreen';
import { logicalStatus, searchableRecords, status } from '../../engine/runtime';
import { EvidenceDetail, hostApp } from '../evidence/Evidence';
import { withOpenRecord } from '../../blocks/evidence/v3/search';

const hosted = (p: BadgeProps) => p.ctx.def.evidence.filter((e) => hostApp(p.ctx.def, e, p.phone.setup.apps) === p.id && status(e, p.save) !== 'hidden');

/** Evidence this app holds that the case has handed over, delivered to the screen yet or not (a door may run ahead of the feed). */
const handedHere = (p: BadgeProps) => p.ctx.def.evidence.filter((e) => hostApp(p.ctx.def, e, p.phone.setup.apps) === p.id && logicalStatus(e, p.save) !== 'hidden');

export const hostedBadge = (p: BadgeProps) => hosted(p).filter((e) => status(e, p.save) === 'open' && !p.save.seen[e.id]).length;

/**
 * The evidence in `list` that can show archive record `record` now (its config names an archive holding the record,
 * and the record's own gate holds), for a door or a link that opens the app at { record }. The app looks among the
 * evidence handed over to it, so a solve's door that runs ahead of the feed still lands on the record.
 */
export function recordHost(p: BadgeProps, list: EvidenceDef[], record: string): EvidenceDef | undefined {
  return list.find((e) => {
    const archive = (e.config as { archive?: unknown } | undefined)?.archive;
    return typeof archive === 'string' && searchableRecords(p.ctx.def, archive, p.save).some((r) => r.id === record);
  });
}

/** Opens `record` inside evidence `evidenceId`: its view shows the record, and the player holds it (locker, terms). */
export function showRecord(session: CaseSession, evidenceId: string, record: string) {
  session.setDraft(evidenceId, withOpenRecord(session.save.drafts[evidenceId], record));
  session.openRecord(record);
}

export function HostedEvidenceApp(props: AppProps) {
  const { phone, ctx, session, id, params } = props;
  const list = hosted(props);
  const name = phone.setup.names[id] ?? ctx.def.registry.app(id)?.name ?? id;
  // Opened at { record }: go straight to that record in the evidence that holds it (else as usual).
  const record = typeof params?.record === 'string' ? params.record : undefined;
  const target = record ? recordHost(props, handedHere(props), record) : undefined;
  const shown = useRef<string | null>(null);
  useLayoutEffect(() => {
    if (!target || !record || shown.current === record) return;
    shown.current = record;
    showRecord(session, target.id, record);
  }, [session, target, record]);
  if (target) return <EvidenceDetail session={session} id={target.id} ctx={ctx} onBack={() => phone.back()} backLabel="" />;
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
