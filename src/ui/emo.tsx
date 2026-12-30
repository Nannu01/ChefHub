import { useState, type CSSProperties } from 'react';

export const emojiSrc = (e: string) => `./emoji/${[...e].filter((c) => c !== '\uFE0F').map((c) => c.codePointAt(0)!.toString(16)).join('-')}.webp`;
/** Icona 3D; se manca resta l'emoji del telefono */
export function Emo({ e, size = 28, className = '', style }: { e: string; size?: number; className?: string; style?: CSSProperties }) {
  const [bad, setBad] = useState('');
  if (bad === e) return <span aria-hidden className={`emo ${className}`} style={{ ...style, width: size, height: size, fontSize: size * 0.8 }}>{e}</span>;
  return <img src={emojiSrc(e)} alt="" aria-hidden draggable={false} width={size} height={size} className={`emo ${className}`} style={style} onError={() => setBad(e)} />;
}

export type Mood = 'ciao' | 'cuoce' | 'festa' | 'dorme' | 'pensa';
/** Pentolino: la mascotte che accompagna la app */
export function Pot({ size = 110, mood = 'ciao', className = '' }: { size?: number; mood?: Mood; className?: string }) {
  const sleep = mood === 'dorme';
  return (
    <svg className={`pot ${mood} ${className}`} width={size} height={size} viewBox="0 0 120 120" aria-hidden>
      {!sleep && <g className="steam" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity=".85"><path d="M46 26c-5-5 5-9 0-15" /><path d="M61 22c-5-5 5-9 0-15" /><path d="M76 26c-5-5 5-9 0-15" /></g>}
      <ellipse cx="60" cy="111" rx="36" ry="5" fill="#12372A" opacity=".12" />
      <g className="pot-b">
        <path d="M14 62c-7 0-9 14 2 15M106 62c7 0 9 14-2 15" fill="none" stroke="#C2452A" strokeWidth="8" strokeLinecap="round" />
        <path d="M18 50h84v31c0 16-11 27-27 27H45c-16 0-27-11-27-27z" fill="#F0714F" />
        <path d="M18 50h84v9c-26 7-58 7-84 0z" fill="#DB5A39" />
        <path d="M27 66c0 14 1 24 10 31" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity=".35" />
        <g className="face">
          {sleep ? <path d="M40 75c3 4 9 4 12 0M68 75c3 4 9 4 12 0" fill="none" stroke="#4A1709" strokeWidth="4" strokeLinecap="round" />
            : mood === 'festa' ? <path d="M40 77c3-6 9-6 12 0M68 77c3-6 9-6 12 0" fill="none" stroke="#4A1709" strokeWidth="4.5" strokeLinecap="round" />
              : <g className="eyes" fill="#4A1709"><circle cx={mood === 'pensa' ? 49 : 46} cy={mood === 'pensa' ? 72 : 75} r="5.4" /><circle cx={mood === 'pensa' ? 77 : 74} cy={mood === 'pensa' ? 72 : 75} r="5.4" /><circle cx={mood === 'pensa' ? 51 : 48} cy={mood === 'pensa' ? 70 : 73} r="1.8" fill="#fff" /><circle cx={mood === 'pensa' ? 79 : 76} cy={mood === 'pensa' ? 70 : 73} r="1.8" fill="#fff" /></g>}
          <circle cx="37" cy="86" r="5" fill="#FF9F8A" opacity=".8" /><circle cx="83" cy="86" r="5" fill="#FF9F8A" opacity=".8" />
          {mood === 'pensa' ? <path d="M55 90h10" stroke="#4A1709" strokeWidth="4" strokeLinecap="round" /> : mood === 'festa' ? <path d="M51 85h18c0 13-18 13-18 0z" fill="#4A1709" /> : <path d="M53 86c3 6 11 6 14 0" fill="none" stroke="#4A1709" strokeWidth="4" strokeLinecap="round" />}
        </g>
      </g>
      <g className="lid"><path d="M14 50c4-14 24-20 46-20s42 6 46 20z" fill="#F78A6A" /><rect x="10" y="46" width="100" height="9" rx="4.5" fill="#C2452A" /><circle cx="60" cy="27" r="7" fill="#C8E86B" /><path d="M30 42c5-4 11-6 18-7" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity=".45" /></g>
      {sleep && <g className="zzz" fill="#7C8F86" fontWeight="900" fontFamily="inherit"><text x="88" y="30" fontSize="16">z</text><text x="100" y="17" fontSize="12">z</text></g>}
    </svg>
  );
}
