import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

export type GetJson = (url: string, options?: { cache?: boolean }) => Promise<unknown>;

const userAgent = "bigpond-refresh/1.0 (+https://bigpond.feuer.dev)";
const minIntervalMs: Record<string, number> = {
  "api.inaturalist.org": 1100,
  "www.marinespecies.org": 250,
  "api.obis.org": 500,
  "nominatim.openstreetmap.org": 1100,
};
const retryStatuses = new Set([429, 500, 502, 503, 504]);

export function createGetJson(cacheDir: string): GetJson {
  const lastRequest = new Map<string, number>();

  async function throttle(host: string) {
    const wait = (lastRequest.get(host) ?? 0) + (minIntervalMs[host] ?? 500) - Date.now();
    if (wait > 0) await new Promise((resolve) => setTimeout(resolve, wait));
    lastRequest.set(host, Date.now());
  }

  async function fetchJson(url: string): Promise<unknown> {
    const host = new URL(url).host;
    for (let attempt = 1; ; attempt++) {
      await throttle(host);
      const response = await fetch(url, { headers: { "User-Agent": userAgent } }).catch(
        (error: unknown) => {
          if (attempt === 4) throw error;
          return undefined;
        },
      );
      if (!response) {
        await new Promise((resolve) => setTimeout(resolve, 2000 * 2 ** attempt));
        continue;
      }
      if (response.status === 204) return null;
      if (response.ok) return response.json();
      if (!retryStatuses.has(response.status) || attempt === 4) {
        throw new Error(`${response.status} ${response.statusText} for ${url}`);
      }
      await new Promise((resolve) => setTimeout(resolve, 2000 * 2 ** attempt));
    }
  }

  return async (url, { cache = false } = {}) => {
    if (!cache) return fetchJson(url);
    const file = join(cacheDir, `${createHash("sha256").update(url).digest("hex")}.json`);
    try {
      return JSON.parse(await readFile(file, "utf8"));
    } catch {
      const body = await fetchJson(url);
      await mkdir(cacheDir, { recursive: true });
      await writeFile(file, JSON.stringify(body));
      return body;
    }
  };
}
