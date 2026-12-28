/**
 * Finds the voiced lines in an ink source: every content line tagged #voice:<clip>,
 * with its #speaker and, inside a #call ... #endcall span, the caller id.
 * Pure function so tests and other tools can reuse it.
 */
export interface VoiceLine {
  clip: string;
  /** text shown in the feed (ink markup removed) */
  text: string;
  /** text to speak: #say override, else text with {variables} filled */
  spoken: string;
  speaker?: string;
  callerId?: string;
  inCall: boolean;
  /** explicit #phone (true) / #nophone (false) */
  phone?: boolean;
  line: number;
  tags: string[];
}

const SKIP = /^\s*(={2,}|VAR\b|CONST\b|INCLUDE\b|EXTERNAL\b|LIST\b|~|TODO:)/;

/** Splits "text #a #b:c" into text and tags (\# escapes a literal hash). */
function splitTags(s: string): { text: string; tags: string[] } {
  const parts: string[] = [];
  let cur = '';
  for (let i = 0; i < s.length; i++) {
    if (s[i] === '\\' && s[i + 1] === '#') { cur += '#'; i++; continue; }
    if (s[i] === '#') { parts.push(cur); cur = ''; continue; }
    cur += s[i];
  }
  parts.push(cur);
  const [text, ...tags] = parts;
  return { text, tags: tags.map((t) => t.trim()).filter(Boolean) };
}

function stripComments(src: string): string {
  return src
    .replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ''))
    .split('\n')
    .map((l) => {
      // ink treats // as a comment unless escaped; keep "://" in URLs
      const i = l.search(/(?<![:\\])\/\//);
      return i >= 0 ? l.slice(0, i) : l;
    })
    .join('\n');
}

/** Removes choice/gather markers, labels, choice-only [brackets], diverts and glue. */
function cleanContent(raw: string): string {
  let s = raw.trim();
  const isChoice = /^[*+]/.test(s);
  s = s.replace(/^(?:[*+-]\s*)+/, '');
  s = s.replace(/^\(\w+\)\s*/, ''); // label
  if (isChoice) {
    s = s.replace(/^\{[^}]*\}\s*/, ''); // choice condition
    s = s.replace(/\[[^\]]*\]/, ''); // choice-only text is not output
  }
  s = s.replace(/->\s*[\w.]*\s*$/, '').replace(/<>/g, '');
  return s.replace(/\s+/g, ' ').trim();
}

