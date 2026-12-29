import { http } from './native';
import { aiRecipe, type AiConfig } from './ai';
import { metaOf, pageText, parseHtml, parseText, type ParsedRecipe } from './parse';

const UA = { 'User-Agent': 'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Mobile Safari/537.36', 'Accept-Language': 'it-IT,it;q=0.9' };
export class ImportError extends Error { constructor(m: string, public caption = '') { super(m); } }

export const firstLink = (s: string) => s.match(/https?:\/\/[^\s<>"')]+/i)?.[0];
export const platform = (u: string): 'instagram' | 'tiktok' | 'web' => (/(^|\.)instagram\.com$/i.test(host(u)) ? 'instagram' : /(^|\.)tiktok\.com$/i.test(host(u)) ? 'tiktok' : 'web');
const host = (u: string) => { try { return new URL(u).hostname; } catch { return ''; } };

/** La didascalia di Instagram arriva come «12 likes, 3 comments - utente il …: "testo"» */
export const cleanCaption = (s: string) => s.replace(/^[\s\S]{0,160}?:\s*["“]/, '').replace(/["”]\.?\s*$/, '').trim();

async function socialCaption(url: string): Promise<{ text: string; image?: string }> {
  if (platform(url) === 'tiktok') {
    try {
      const r = await http('https://www.tiktok.com/oembed?url=' + encodeURIComponent(url), { headers: UA });
      const j = JSON.parse(r.text);
      if (j.title) return { text: j.title, image: j.thumbnail_url };
    } catch { /* si prova con la pagina */ }
  }
  const r = await http(url, { headers: UA });
  const d = metaOf(r.text, 'og:description') ?? metaOf(r.text, 'description') ?? '';
  return { text: cleanCaption(d), image: metaOf(r.text, 'og:image') };
}

export async function importFrom(input: string, ai: AiConfig | null): Promise<ParsedRecipe> {
  const url = firstLink(input);
  // l'utente ha incollato (o condiviso) il testo completo: è la fonte migliore
  const rest = url ? input.replace(url, '').trim() : input.trim();
  if (!url || rest.length > 200) return fromText(rest, ai, url);
  const p = platform(url);
  if (p === 'web') {
    let html = '';
    try { const r = await http(url, { headers: UA }); if (r.status < 400) html = r.text; else throw 0; } catch { throw new ImportError('Il sito non si lascia leggere. Copia il testo della ricetta e incollalo qui.'); }
    const found = parseHtml(html, url);
    if (found) return found;
    if (ai) return { ...(await aiRecipe(ai, pageText(html))), source: url, image: metaOf(html, 'og:image') };
    throw new ImportError('In questa pagina non trovo una ricetta in formato leggibile. Incolla il testo, oppure collega l’AI del PC per farla interpretare.');
  }
  const name = p === 'instagram' ? 'Instagram' : 'TikTok';
  let cap: { text: string; image?: string } = { text: '' };
  try { cap = await socialCaption(url); } catch { /* messaggio sotto */ }
  if (cap.text.length < 40) throw new ImportError(`${name} non mostra la didascalia di questo contenuto. Aprilo, copia il testo della descrizione e incollalo qui.`, cap.text);
  const out = await fromText(cap.text, ai, url);
  if (out.weak) throw new ImportError(`La didascalia su ${name} non contiene gli ingredienti: forse sono detti solo a voce nel video. Completa il testo qui sotto.`, cap.text);
  return { ...out, image: cap.image };
}

async function fromText(text: string, ai: AiConfig | null, source?: string): Promise<ParsedRecipe> {
  if (text.length < 8) throw new ImportError('Incolla un link oppure il testo della ricetta.');
  const local = parseText(text);
  const good = local.ings.length >= 3 && local.ings.filter((i) => i.id).length / local.ings.length > 0.6 && local.steps.length > 1;
  if (ai && !good) { try { return { ...(await aiRecipe(ai, text)), source }; } catch (e) { if (local.weak) throw e; } }
  return { ...local, source };
}
