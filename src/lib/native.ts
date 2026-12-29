import { Capacitor, CapacitorHttp, registerPlugin } from '@capacitor/core';

export interface NativePlugin {
  /** Testo, link o immagine arrivati con "Condividi" da un'altra app */
  getShared(): Promise<{ text?: string; image?: string }>;
  /** Scarica l'APK, ne verifica l'impronta SHA-256 e apre l'installazione */
  installUpdate(o: { url: string; sha256: string; name: string }): Promise<{ status: 'ok' | 'permesso' }>;
  /** Apre il sito del supermercato e restituisce il prezzo toccato dall'utente */
  pickPrice(o: { url: string; title: string }): Promise<{ price?: number; label?: string }>;
  addListener(e: 'shared', f: () => void): Promise<{ remove(): void }>;
  addListener(e: 'progress', f: (d: { pct: number }) => void): Promise<{ remove(): void }>;
}
export const Native = registerPlugin<NativePlugin>('ChefNative');
export const isNative = Capacitor.isNativePlatform();

export interface HttpOpts { method?: 'GET' | 'POST'; headers?: Record<string, string>; body?: unknown; timeout?: number }
export interface HttpRes { status: number; text: string; url: string }

/** Richieste HTTP: native su Android (niente limiti CORS), fetch nel browser */
export async function http(url: string, o: HttpOpts = {}): Promise<HttpRes> {
  const timeout = o.timeout ?? 20000;
  if (isNative) {
    const r = await CapacitorHttp.request({
      url, method: o.method ?? 'GET', headers: { ...(o.body ? { 'Content-Type': 'application/json' } : {}), ...o.headers },
      data: o.body, connectTimeout: Math.min(timeout, 15000), readTimeout: timeout, responseType: 'text',
    });
    return { status: r.status, text: typeof r.data === 'string' ? r.data : JSON.stringify(r.data), url: r.url || url };
  }
  const c = new AbortController();
  const t = setTimeout(() => c.abort(), timeout);
  try {
    const r = await fetch(url, { method: o.method, headers: { ...(o.body ? { 'Content-Type': 'application/json' } : {}), ...o.headers }, body: o.body ? JSON.stringify(o.body) : undefined, signal: c.signal });
    return { status: r.status, text: await r.text(), url: r.url || url };
  } finally { clearTimeout(t); }
}
