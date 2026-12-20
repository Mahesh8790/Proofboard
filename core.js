'use strict';
const Proof = (() => {
  const encoder = new TextEncoder();
  const bytes = s => encoder.encode(s);
  const stages = ['Understand','Plan','Design','Build','Test','Review','Release','Automate'];
  const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const limit = 120 * 1024 * 1024;
  function describe(name) {
    const stem = name.replace(/\.[^.]+$/, '');
    const m = stem.match(/^(\d{1,3})(?:[ _.-]+|$)/);
    const step = m ? Number(m[1]) : 0;
    const caption = stem.replace(/^[0-9]{1,3}[ _.-]+/, '').replace(/[-_]+/g, ' ').trim() || 'Capture';
    return { step, caption, stage: '', note: '' };
  }
  function gaps(items) {
    const steps = new Set(items.map(x => x.step));
    const result = [];
    for (let n = 1; n < Math.max(0, ...steps); n++) if (!steps.has(n)) result.push(n);
    return result;
  }
  function format(data) {
    const has = (at, ...sig) => sig.every((b,i) => data[at+i] === b);
    if (has(0,137,80,78,71,13,10,26,10)) return 'png';
    if (has(0,255,216,255)) return 'jpg';
    if (has(0,82,73,70,70) && has(8,87,69,66,80)) return 'webp';
    throw Error('Unsupported image header');
  }
  const table = Array.from({length:256}, (_,n) => {
    for (let k=0;k<8;k++) n = n&1 ? 0xedb88320 ^ (n>>>1) : n>>>1;
    return n>>>0;
  });
  function crc(data) {
    let n = -1;
    for (const v of data) n = (n>>>8) ^ table[(n^v)&255];
    return (n^-1)>>>0;
  }
  function insert(items, name, data) {
    const ext = format(data);
    const check = crc(data);
    if (items.some(x => x.check === check && x.data.length === data.length &&
        x.data.every((v,i) => v === data[i]))) return false;
    if (items.length >= 150 || data.length + items.reduce((s,x) => s+x.data.length,0) > limit)
      throw Error('Limit reached (150 images or 120 MiB)');
    items.push({ ...describe(name), ext, data, check, name });
    return true;
  }
  function sort(items) {
    return items.sort((a,b) => (a.step||1000)-(b.step||1000) ||
      a.name.replace(/\.[^.]+$/, '').localeCompare(b.name.replace(/\.[^.]+$/, ''),'en',{numeric:true}));
  }
  // Standard ZIP, stored entries. Screenshots are already compressed.
  function zip(entries) {
    const local = [], directory = [];
    let offset = 0, size = 0;
    function header(length, sig) {
      const view = new DataView(new ArrayBuffer(length));
      const put = (pos,value,n=2) => view['setUint'+(n*8)](pos,value,true);
      put(0,sig,4);
      return [new Uint8Array(view.buffer),put];
    }
    for (const [path,data] of entries) {
      const name = bytes(path);
      const [a,write] = header(30,0x04034b50);
      write(4,20); write(6,2048); write(12,33); write(14,crc(data),4);
      write(18,data.length,4); write(22,data.length,4); write(26,name.length);
      const [b,record] = header(46,0x02014b50);
      record(4,20); b.set(a.subarray(4),6); record(42,offset,4);
      local.push(a,name,data);
      directory.push(b,name);
      offset += a.length + name.length + data.length;
      size += b.length + name.length;
    }
    const [end,finish] = header(22,0x06054b50);
    finish(8,entries.length); finish(10,entries.length); finish(12,size,4); finish(16,offset,4);
    return new Blob([...local,...directory,end],{type:'application/zip'});
  }
  function pack(title,items,model='') {
    if (!items.length) throw Error('Add screenshots first');
    const captures = items.map((x,i) => ({
      file:'images/'+String(i+1).padStart(3,'0')+'.'+x.ext,
      step:x.step || null, caption:x.caption, stage:x.stage, note:x.note,
      bytes:x.data.length, crc32:x.check.toString(16).padStart(8,'0')
    }));
    const gallery = '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(title)+'</title>'+
      '<style>body{margin:5% auto;padding:0 5%;max-width:980px;font:17px/1.5 system-ui;color:#192e2a;background:#f6f6f0}article{break-inside:avoid;border-top:1px solid #b9c8c2;margin:32px 0}img{max-width:100%;max-height:80vh}small{color:#176650}p{white-space:pre-wrap}body{overflow-wrap:anywhere}</style>'+
      '<small>PROOFBOARD / '+items.length+' CAPTURES</small><h1>'+esc(title)+'</h1><p>'+esc(model)+'</p>'+
      captures.map((c,i)=>'<article><h2>'+(i+1)+'. '+esc(c.caption)+'</h2><small>'+
        [c.step?'Step '+c.step:'',esc(c.stage)].filter(Boolean).join(' · ')+'</small><p>'+esc(c.note)+'</p><a href="'+c.file+'"><img alt="'+esc(c.caption)+'" src="'+c.file+'"></a></article>').join('')+'</html>';
    return zip([['index.html',bytes(gallery)],['manifest.json',bytes(JSON.stringify({title,model,captures},null,2))],
      ...captures.map((x,i)=>[x.file,items[i].data])]);
  }
  return {describe,stages,insert,gaps,pack,sort,format,crc,limit};
})();
if (typeof module !== 'undefined') module.exports = Proof;