export function fillVars(text: string, vars: Record<string, string>): { out: string; unresolved: boolean } {
  let unresolved = false;
  let out = text.replace(/\{([^{}]*)\}/g, (_m, inner: string) => {
    const name = inner.trim();
    if (/^\w+$/.test(name)) return vars[name] ?? '';
    unresolved = true; // conditional/sequence logic: needs a #say
    return '';
  });
  // tidy what an empty vocative leaves behind: "{name}, get in." -> "Get in."
  out = out
    .replace(/\s+([,.!?;:])/g, '$1')
    .replace(/,\s*([.!?])/g, '$1')
    .replace(/^[\s,.;:]+/, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
  out = out.charAt(0).toUpperCase() + out.slice(1);
  return { out, unresolved };
}

export function extractVoiceLines(source: string, vars: Record<string, string> = {}) {
  const lines: VoiceLine[] = [];
  const warnings: string[] = [];
  let pending: string[] = [];
  let callerId: string | undefined;
  stripComments(source)
    .split('\n')
    .forEach((rawLine, i) => {
      if (!rawLine.trim() || SKIP.test(rawLine)) return;
      const { text: rawText, tags: lineTags } = splitTags(rawLine);
      const text = cleanContent(rawText);
      if (!text && !/^\s*[*+]/.test(rawText)) {
        // tag-only line: ink attaches these tags to the next content line
        if (lineTags.length) pending.push(...lineTags);
        return;
      }
      const tags = [...pending, ...lineTags];
      pending = [];
      const get = (name: string) => {
        const t = tags.find((x) => x === name || x.startsWith(name + ':'));
        return t === undefined ? undefined : t.slice(name.length + 1).trim();
      };
      const call = get('call');
      if (call !== undefined) callerId = call || undefined;
      const inCall = tags.includes('incall');
      const voice = get('voice');
      if (voice) {
        const say = get('say');
        const shown = text;
        let spoken = shown;
        if (say) spoken = say;
        else {
          const r = fillVars(shown, vars);
          spoken = r.out;
          if (r.unresolved) warnings.push(`line ${i + 1}: "${shown}" has ink logic in braces; add #say:<spoken text> (spoken without it for now)`);
        }
        if (!/^[\w-]+$/.test(voice)) warnings.push(`line ${i + 1}: clip name "${voice}" should use only letters, digits, _ and -`);
        if (!spoken) warnings.push(`line ${i + 1}: clip "${voice}" has no text to speak`);
        else
          lines.push({
            clip: voice,
            text: shown,
            spoken,
            speaker: get('speaker') || (tags.includes('me') ? 'me' : undefined),
            callerId: inCall ? callerId : undefined,
            inCall,
            phone: tags.includes('phone') ? true : tags.includes('nophone') ? false : undefined,
            line: i + 1,
            tags,
          });
      } else if (inCall && !callerId) {
        warnings.push(`line ${i + 1}: #incall line outside a #call`);
      }
      if (tags.includes('endcall')) callerId = undefined;
    });
  return { lines, warnings };
}

/**
 * Voiced lines of cutscenes (cases/<id>/cutscenes/*.json or "cutscenes" in case.json): every shot line
 * with a `voice` clip. `say` overrides the spoken text, `phone` forces the telephone filter.
 */
export function extractCutsceneLines(cutscenes: Record<string, any> | undefined, vars: Record<string, string> = {}) {
  const lines: VoiceLine[] = [];
  const warnings: string[] = [];
  for (const [id, cs] of Object.entries(cutscenes ?? {})) {
    (cs?.shots ?? []).forEach((shot: any, si: number) => {
      (shot?.lines ?? []).forEach((l: any, li: number) => {
        if (!l?.voice) return;
        const where = `cutscene ${id} shot ${shot.id ?? si + 1} line ${li + 1}`;
        const text = String(l.text ?? '');
        const spoken = l.say ? String(l.say) : fillVars(text, vars).out;
        if (!/^[\w-]+$/.test(l.voice)) warnings.push(`${where}: clip name "${l.voice}" should use only letters, digits, _ and -`);
        if (!spoken) {
          warnings.push(`${where}: clip "${l.voice}" has no text to speak`);
          return;
        }
        lines.push({ clip: l.voice, text, spoken, speaker: l.speaker, inCall: false, phone: typeof l.phone === 'boolean' ? l.phone : undefined, line: 0, tags: [`cutscene:${id}`] });
      });
    });
  }
  return { lines, warnings };
}

/**
 * Voiced lines carried by case data rather than the story: every record of every archive (`archives` in
 * case.json, used by the `search` kind) with a `voice` clip, and any object inside an evidence config that
 * has a string `voice` and `text` (a plug-in kind's voiced statement, a recording's segments...).
 * The speaker is the record's `speaker` (cast from `voices`); `say` overrides the spoken text and `phone`
 * forces the telephone filter on or off, as in cutscenes.
 */
export function extractDataLines(data: { archives?: Record<string, any>; evidence?: any[] } | undefined, vars: Record<string, string> = {}) {
  const lines: VoiceLine[] = [];
  const warnings: string[] = [];
  const add = (o: any, where: string, tag: string) => {
    const text = String(o.text ?? '');
    const spoken = o.say ? String(o.say) : fillVars(text, vars).out;
    if (!/^[\w-]+$/.test(o.voice)) warnings.push(`${where}: clip name "${o.voice}" should use only letters, digits, _ and -`);
    if (!spoken) {
      warnings.push(`${where}: clip "${o.voice}" has no text to speak`);
      return;
    }
    lines.push({ clip: o.voice, text, spoken, speaker: o.speaker, inCall: false, phone: typeof o.phone === 'boolean' ? o.phone : undefined, line: 0, tags: [tag] });
  };
  for (const [aid, a] of Object.entries(data?.archives ?? {})) {
    (a?.records ?? []).forEach((r: any, i: number) => {
      if (typeof r?.voice === 'string' && r.voice) add(r, `archive ${aid} record ${r.id ?? i + 1}`, `archive:${aid}`);
    });
  }
  const walk = (node: any, where: string, tag: string) => {
    if (Array.isArray(node)) node.forEach((x, i) => walk(x, `${where}[${i}]`, tag));
    else if (node && typeof node === 'object') {
      if (typeof node.voice === 'string' && node.voice && typeof node.text === 'string') add(node, where, tag);
      for (const [k, v] of Object.entries(node)) if (v && typeof v === 'object') walk(v, `${where}.${k}`, tag);
    }
  };
  for (const e of data?.evidence ?? []) walk(e?.config, `evidence ${e?.id} config`, `evidence:${e?.id}`);
  return { lines, warnings };
}
