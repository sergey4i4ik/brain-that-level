// Helpers for reading a text-serialized Unity project (scenes, prefabs, .meta files).
import fs from 'node:fs';
import path from 'node:path';
import YAML from 'yaml';

export const UNITY_ROOT = path.resolve(process.env.UNITY_ROOT ?? 'TicTacToe');
const ASSETS = path.join(UNITY_ROOT, 'Assets');

/** Parse a Unity YAML file into a Map<fileID, {classId, type, stripped, data}>. */
export function parseUnityYaml(file) {
  const text = fs.readFileSync(file, 'utf8');
  const docs = new Map();
  const parts = text.split(/^--- /m).slice(1);
  for (const part of parts) {
    const nl = part.indexOf('\n');
    const header = part.slice(0, nl);
    const m = header.match(/^!u!(\d+) &(-?\d+)( stripped)?/);
    if (!m) continue;
    const body = part.slice(nl + 1);
    let parsed;
    try {
      parsed = YAML.parse(body, { intAsBigInt: true, uniqueKeys: false });
    } catch {
      continue;
    }
    const type = Object.keys(parsed ?? {})[0];
    docs.set(m[2], { classId: Number(m[1]), type, stripped: !!m[3], data: normalize(parsed[type]) });
  }
  return docs;
}

// BigInt -> string for fileIDs, Number otherwise (keeps other ints usable).
function normalize(v, key = '') {
  if (typeof v === 'bigint') {
    return /fileID|ID$|Id$/i.test(key) || v > 2n ** 52n || v < -(2n ** 52n) ? v.toString() : Number(v);
  }
  if (Array.isArray(v)) return v.map((x) => normalize(x, key));
  if (v && typeof v === 'object') {
    const o = {};
    for (const [k, x] of Object.entries(v)) o[k] = normalize(x, k);
    return o;
  }
  return v;
}

/** Build guid -> {path, subs: Map<fileID, spriteInfo>} index from all .meta files. */
let guidIndex;
export function guids() {
  if (guidIndex) return guidIndex;
  guidIndex = new Map();
  const walk = (dir) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) walk(p);
      else if (e.name.endsWith('.meta')) {
        const txt = fs.readFileSync(p, 'utf8');
        const g = txt.match(/^guid: ([0-9a-f]{32})/m)?.[1];
        if (!g) continue;
        const asset = path.relative(ASSETS, p.slice(0, -5)).replaceAll('\\', '/');
        guidIndex.set(g, { path: asset, metaText: txt });
      }
    }
  };
  walk(ASSETS);
  return guidIndex;
}

/** Sprite slices of a texture: Map<internalID, {name, rect, pivot, border}>, plus ppu. */
const spriteCache = new Map();
export function spriteSlices(guid) {
  if (spriteCache.has(guid)) return spriteCache.get(guid);
  const g = guids().get(guid);
  if (!g) return null;
  const meta = YAML.parse(g.metaText, { intAsBigInt: true, uniqueKeys: false });
  const ti = normalize(meta.TextureImporter ?? {});
  const out = { path: g.path, ppu: ti.spritePixelsToUnits ?? 100, slices: new Map() };
  for (const s of ti.spriteSheet?.sprites ?? []) {
    out.slices.set(String(s.internalID), { name: s.name, rect: s.rect, pivot: s.pivot, border: s.border });
  }
  spriteCache.set(guid, out);
  return out;
}

/** Human readable reference: script name, sprite "file#slice", prefab path... */
export function describeRef(ref) {
  if (!ref || ref.fileID === '0' || ref.fileID === 0) return null;
  if (!ref.guid) return `local:${ref.fileID}`;
  const g = guids().get(ref.guid);
  if (!g) return `pkg:${ref.guid.slice(0, 8)}:${ref.fileID}`;
  if (/\.(png|jpg|psd)$/i.test(g.path)) {
    const s = spriteSlices(ref.guid)?.slices.get(String(ref.fileID));
    return s ? `${g.path}#${s.name}` : g.path;
  }
  return g.path;
}
