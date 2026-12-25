// Adds a level to the game: to the list in src/levels/index.ts, and to the playing order in
// src/levels/order.ts at the given place, or at the end.
// Usage: node tools/register-level.mjs rope-intro [6]   (src/levels/rope-intro.ts exporting ropeIntro)
import fs from 'fs';
const [name, place] = process.argv.slice(2);
if (!/^[a-z][a-z0-9]*(-[a-z0-9]+)*$/.test(name ?? '')) throw new Error('Give the level name, like rope-intro');
if (!fs.existsSync(`src/levels/${name}.ts`)) throw new Error(`There is no src/levels/${name}.ts`);
const id = name.replace(/-(.)/g, (_, c) => c.toUpperCase());
const read = (file) => fs.readFileSync(file, 'utf8').split(/\r?\n/);

const order = read('src/levels/order.ts');
const start = order.findIndex((l) => l.startsWith('export const LEVEL_ORDER')) + 1;
const total = order.indexOf('];') - start;
const at = place === undefined ? total + 1 : Number(place);
if (!Number.isInteger(at) || at < 1 || at > total + 1) throw new Error(`The place must be 1 to ${total + 1}`);
if (order.includes(`  '${name}',`)) throw new Error(`${name} is already in the order`);
order.splice(start + at - 1, 0, `  '${name}',`);

const index = read('src/levels/index.ts');
const line = `import { ${id} } from './${name}';`;
if (!index.includes(line)) {
  index.splice(index.findLastIndex((l) => l.startsWith('import ')) + 1, 0, line);
  index.splice(index.findIndex((l) => l.startsWith('} satisfies')), 0, `  ${name === id ? id : `'${name}': ${id}`},`);
}
fs.writeFileSync('src/levels/index.ts', index.join('\n'));
fs.writeFileSync('src/levels/order.ts', order.join('\n'));
console.log(`${name} is level ${at} of ${total + 1}`);
