/**
 * Letter-box answer slots with a hidden input (phone keyboard friendly).
 * Format: `_` is a box, spaces separate words, other characters show pre-filled and are not typed.
 */
import { useMemo, useRef } from 'react';

export function parseFormat(format: string) {
  const parts: ({ k: 'slot'; n: number } | { k: 'fixed'; c: string } | { k: 'gap' })[] = [];
  let n = 0;
  for (const c of format) {
    if (c === '_') parts.push({ k: 'slot', n: n++ });
    else if (c === ' ') parts.push({ k: 'gap' });
    else parts.push({ k: 'fixed', c });
  }
  return { parts, count: n };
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
}

export function AnswerSlots({ format, keys, value, onChange, onSubmit, solved, label = 'Answer' }: Props) {
  const { fmt, digits, clean } = useAnswerSlots(format, keys);
  const input = useRef<HTMLInputElement>(null);
  const big = fmt.count > 10;
  return (
    <div className={`slots ${big ? 'many' : ''}`} onClick={() => input.current?.focus()}>
      <span className="slotlabel">{label}</span>
      <div className="slotrow">
        {fmt.parts.map((p, i) =>
          p.k === 'gap' ? (
            <span key={i} className="slotgap" />
          ) : p.k === 'fixed' ? (
            <span key={i} className="slotfixed">{p.c}</span>
          ) : (
            <span key={i} className={`slot ${p.n === value.length && !solved ? 'cur' : ''} ${solved ? 'ok' : ''}`}>
              {value[p.n] ?? ''}
            </span>
          ),
        )}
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
          onChange={(e) => onChange(clean(e.target.value))}
          onKeyDown={(e) => e.key === 'Enter' && onSubmit()}
        />
      )}
    </div>
  );
}
