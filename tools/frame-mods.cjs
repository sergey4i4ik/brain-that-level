// Frame.prefab overrides (moved / resized parts) in a Unity level, per Frame instance.
// Usage: node tools/frame-mods.cjs 42
const fs=require('fs');const n=process.argv[2];const s=fs.readFileSync(`TicTacToe/Assets/Scenes/Level${n}.unity`,'utf8');
const docs=s.split(/^--- /m);const p=fs.readFileSync('TicTacToe/Assets/Frame.prefab','utf8').split(/^--- /m);
const nameOf=id=>{const d=p.find(d=>d.match(new RegExp('^!u!\\d+ &'+id+'\\b')));if(!d)return '?';const go=d.match(/m_GameObject: \{fileID: (\d+)/);const g=go?p.find(x=>x.match(new RegExp('^!u!1 &'+go[1]+'\\b'))):d;return (g.match(/m_Name: (.*)/)||[])[1];};
for(const fr of docs.filter(d=>d.startsWith('!u!1001')&&/m_Name\s+value: Frame/.test(d))){console.log('---');
const mods=[...fr.matchAll(/target: \{fileID: (\d+)[^\n]*\n\s+propertyPath: (\S+)\n\s+value: (\S*)/g)].map(m=>[m[1],m[2],m[3]]);
for(const [id,pp,v] of mods) if(!/Rotation|Euler|\.z$|m_Name/.test(pp)) console.log(nameOf(id),pp,v);}
