'use strict';
const fs = require('node:fs');
const path = require('node:path');
const proof = require('./core');
async function build(folder, output, title='Workshop evidence') {
  if (!folder || !output || !/\.zip$/i.test(output)) throw Error('Usage: node pack.js folder output.zip "Title"');
  const items = [];
  let duplicates = 0;
  for (const f of fs.readdirSync(folder,{withFileTypes:true})) {
    if (!f.isFile() || !/\.(png|jpg|jpeg|webp)$/i.test(f.name)) continue;
    const file = path.join(folder,f.name);
    if (fs.statSync(file).size > proof.limit) throw Error('File exceeds 120 MiB');
    if (!proof.insert(items,f.name,fs.readFileSync(file))) duplicates++;
  }
  const blob = proof.pack(title,proof.sort(items));
  fs.writeFileSync(output,new Uint8Array(await blob.arrayBuffer()),{flag:'wx'});
  console.log({captures:items.length, duplicates, missingSteps:proof.gaps(items), bytes:blob.size});
}
if (require.main === module) build(...process.argv.slice(2)).catch(e => {
  console.error(e.message);
  process.exitCode = 1;
});
