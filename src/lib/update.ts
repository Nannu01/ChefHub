import { http } from './native';

export const REPO = 'Nannu01/ChefHub';
export const VERSION: string = __APP_VERSION__;
export interface Release { version: string; notes: string; url: string; sha256: string; size: number; page: string; date: string }

export const newer = (a: string, b: string) => {
  const p = (v: string) => v.replace(/^v/, '').split(/[.-]/).map((x) => parseInt(x) || 0);
  const [x, y] = [p(a), p(b)];
  for (let k = 0; k < 3; k++) if ((x[k] ?? 0) !== (y[k] ?? 0)) return (x[k] ?? 0) > (y[k] ?? 0);
  return false;
};
interface GhRelease { tag_name: string; body?: string; html_url: string; published_at: string; assets: { name: string; browser_download_url: string; size: number; digest?: string }[] }
export function readRelease(j: GhRelease): Release | null {
  const a = j.assets?.find((x) => x.name.endsWith('.apk'));
  return a ? { version: j.tag_name.replace(/^v/, ''), notes: j.body ?? '', url: a.browser_download_url, sha256: a.digest?.replace(/^sha256:/, '') ?? '', size: a.size, page: j.html_url, date: j.published_at } : null;
}
/** Ultima release se più recente dell'app installata, altrimenti null */
export async function checkUpdate(): Promise<Release | null> {
  const r = await http(`https://api.github.com/repos/${REPO}/releases/latest`, { headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'MealPlanner' } });
  if (r.status === 404) throw new Error('Nessuna release pubblica trovata: il repository è ancora privato?');
  if (r.status !== 200) throw new Error(`GitHub ha risposto con un errore (${r.status}). Riprova più tardi.`);
  const rel = readRelease(JSON.parse(r.text));
  return rel && newer(rel.version, VERSION) ? rel : null;
}
