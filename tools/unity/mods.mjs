// List a scene's prefab instances with each modification's target object named, and the world
// position of each instance root (parent transforms applied, no rotation of parents).
// Usage: node tools/unity/mods.mjs Assets/Scenes/Level16.unity [prefabNameFilter]
import path from 'node:path';
import { UNITY_ROOT, guids, parseUnityYaml } from './lib.mjs';

const rel = process.argv[2];
const filter = process.argv[3];
const docs = parseUnityYaml(path.join(UNITY_ROOT, rel));
const prefabCache = new Map();

function prefabDocs(guid) {
  if (!prefabCache.has(guid)) {
    const info = guids().get(guid);
    prefabCache.set(guid, info ? { path: info.path, docs: parseUnityYaml(path.join(UNITY_ROOT, 'Assets', info.path)) } : null);
  }
  return prefabCache.get(guid);
}

/** Name of the object a prefab-internal fileID belongs to (component -> its GameObject). */
function targetName(p, fileID) {
  const d = p?.docs.get(String(fileID));
  if (!d) return `?${fileID}`;
  const goId = d.type === 'GameObject' ? String(fileID) : d.data?.m_GameObject?.fileID;
  const go = p.docs.get(goId);
  return `${go?.data?.m_Name ?? '?'}.${d.type}`;
}

// World offset of a transform (sum of parent positions; parents here are plain groups).
function worldOffset(tfId) {
  let x = 0;
  let y = 0;
  let id = tfId;
  while (id && id !== '0') {
    const t = docs.get(id);
    if (!t) break;
    if (t.stripped) {
      // A transform inside another prefab instance: use that instance's root mods.
      const pi = docs.get(t.data.m_PrefabInstance?.fileID);
      const mods = pi?.data.m_Modification?.m_Modifications ?? [];
      x += Number(mods.find((m) => m.propertyPath === 'm_LocalPosition.x')?.value ?? 0);
      y += Number(mods.find((m) => m.propertyPath === 'm_LocalPosition.y')?.value ?? 0);
      id = pi?.data.m_Modification?.m_TransformParent?.fileID;
      continue;
    }
    x += t.data.m_LocalPosition?.x ?? 0;
    y += t.data.m_LocalPosition?.y ?? 0;
    id = t.data.m_Father?.fileID;
  }
  return { x, y };
}

for (const [id, d] of docs) {
  if (d.type !== 'PrefabInstance') continue;
  const src = d.data.m_SourcePrefab;
  const p = prefabDocs(src?.guid);
  const name = p?.path.split('/').pop() ?? '?';
  if (filter && !name.includes(filter)) continue;
  const mods = d.data.m_Modification?.m_Modifications ?? [];
  const parent = worldOffset(d.data.m_Modification?.m_TransformParent?.fileID);
  const inst = mods.find((m) => m.propertyPath === 'm_Name')?.value ?? '';
  console.log(`◆ ${name} "${inst}" #${id} parentOffset (${+parent.x.toFixed(3)}, ${+parent.y.toFixed(3)})`);
  for (const m of mods) {
    if (/m_Name|m_RootOrder|LocalEuler|m_ConstrainProportions|m_LocalPosition\.z|m_LocalScale\.z/.test(m.propertyPath)) continue;
    const ref = m.objectReference?.fileID && m.objectReference.fileID !== '0' ? `ref:${m.objectReference.fileID}` : m.value;
    console.log(`    ${targetName(p, m.target?.fileID)} ${m.propertyPath}=${ref}`);
  }
}
