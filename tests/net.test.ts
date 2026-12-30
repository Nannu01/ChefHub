import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { aiFridge, aiRecipe, ask, cleanUrl, probe } from '../src/lib/ai';
import { matchRow } from '../src/lib/observed';
import { newer, readManifest, readRelease } from '../src/lib/update';

let reply = '', seen: any = null, status = 200;
const start = (kind: 'ollama' | 'openai') => new Promise<{ s: Server; url: string }>((ok) => {
  const s = createServer((q, r) => {
    let b = ''; q.on('data', (d) => (b += d)); q.on('end', () => {
      r.setHeader('access-control-allow-origin', '*'); r.setHeader('access-control-allow-headers', '*');
      const send = (c: number, j: unknown) => { r.statusCode = c; r.end(JSON.stringify(j)); };
      if (q.method === 'OPTIONS') return send(200, {});
      if (b) seen = JSON.parse(b);
      if (kind === 'ollama' && q.url === '/api/tags') return send(200, { models: [{ name: 'gemma3:4b' }] });
      if (kind === 'openai' && q.url === '/v1/models') return send(200, { data: [{ id: 'qwen2.5-vl' }] });
      if (kind === 'ollama' && q.url === '/api/chat') return send(status, status === 200 ? { message: { content: reply } } : { error: 'model does not support images' });
      if (kind === 'openai' && q.url === '/v1/chat/completions') return send(200, { choices: [{ message: { content: reply } }] });
      send(404, {});
    });
  });
  s.listen(0, '127.0.0.1', () => ok({ s, url: `http://127.0.0.1:${(s.address() as AddressInfo).port}` }));
});
let ol: { s: Server; url: string }, oa: { s: Server; url: string };
beforeAll(async () => { ol = await start('ollama'); oa = await start('openai'); });
afterAll(() => { ol.s.close(); oa.s.close(); });

describe('AI locale', () => {
  it('completa gli indirizzi scritti a mano', () => {
    expect(cleanUrl('192.168.1.20')).toBe('http://192.168.1.20:11434');
    expect(cleanUrl('192.168.1.20:1234/v1/')).toBe('http://192.168.1.20:1234');
  });
  it('riconosce Ollama e LM Studio', async () => {
    expect(await probe(ol.url)).toEqual({ kind: 'ollama', models: ['gemma3:4b'] });
    expect(await probe(oa.url)).toEqual({ kind: 'openai', models: ['qwen2.5-vl'] });
  });
  it('spiega quando il PC non è raggiungibile', async () => { await expect(probe('http://127.0.0.1:1')).rejects.toThrow(/raggiungere/); });
  it('legge il frigo, abbina gli ingredienti e toglie i doppioni', async () => {
    reply = '```json\n{"alimenti":[{"nome":"Zucchine","aperto":false},{"nome":"zucchina","aperto":false},{"nome":"Uova","aperto":true},{"nome":"Oggetto strano","aperto":false}]}\n```';
    const f = await aiFridge({ url: ol.url, model: 'gemma3:4b', kind: 'ollama' }, 'data:image/jpeg;base64,QUJD');
    expect(seen.messages[0].images).toEqual(['QUJD']);
    expect(f.filter((x) => x.id)).toHaveLength(2);
    expect(f.find((x) => x.name === 'Uova')?.opened).toBe(true);
  });
  it('trasforma un testo in ricetta anche con server OpenAI', async () => {
    reply = '{"nome":"Spaghetti aglio e olio","porzioni":2,"minuti":15,"ingredienti":["200 g spaghetti","2 spicchi aglio"],"passaggi":["Cuoci la pasta"]}';
    const r = await aiRecipe({ url: oa.url, model: 'q', kind: 'openai' }, 'testo');
    expect(r).toMatchObject({ name: 'Spaghetti aglio e olio', servings: 2, time: 15 });
    expect(r.ings[0]).toMatchObject({ id: 'spaghetti', qty: 200 });
  });
  it('dà errori chiari', async () => {
    reply = 'boh'; await expect(ask({ url: ol.url, model: 'x', kind: 'ollama' }, 'a', {})).rejects.toThrow(/non riesco a leggere/);
    status = 400; await expect(ask({ url: ol.url, model: 'x', kind: 'ollama' }, 'a', {}, 'data:image/jpeg;base64,QQ')).rejects.toThrow(/non legge le immagini/); status = 200;
  });
});

describe('aggiornamenti', () => {
  it('confronta le versioni come numeri', () => {
    expect(newer('1.10.0', '1.9.3')).toBe(true); expect(newer('v1.0.0', '1.0.0')).toBe(false); expect(newer('1.0.0', '1.0.1')).toBe(false);
  });
  it('legge la release e la sua impronta', () => {
    const j = { tag_name: 'v1.1.0', html_url: 'h', published_at: 'd', assets: [{ name: 'ChefHub-1.1.0.apk', browser_download_url: 'u', size: 1, digest: 'sha256:ab' }] };
    expect(readRelease(j)).toMatchObject({ version: '1.1.0', sha256: 'ab', url: 'u' });
    expect(readRelease({ ...j, assets: [] })).toBeNull();
  });
  it('legge la scheda nel repo e rifiuta quelle manomesse', () => {
    const j = { version: '1.2.0', file: 'ChefHub-1.2.0.apk', sha256: 'a'.repeat(64), size: 5, date: 'd', notes: 'n' };
    expect(readManifest(j)).toMatchObject({ version: '1.2.0', url: 'https://raw.githubusercontent.com/Nannu01/ChefHub/main/release/ChefHub-1.2.0.apk' });
    expect(readManifest({ ...j, file: '../../../altro/x.apk' })).toBeNull();
    expect(readManifest({ ...j, sha256: '' })).toBeNull();
  });
});

describe('Open Prices', () => {
  const row = (name: string, tag: string, price: number, q: number) => ({ price, date: '2026-12-01', price_is_discounted: false, category_tag: null, price_per: null, product: { product_name: name, product_quantity: q, product_quantity_unit: 'g', categories_tags: [tag] }, location: { osm_name: 'Conad', osm_brand: 'Conad', osm_address_city: 'Milano' } });
  it('non confonde prodotti diversi della stessa categoria', () => {
    expect(matchRow(row('Zuppa pronta di spaghetti', 'en:spaghetti', 1.2, 500))).toBeNull();
    expect(matchRow(row('Spaghetti n.5', 'en:spaghetti', 99, 500))).toBeNull();
    expect(matchRow(row('Spaghetti n.5', 'en:spaghetti', 1.1, 500))?.id).toBe('spaghetti');
    expect(matchRow(row('Kefir ai mirtilli', 'en:kefir', 1.8, 500))).toBeNull();
  });
});
