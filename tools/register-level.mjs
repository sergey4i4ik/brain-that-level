// Registers levelNN in src/levels/index.ts. Usage: node tools/register-level.mjs 42 [43 ...]
import fs from 'fs';
const f='src/levels/index.ts';let s=fs.readFileSync(f,'utf8');
for(const n of process.argv.slice(2)){
  if(s.includes(`level${n} }`)) continue;
  const imports=[...s.matchAll(/^import \{ level\d+ \} from '\.\/level\d+';$/gm)];const last=imports[imports.length-1];
  s=s.slice(0,last.index+last[0].length)+`\nimport { level${n} } from './level${n}';`+s.slice(last.index+last[0].length);
  s=s.replace(/ };(\s*)$/m, `, ${n}: level${n} };$1`);
}
fs.writeFileSync(f,s);
