'use strict';
const el = id => document.getElementById(id);
const items = [];
let busy = false;
for (const stage of Proof.stages) el('stages').append(new Option(stage,stage));

function refresh(changed=true) {
  const steps = items.filter(x=>x.step).map(x=>x.step);
  const gaps = Proof.gaps(items);
  const unnumbered = items.length-steps.length;
  el('count').textContent = items.length;
  el('steps').textContent = new Set(steps).size;
  el('size').textContent = (items.reduce((s,x)=>s+x.data.length,0)/1048576).toFixed(1);
  if (changed) el('review').checked = false;
  el('export').disabled = busy || !items.length || !el('review').checked || !el('title').value.trim();
  el('review').disabled = busy || !items.length;
  el('health').classList.toggle('warn',!!(gaps.length||unnumbered));
  el('health').textContent = !items.length ? 'Start filenames with 01, 02, 03 to check for missing steps.' :
    [gaps.length?'Missing steps: '+gaps.slice(0,12).join(', ')+(gaps.length>12?' …':''):'',
      unnumbered?unnumbered+' unnumbered':''].filter(Boolean).join(' · ') || 'No gaps in numbered steps.';
  el('missing').textContent = items.length?'Stage labels used: '+new Set(items.map(x=>x.stage).filter(Boolean)).size:'';
}
function remove(item) {
  URL.revokeObjectURL(item.url);
  items.splice(items.indexOf(item),1);
  el('status').textContent='Capture removed. Original file unchanged.';
}
function render() {
  el('drop').hidden = !!items.length;
  el('toolbar').hidden = !items.length;
  el('cards').replaceChildren();
  items.forEach((item,i)=>{
    const card = el('card').content.cloneNode(true);
    const get = selector=>card.querySelector(selector);
    get('small').textContent = 'CAPTURE '+String(i+1).padStart(2,'0')+' / '+item.width+' × '+item.height;
    get('img').src = item.url;
    get('.thumb').onclick = ()=>{el('full').src=item.url;el('preview').showModal()};
    for (const [key,selector] of Object.entries({caption:'.caption',note:'textarea',stage:'.stage',step:'.step'})) {
      const field=get(selector);
      field.value=item[key]||'';
      field.oninput=()=>{
        if (key==='step' && !field.validity.valid) field.value='';
        item[key]=key==='step'?Number(field.value):field.value;
        refresh();
      };
    }
    const [up,down,discard] = card.querySelectorAll('.actions button');
    up.disabled=i===0;
    down.disabled=i===items.length-1;
    for (const [button,delta] of [[up,-1],[down,1]]) button.onclick=()=>{
      items.splice(i,1);items.splice(i+delta,0,item);render();
      el('cards').children[i+delta].scrollIntoView({block:'nearest'});
    };
    discard.onclick=()=>{remove(item);render()};
    el('cards').append(card);
  });
  refresh();
}
async function add(files) {
  if (busy || !files.length) return;
  busy=true;
  let added=0,dupes=0,rejected=0;
  el('status').textContent='Reading images locally…';
  el('add').disabled=el('browse').disabled=el('demo').disabled=true;
  el('cards').inert=el('toolbar').inert=true;
  refresh();
  try {
    for (const file of files) {
      let url;
      try {
        if(file.size>Proof.limit) throw Error('Size');
        const data=new Uint8Array(await file.arrayBuffer());
        const ext=Proof.format(data);
        url=URL.createObjectURL(new Blob([data],{type:'image/'+(ext==='jpg'?'jpeg':ext)}));
        const img=new Image();
        img.src=url;
        await img.decode();
        if(!Proof.insert(items,file.name,data)){dupes++;continue}
        Object.assign(items.at(-1),{url,width:img.naturalWidth,height:img.naturalHeight});
        url=null;
        added++;
      } catch {rejected++}
      finally {if(url) URL.revokeObjectURL(url)}
    }
    if(items.length===added) Proof.sort(items);
    el('status').textContent=added+' added · '+dupes+' duplicates skipped'+
      (rejected?' · '+rejected+' invalid or over limit':'');
  } finally {
    busy=false;
    el('cards').inert=el('toolbar').inert=false;
    el('add').disabled=el('browse').disabled=el('demo').disabled=false;
    render();
  }
}
el('files').onchange=e=>{add([...e.target.files]);e.target.value=''};
el('add').onclick=el('browse').onclick=()=>el('files').click();
document.ondragover=e=>{e.preventDefault(); document.body.classList.add('drag')};
document.ondragleave=e=>{if(!e.relatedTarget) document.body.classList.remove('drag')};
document.ondrop=e=>{e.preventDefault();document.body.classList.remove('drag');add([...e.dataTransfer.files])};
el('sort').onclick=()=>{Proof.sort(items);render()};
el('clear').onclick=()=>{
  if(!confirm('Clear this board and its unsaved notes? Original files are unchanged.'))return;
  while(items.length)remove(items.at(-1));
  el('status').textContent='';
  render();
};
el('review').onchange=()=>refresh(false);
el('title').oninput=el('model').oninput=()=>refresh();
el('export').onclick=()=>{
  const title=el('title').value.trim();
  const link=document.createElement('a');
  link.href=URL.createObjectURL(Proof.pack(title,items,el('model').value.trim()));
  link.download=(title.replace(/[^a-zA-Z0-9_-]+/g,'-').slice(0,64)||'Proofboard')+'.zip';
  link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),60000);
  el('status').textContent='ZIP prepared. Extract it and open index.html to review your gallery.';
};
el('demo').onclick=async()=>{
  const files=[];
  for (const [i,title] of ['Original issue','Failing test','Verified fix'].entries()){
    const c=document.createElement('canvas');c.width=720;c.height=420;
    const ctx=c.getContext('2d');
    ctx.fillStyle='#15332f';ctx.fillRect(0,0,720,420);
    ctx.fillStyle=['#ffd792','#ffa197','#bcf086'][i];ctx.font='bold 22px monospace';
    ctx.fillText('DEMO   /   STOCK CHECK   0'+(i+1),48,74);
    ctx.font='bold 48px sans-serif';ctx.fillText(title,48,174);
    ctx.fillStyle='#fff';ctx.font='28px monospace';
    ctx.fillText(['1 available, sale rejected','Expected true, got false','1 of 1 sold successfully'][i],48,265);
    ctx.fillRect(48,335,(i+1)*200,9);
    files.push(new File([await new Promise(r=>c.toBlob(r))],'0'+(i+1)+'-Sample '+title+'.png',{type:'image/png'}));
  }
  await add(files);
};
render();
