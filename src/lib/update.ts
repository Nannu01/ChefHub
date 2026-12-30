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
/** Scheda dell'APK pubblicato nella cartella release/ del ramo main: la scrive scripts/build-apk.sh */
export function readManifest(j: { version: string; file: string; sha256: string; size: number; date: string; notes?: string }): Release | null {
  if (!/^\d+\.\d+\.\d+$/.test(j.version) || !/^[\w.-]+\.apk$/.test(j.file) || !/^[0-9a-f]{64}$/.test(j.sha256)) return null;
  return { version: j.version, notes: j.notes ?? '', url: `${RAW}/${j.file}`, sha256: j.sha256, size: j.size, page: `https://github.com/${REPO}/tree/main/release`, date: j.date };
}
const RAW = `https://raw.githubusercontent.com/${REPO}/main/release`;
const get = async <T>(url: string, read: (j: T) => Release | null) => {
  const r = await http(url, { headers: { Accept: 'application/json', 'User-Agent': 'MealPlanner' } });
  if (r.status === 404) return null;
  if (r.status !== 200) throw new Error(`GitHub ha risposto con un errore (${r.status}). Riprova più tardi.`);
  return read(JSON.parse(r.text) as T);
};
/** La versione più nuova fra le release di GitHub e la cartella release/ del repo; null se l'app è già aggiornata */
export async function checkUpdate(): Promise<Release | null> {
  const all = await Promise.allSettled([get(`https://api.github.com/repos/${REPO}/releases/latest`, readRelease), get(`${RAW}/latest.json`, readManifest)]);
  const found = all.flatMap((x) => (x.status === 'fulfilled' && x.value ? [x.value] : []));
  if (!found.length) {
    const bad = all.find((x) => x.status === 'rejected');
    if (bad) throw bad.reason;
    throw new Error('Non trovo ancora nessuna versione pubblicata.');
  }
  const best = found.reduce((a, b) => (newer(b.version, a.version) ? b : a));
  return newer(best.version, VERSION) ? best : null;
}
