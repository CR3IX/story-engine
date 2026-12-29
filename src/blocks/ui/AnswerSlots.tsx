/**
 * Letter-box answer slots with a hidden input (phone keyboard friendly).
 * Format: `_` is a box; `/` (or two or more spaces) separates words; single spaces only space
 * the boxes out; any other character shows pre-filled and is not typed.
 * Words wrap onto new lines only between words; a word too long for the row shrinks its boxes,
 * so every format fits a narrow phone screen.
 */
import { useEffect, useMemo, useRef } from 'react';

type Part = { k: 'slot'; n: number } | { k: 'fixed'; c: string };

export function parseFormat(format: string) {
  const parts: (Part | { k: 'gap' })[] = [];
  const words: Part[][] = [];
  let word: Part[] = [];
  const endWord = () => {
    if (word.length) words.push(word);
    word = [];
  };
  let n = 0;
  const text = format.replace(/\s*\/\s*/g, '/').replace(/ {2,}/g, '/');
  for (const c of text) {
    if (c === '_') {
      const p: Part = { k: 'slot', n: n++ };
      parts.push(p);
      word.push(p);
    } else if (c === '/') {
      parts.push({ k: 'gap' });
      endWord();
    } else if (c === ' ') {
      continue;
    } else {
      const p: Part = { k: 'fixed', c };
      parts.push(p);
      word.push(p);
    }
  }
  endWord();
  return { parts, words, count: n };
}

export function useAnswerSlots(format: string, keys?: 'digits' | 'letters') {
  const fmt = useMemo(() => parseFormat(format), [format]);
  const digits = keys === 'digits';
  const clean = (s: string) => s.toUpperCase().replace(digits ? /[^0-9]/g : /[^A-Z0-9]/g, '').slice(0, fmt.count);
  return { fmt, digits, clean };
}

interface Props {
  format: string;
  keys?: 'digits' | 'letters';
  value: string;
  onChange(v: string): void;
  onSubmit(): void;
  solved?: boolean;
  label?: string;
  /**
   * Changes after each wrong answer (e.g. the mistakes count): the next key typed into full boxes starts a new
   * answer instead of being dropped.
   */
  resetKey?: unknown;
}

/**
 * What typing does to the boxes: the caret always sits at the end, so Backspace clears from the last box and keys
 * fill the next one. Full boxes drop a new key, unless `fresh` (a wrong answer was just checked): then the key
 * starts over.
 */
export function nextSlotValue(prev: string, raw: string, clean: (s: string) => string, count: number, fresh: boolean): string {
  if (fresh && prev.length >= count && raw.length > prev.length && raw.startsWith(prev)) return clean(raw.slice(prev.length));
  return clean(raw);
}

export function AnswerSlots({ format, keys, value, onChange, onSubmit, solved, label = 'Answer', resetKey }: Props) {
  const { fmt, digits, clean } = useAnswerSlots(format, keys);
  const input = useRef<HTMLInputElement>(null);
  const fresh = useRef(false);
  const firstKey = useRef(resetKey);
  useEffect(() => {
    if (firstKey.current === resetKey) return;
    firstKey.current = resetKey;
    fresh.current = true;
  }, [resetKey]);
  // The input is invisible: keep its caret at the end, wherever the player tapped.
  const toEnd = () => {
    const el = input.current;
    if (!el) return;
    const n = el.value.length;
    if (el.selectionStart !== n || el.selectionEnd !== n) {
      try {
        el.setSelectionRange(n, n);
      } catch {
        /* not focusable yet */
      }
    }
  };
  const longest = Math.max(1, ...fmt.words.map((w) => w.length));
  const size = longest > 9 ? 'many' : '';
  return (
    <div className={`slots ${size}`} onClick={() => input.current?.focus()}>
      <span className="slotlabel">
        {label}
        {fmt.words.length > 1 && <span className="slotshape"> · {fmt.words.map((w) => w.filter((p) => p.k === 'slot').length).join(', ')}</span>}
      </span>
      <div className="slotrow">
        {fmt.words.map((w, wi) => (
          <span key={wi} className="slotword">
            {w.map((p, i) =>
              p.k === 'fixed' ? (
                <span key={i} className="slotfixed">{p.c}</span>
              ) : (
                <span key={i} className={`slot ${p.n === value.length && !solved ? 'cur' : ''} ${solved ? 'ok' : ''}`}>
                  {value[p.n] ?? ''}
                </span>
              ),
            )}
          </span>
        ))}
      </div>
      {!solved && (
        <input
          ref={input}
          className="slotinput"
          value={value}
          inputMode={digits ? 'numeric' : 'text'}
          autoCapitalize="characters"
          autoCorrect="off"
          autoComplete="off"
          spellCheck={false}
          aria-label="Type your answer"
          onChange={(e) => {
            const v = nextSlotValue(value, e.target.value, clean, fmt.count, fresh.current);
            fresh.current = false;
            onChange(v);
          }}
          onKeyDown={(e) => {
            toEnd();
            if (e.key === 'Enter') onSubmit();
          }}
          onSelect={toEnd}
          onFocus={toEnd}
          onClick={toEnd}
          onPointerUp={toEnd}
        />
      )}
    </div>
  );
}
