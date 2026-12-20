'use strict';
const fs = require('node:fs');
const path = require('node:path');
const read = file => fs.readFileSync(path.join(__dirname,file),'utf8');
const html = read('index.html')
  .replace("default-src 'self';", "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline';")
  .replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+read('style.css')+'</style>')
  .replace('<script defer src="core.js"></script><script defer src="app.js"></script>','')
  .replace('</body>',()=>'<script>'+read('core.js')+'\n'+read('app.js')+'</script></body>');
if (/<script[^>]+src=|<link rel="stylesheet"/.test(html)) throw Error('Unexpected external asset');
fs.writeFileSync(path.join(__dirname,'Proofboard.html'),html);
console.log('Built Proofboard.html', Buffer.byteLength(html), 'bytes');
