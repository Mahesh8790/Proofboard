'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const proof = require('./core');
const data = i=>Uint8Array.of(137,80,78,71,13,10,26,10,i);
function captures(names) {
  const items=[];
  names.forEach((name,i)=>proof.insert(items,name,data(i)));
  return items;
}
test('Show the base capture before its numbered continuations',()=>{
  const items=captures(['01-Bug image 2.png','01-Bug.png','01-Bug image 10.png']);
  assert.deepEqual(proof.sort(items).map(x=>x.caption),['Bug','Bug image 2','Bug image 10']);
});
test('Step numbers sort numerically with unnumbered files last',()=>{
  assert.deepEqual(proof.sort(captures(['10-f.png','notes.png','2-b.jpg'])).map(x=>x.step),[2,10,0]);
});
test('Report gaps without counting repeated steps twice',()=>{
  assert.deepEqual(proof.gaps(captures(['01-a.png','01-b.png','04-c.png'])),[2,3]);
});
test('Renaming an identical capture does not duplicate it',()=>{
  const items=captures(['first.png']);
  assert.equal(proof.insert(items,'other.png',data(0)),false);
  assert.equal(proof.insert(items,'first.png',data(1)),true);
  assert.equal(items.length,2);
});
test('Reject unexpected file signatures',()=>{
  assert.throws(()=>proof.insert([],'a.png',Buffer.from('<html>')),/header/);
});
test('Identify JPEG and WebP bytes independently of filenames',()=>{
  assert.equal(proof.format(Uint8Array.of(255,216,255)),'jpg');
  assert.equal(proof.format(Buffer.from('RIFFabcdWEBP')),'webp');
});
test('Prevent empty exports',()=>assert.throws(()=>proof.pack('Empty',[]),/Add screenshots/));
test('Use the ZIP standard CRC32 check value',()=>assert.equal(proof.crc(Buffer.from('123456789')),0xcbf43926));
test('Generate safe paths and escape text in the gallery',async()=>{
  const items=captures(['../proof.png']);
  items[0].note='<script>alert(1)</script>';
  const b=Buffer.from(await proof.pack('<img>',items).arrayBuffer());
  assert.equal(b.readUInt32LE(0),0x04034b50);
  assert.equal(b.readUInt32LE(b.length-22),0x06054b50);
  assert.equal(b.readUInt16LE(b.length-12),3);
  const gallery=b.subarray(40,40+b.readUInt32LE(18)).toString();
  assert.ok(gallery.includes('images/001.png'));
  assert.ok(gallery.includes('&#60;script&#62;'));
  assert.ok(!gallery.includes('<script>'));
});
test('Enforce the image count limit',()=>{
  const items=captures(Array(150).fill('img.png'));
  assert.throws(()=>proof.insert(items,'extra.png',data(151)),/Limit/);
});
