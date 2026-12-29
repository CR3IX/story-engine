/**
 * Photos: every picture the player has received (photos, documents, photos on voice notes), newest first,
 * plus albums the case provides in case.json "phone": { "albums": [...] }. Tap for full screen with zoom.
 */
import { useEffect, useState } from 'react';
import type { AppProps, BadgeProps } from '../../phone/types';
import { AppScreen, CoverArt } from '../../phone/AppScreen';
import { examineOnPhoto, examinesAt } from '../../engine/visual';
import { status } from '../../engine/runtime';
import { albumShown } from '../../engine/chapters';
import type { AlbumDef } from '../../engine/types';
import { readInThread } from '../../phone/read';
import { ExamineCard, ExamineMark } from '../../blocks/ui/Examine';

interface Pic {
  art: string;
  title: string;
  index: number;
  from?: string;
}

export function received(p: BadgeProps): Pic[] {
  const out: Pic[] = [];
  const seen = new Set<string>();
  for (let i = 0; i < p.save.delivered; i++) {
    const e = p.save.feed[i];
    if (e.k !== 'beat') continue;
    const art = e.tags.photo ?? e.tags.doc;
    if (!art || seen.has(art)) continue;
    seen.add(art);
    out.push({ art, title: e.text || (e.tags.doc ? 'Document' : 'Photo'), index: i, from: e.tags.speaker ? p.ctx.character(e.tags.speaker).name : undefined });
  }
  return out.reverse();
}

export const photosBadge = (p: BadgeProps) => received(p).filter((x) => x.index >= p.phone.seen('photos') && !readInThread(p.phone, x.index)).length;

export function PhotosApp(props: AppProps) {
  const { phone, ctx } = props;
  // A lead or a solved album lock opens an album directly: { album: id }.
  const [album, setAlbum] = useState<string | null>(typeof props.params.album === 'string' ? props.params.album : null);
  useEffect(() => {
    if (typeof props.params.album === 'string') setAlbum(props.params.album);
  }, [props.params.album]);
  const recents = received(props);
  const onTop = phone.current?.app === 'photos';
  useEffect(() => {
    if (onTop) phone.markSeen('photos');
  });
  // An album with `requires` stays hidden until they hold (a later chapter's album); a lock shows it locked.
  const albums = [{ id: '__recents', title: 'Recents', photos: recents.map((r) => r.art) } as AlbumDef, ...phone.setup.albums.filter((a) => albumShown(a, props.save))];
  const openAlbum = albums.find((a) => a.id === album);
  const shown = album ? (openAlbum && !(openAlbum.lock && !props.save.solved[openAlbum.lock]) ? openAlbum.photos : []).map((art) => recents.find((r) => r.art === art) ?? { art, title: '', index: -1 }) : recents;
  return (
    <AppScreen className="photosapp" large={album ? albums.find((a) => a.id === album)?.title : 'Library'} back={album ? 'Albums' : undefined} onBack={() => setAlbum(null)}>
      {!album && albums.length > 1 && (
        <div className="albums">
          {albums.map((a) => {
            // An album with a lock (case.json albums[].lock) opens its lock evidence until that is solved.
            const lock = a.lock && !props.save.solved[a.lock] ? a.lock : undefined;
            return (
              <button key={a.id} className={`albumcard ${lock ? 'locked' : ''}`} onClick={() => (lock ? ctx.openEvidence(lock) : setAlbum(a.id))}>
                <span className="albumcover">
                  {lock ? (
                    <svg viewBox="0 0 24 24" className="albumlock" aria-hidden="true"><rect x="5" y="10.5" width="14" height="10" rx="2.5" fill="currentColor" /><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" fill="none" stroke="currentColor" strokeWidth="2" /></svg>
                  ) : a.photos[0] ? (
                    <CoverArt src={ctx.art(a.photos[0])} />
                  ) : null}
                </span>
                <strong>{a.title}</strong>
                <span className="muted">{lock ? 'Locked' : a.photos.length}</span>
              </button>
            );
          })}
        </div>
      )}
      {album &&
        examinesAt(ctx.def, 'album', album)
          .filter((e) => status(e, props.save) === 'open')
          .map((e) => <ExamineCard key={e.id} ev={e} ctx={ctx} />)}
      {!shown.length && <p className="empty">No photos yet. Pictures people send you land here.</p>}
      <div className="photogrid">
        {shown.map((p, i) => {
          // A photo that holds open evidence carries the examine marker and opens it (in Photos, as the puzzle).
          const ex = examineOnPhoto(ctx.def, props.save, p.art);
          return (
            <button
              key={`${p.art}-${i}`}
              className={`photothumb ${ex ? 'examine' : ''}`}
              onClick={() => (ex ? ctx.openEvidence(ex.id) : ctx.view({ title: p.title || 'Photo', art: p.art, text: p.from ? `From ${p.from}${phone.timeOf(p.index) ? ` · ${phone.timeOf(p.index)}` : ''}` : undefined }))}
              aria-label={`Open ${p.title || 'photo'}${ex ? ', something to examine' : ''}`}
            >
              <CoverArt src={ctx.art(p.art)} />
              {ex && <ExamineMark small />}
            </button>
          );
        })}
      </div>
      {!album && shown.length > 0 && <p className="photocount">{shown.length} {shown.length === 1 ? 'Photo' : 'Photos'}</p>}
    </AppScreen>
  );
}
