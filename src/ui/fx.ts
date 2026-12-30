import { emojiSrc } from './emo';

const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
/** Un colpetto leggero sotto il dito, come una risposta della app */
export const buzz = (ms: number | number[] = 9) => { try { navigator.vibrate?.(ms); } catch { /* non disponibile */ } };

/** Coriandoli di cibo che partono da un punto dello schermo */
export function burst(from?: Element | null | { x: number; y: number }, emojis = ['🎉', '🍅', '🧀', '🥕', '💚', '⭐'], n = 14) {
  if (calm()) return;
  const r = from && 'getBoundingClientRect' in from ? from.getBoundingClientRect() : null;
  const x = r ? r.left + r.width / 2 : from && 'x' in from ? from.x : innerWidth / 2, y = r ? r.top + r.height / 2 : from && 'y' in from ? from.y : innerHeight * 0.45;
  for (let k = 0; k < n; k++) {
    const i = document.createElement('img'), size = 18 + Math.random() * 20, a = -Math.PI / 2 + (Math.random() - 0.5) * 2.6, v = 90 + Math.random() * 150;
    i.src = emojiSrc(emojis[k % emojis.length]); i.alt = ''; i.className = 'bit';
    i.style.cssText = `left:${x - size / 2}px;top:${y - size / 2}px;width:${size}px;height:${size}px`;
    document.body.append(i);
    const dx = Math.cos(a) * v, dy = Math.sin(a) * v, spin = (Math.random() - 0.5) * 540;
    i.animate([
      { transform: 'translate(0,0) scale(.2)', opacity: 1 },
      { transform: `translate(${dx * 0.8}px,${dy}px) rotate(${spin * 0.5}deg) scale(1)`, opacity: 1, offset: 0.45, easing: 'cubic-bezier(.4,0,.9,.6)' },
      { transform: `translate(${dx * 1.15}px,${dy + 260}px) rotate(${spin}deg) scale(.8)`, opacity: 0 },
    ], { duration: 1100 + Math.random() * 500, easing: 'cubic-bezier(.1,.7,.4,1)' }).onfinish = () => i.remove();
  }
}
