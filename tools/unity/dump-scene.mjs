// Print a readable hierarchy of a Unity scene/prefab.
// Usage: node tools/unity/dump-scene.mjs Assets/Scenes/Menu.unity [--full]
import path from 'node:path';
import { UNITY_ROOT, parseUnityYaml, describeRef } from './lib.mjs';

const rel = process.argv[2];
const full = process.argv.includes('--full');
const docs = parseUnityYaml(path.join(UNITY_ROOT, rel));

const r = (v, d = 2) => (typeof v === 'number' ? +v.toFixed(d) : v);
const v2 = (o) => (o ? `(${r(o.x)}, ${r(o.y)})` : '');
const v3 = (o) => (o ? `(${r(o.x)}, ${r(o.y)}, ${r(o.z)})` : '');
const col = (c) => (c ? `rgba(${Math.round(c.r * 255)},${Math.round(c.g * 255)},${Math.round(c.b * 255)},${r(c.a)})` : '');

// Index components by GameObject.
const byGo = new Map();
for (const [id, d] of docs) {
  const go = d.data?.m_GameObject?.fileID;
  if (go && go !== '0') {
    if (!byGo.has(go)) byGo.set(go, []);
    byGo.get(go).push({ id, ...d });
  }
}

function compLine(c) {
  const d = c.data;
  switch (c.type) {
    case 'RectTransform':
      return `Rect anchors ${v2(d.m_AnchorMin)}-${v2(d.m_AnchorMax)} pos ${v2(d.m_AnchoredPosition)} size ${v2(d.m_SizeDelta)} pivot ${v2(d.m_Pivot)}` +
        (d.m_LocalScale && (d.m_LocalScale.x !== 1 || d.m_LocalScale.y !== 1) ? ` scale ${v3(d.m_LocalScale)}` : '') +
        (d.m_LocalRotation && d.m_LocalRotation.z ? ` rotZq ${r(d.m_LocalRotation.z, 3)}` : '');
    case 'Transform':
      return `T pos ${v3(d.m_LocalPosition)} scale ${v3(d.m_LocalScale)}` + (d.m_LocalRotation?.z ? ` rotZq ${r(d.m_LocalRotation.z, 3)} w ${r(d.m_LocalRotation.w, 3)}` : '');
    case 'SpriteRenderer':
      return `Sprite ${describeRef(d.m_Sprite)} color ${col(d.m_Color)} order ${d.m_SortingOrder} draw ${d.m_DrawMode} size ${v2(d.m_Size)}${d.m_FlipX ? ' flipX' : ''}${d.m_FlipY ? ' flipY' : ''}`;
    case 'Camera':
      return `Camera ortho ${d.orthographic} size ${d['orthographic size']} bg ${col(d.m_BackGroundColor)}`;
    case 'Canvas':
      return `Canvas mode ${d.m_RenderMode} order ${d.m_SortingOrder}`;
    case 'CanvasGroup':
      return `CanvasGroup alpha ${d.m_Alpha}`;
    case 'MonoBehaviour': {
      const script = describeRef(d.m_Script) ?? '?';
      const name = script.split('/').pop();
      // Known UI types by field signature.
      if ('m_text' in d)
        return `TMP "${String(d.m_text).replace(/\n/g, '\\n')}" size ${d.m_fontSize} color ${col(d.m_fontColor)} font ${describeRef(d.m_fontAsset)} align ${d.m_HorizontalAlignment}/${d.m_VerticalAlignment}${d.m_enableAutoSizing ? ` auto ${d.m_fontSizeMin}-${d.m_fontSizeMax}` : ''} style ${d.m_fontStyle}`;
      if ('m_Sprite' in d && 'm_Type' in d)
        return `Image ${describeRef(d.m_Sprite) ?? 'none'} color ${col(d.m_Color)} type ${d.m_Type}${d.m_PreserveAspect ? ' preserveAspect' : ''}`;
      if ('m_ReferenceResolution' in d)
        return `CanvasScaler mode ${d.m_UiScaleMode} ref ${v2(d.m_ReferenceResolution)} match ${d.m_MatchWidthOrHeight}`;
      if ('m_OnClick' in d) {
        const calls = (d.m_OnClick?.m_PersistentCalls?.m_Calls ?? []).map((c) => `${c.m_MethodName}(${c.m_Arguments?.m_StringArgument || c.m_Arguments?.m_IntArgument || ''})`);
        return `Button onClick ${calls.join(', ')}`;
      }
      if ('m_Spacing' in d && 'm_ChildAlignment' in d)
        return `Layout spacing ${typeof d.m_Spacing === 'object' ? v2(d.m_Spacing) : d.m_Spacing} align ${d.m_ChildAlignment} pad ${JSON.stringify(d.m_Padding)}${d.m_CellSize ? ` cell ${v2(d.m_CellSize)}` : ''}`;
      if (pkgish(script)) return null;
      const fields = Object.entries(d).filter(([k]) => !k.startsWith('m_') && k !== 'serializedVersion');
      const fs = fields.map(([k, v]) => `${k}=${fmtVal(v)}`).join(' ');
      return `${name} ${full ? fs : fs.slice(0, 300)}`;
    }
    default:
      return full ? c.type : null;
  }
}
const pkgish = (s) => s.startsWith('pkg:');
function fmtVal(v) {
  if (v && typeof v === 'object' && 'fileID' in v) return describeRef(v) ?? 'null';
  if (Array.isArray(v)) return `[${v.map(fmtVal).join(',')}]`;
  if (v && typeof v === 'object') return JSON.stringify(v);
  return String(v);
}

