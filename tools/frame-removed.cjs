// Frame parts removed in a Unity level (m_RemovedGameObjects): use null for them in the layout.
// Usage: node tools/frame-removed.cjs TicTacToe/Assets/Scenes/Level42.unity
const fs=require('fs');const f=process.argv[2];
const names={'7416393115017539030':'Ceil','6571909581658117663':'LeftWall','6912998257728759950':'LeftOver','4642622739361896672':'RightWall','7846336351273212825':'RightOver','3367754160364265026':'StartWall','602336373291763684':'FinishWall','1164824269878424789':'Floor'};
const s=fs.readFileSync(f,'utf8').split(/^--- /m);const byId={};for(const b of s){const m=b.match(/^!u!(\d+) &(\d+)/);if(m)byId[m[2]]=b;}
for(const b of s){if(!b.startsWith('!u!1001 '))continue;if(!b.includes('guid: 859bf02a2b5e1a14eb760b8b040f5a76, type: 3}\n'))continue;
 if(!/m_SourcePrefab: \{fileID: 100100000, guid: 859bf02a2b5e1a14eb760b8b040f5a76/.test(b))continue;
 const m=b.match(/m_RemovedGameObjects:\n((?:\s+- \{fileID: \d+[^\n]*\n)+)/);
 const ids=m?[...m[1].matchAll(/fileID: (\d+)/g)].map(x=>names[x[1]]||x[1]):[];
 const tp=(b.match(/m_TransformParent: \{fileID: (\d+)/)||[])[1];let par='root';
 if(tp&&tp!=='0'&&byId[tp]){const go=(byId[tp].match(/m_GameObject: \{fileID: (\d+)/)||[])[1];par=((byId[go]||'').match(/m_Name: (.*)/)||[])[1];const lp=byId[tp].match(/m_LocalPosition: (.*)/);par+=' '+(lp?lp[1]:'');}
 console.log('parent='+par+' removed='+ids.join(','));}