// Roots: transforms with no father.
const tfOf = (goId) => (byGo.get(goId) ?? []).find((c) => c.type === 'Transform' || c.type === 'RectTransform');

function printGo(goId, depth) {
  const go = docs.get(goId);
  if (!go) return;
  const pad = '  '.repeat(depth);
  const active = go.data.m_IsActive === 0 ? ' [inactive]' : '';
  console.log(`${pad}● ${go.data.m_Name}${active}  #${goId}`);
  const comps = byGo.get(goId) ?? [];
  for (const c of comps) {
    const line = compLine(c);
    if (line) console.log(`${pad}    ${line}`);
  }
  const tf = tfOf(goId);
  for (const ch of tf?.data.m_Children ?? []) {
    const chTf = docs.get(ch.fileID);
    if (!chTf) continue;
    if (chTf.stripped) {
      printPrefabInstance(chTf.data.m_PrefabInstance?.fileID, depth + 1);
      continue;
    }
    printGo(chTf.data.m_GameObject.fileID, depth + 1);
  }
}

function printPrefabInstance(piId, depth) {
  const pi = docs.get(piId);
  if (!pi) return;
  const pad = '  '.repeat(depth);
  const mods = pi.data.m_Modification?.m_Modifications ?? [];
  const name = mods.find((m) => m.propertyPath === 'm_Name')?.value;
  console.log(`${pad}◆ prefab ${describeRef(pi.data.m_SourcePrefab)}${name ? ` "${name}"` : ''}  #${piId}`);
  const keep = mods.filter((m) => !/m_Name|m_RootOrder|LocalEuler|m_ConstrainProportions/.test(m.propertyPath));
  const short = keep.map((m) => `${m.propertyPath}=${m.objectReference?.fileID && m.objectReference.fileID !== '0' ? describeRef(m.objectReference) : m.value}`);
  if (short.length) console.log(`${pad}    mods: ${short.join('; ')}`);
}

const roots = [];
for (const [id, d] of docs) {
  if ((d.type === 'Transform' || d.type === 'RectTransform') && !d.stripped && (!d.data.m_Father || d.data.m_Father.fileID === '0')) roots.push(d.data.m_GameObject.fileID);
  if (d.type === 'PrefabInstance' && (!d.data.m_Modification?.m_TransformParent || d.data.m_Modification.m_TransformParent.fileID === '0')) roots.push('pi:' + id);
}
for (const r0 of roots) {
  if (r0.startsWith('pi:')) printPrefabInstance(r0.slice(3), 0);
  else printGo(r0, 0);
}
