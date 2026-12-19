const $=x=>document.getElementById(x),fields=['customer','date','auditor','email','warehouse','address','location'];let db,active,photos=[],stream,ocrWorker;
const req=indexedDB.open('rf-varetelling',2);req.onupgradeneeded=()=>{const d=req.result;for(const n of ['controls','items','reports','catalog'])if(!d.objectStoreNames.contains(n))d.createObjectStore(n,{keyPath:'id'})};req.onsuccess=()=>{db=req.result;home()};req.onerror=()=>alert('Lokal database kunne ikke åpnes');
function all(n){return new Promise((ok,no)=>{const r=db.transaction(n).objectStore(n).getAll();r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})}function put(n,v){return new Promise((ok,no)=>{const r=db.transaction(n,'readwrite').objectStore(n).put(v);r.onsuccess=()=>ok();r.onerror=()=>no(r.error)})}function remove(n,id){return new Promise(ok=>{const r=db.transaction(n,'readwrite').objectStore(n).delete(id);r.onsuccess=ok})}const id=()=>crypto.randomUUID(),say=s=>$('status').textContent=s;function visible(edit){$('home').classList.toggle('hide',edit);$('edit').classList.toggle('hide',!edit)}function btn(parent,label,fn){const b=document.createElement('button');b.textContent=label;b.onclick=fn;parent.append(b)}
async function home(){stop();visible(false);$('controls').replaceChildren();for(const c of await all('controls')){const li=document.createElement('li');btn(li,`${c.customer||'Ny kontroll'} · ${c.warehouse||''} · ${c.status}`,()=>open(c.id));$('controls').append(li)}$('reports').replaceChildren();for(const r of await all('reports')){const li=document.createElement('li');li.append(document.createTextNode(`${r.filename||('Varetellingskontroll '+r.customer+'.pdf')} · ${r.date} · ${r.sent?'Sendt':'Ikke bekreftet sendt'}`));btn(li,'Åpne / del rapport',()=>reportActions(r));$('reports').append(li)}}
$('new').onclick=async()=>{const c={id:id(),date:new Date().toLocaleDateString('sv-SE'),auditor:localStorage.getItem('rf-name')||'',email:localStorage.getItem('rf-email')||'',status:'Pågår'};await put('controls',c);open(c.id)};
async function open(cid){active=(await all('controls')).find(x=>x.id===cid);fields.forEach(f=>$(f).value=active[f]||'');photos=[];drawPhotos();visible(true);items()}
async function save(){const c={...active};fields.forEach(f=>c[f]=$(f).value.trim());if(['customer','date','auditor','email','warehouse','address'].some(f=>!c[f])||!/^\S+@\S+\.\S+$/.test(c.email)){say('Fyll ut obligatoriske felt og gyldig e-post.');return false}active=c;await put('controls',c);localStorage.setItem('rf-name',c.auditor);localStorage.setItem('rf-email',c.email);say('Kontroll lagret');return true}$('save').onclick=save;
const num=k=>$(k).value===''?null:Number($(k).value);
function drawPhotos(){const box=$('previews');box.replaceChildren();photos.forEach((src,i)=>{const wrap=document.createElement('span'),img=document.createElement('img');img.src=src;wrap.append(img);btn(wrap,'Fjern',()=>{photos.splice(i,1);drawPhotos()});box.append(wrap)})}
async function addPhotos(files){for(const f of files){if(!f.type.startsWith('image/'))continue;const src=await new Promise(ok=>{const r=new FileReader();r.onload=()=>ok(r.result);r.readAsDataURL(f)});photos.push(src)}drawPhotos()}$('camera').onclick=()=>$('camerafile').click();$('gallery').onclick=()=>$('galleryfile').click();for(const k of ['camerafile','galleryfile'])$(k).onchange=async e=>{await addPhotos(e.target.files);e.target.value='';say('Bilde lagt til. Se forhåndsvisningen under knappene.');};
$('barcode').addEventListener('change',lookup);async function lookup(){const code=$('barcode').value.trim();const found=(await all('catalog')).find(x=>x.id===code);if(found){$('description').value=found.description;$('price').value=found.price??'';say('Forslag fra lokal varekatalog. Kontroller verdiene.')}}
$('add').onclick=async()=>{if(!await save())return;const barcode=$('barcode').value.trim(),description=$('description').value.trim();if(!barcode&&!description&&!photos.length){say('Identifiser varen med kode, beskrivelse eller bilde');return}if(num('counted')===null&&!$('missing').checked){say('Oppgi kontrolltelt antall eller Ikke funnet');return}const a=(await all('items')).filter(x=>x.controlId===active.id);await put('items',{id:id(),controlId:active.id,seq:Math.max(0,...a.map(x=>x.seq))+1,barcode,description,direction:$('direction').value,listed:num('listed'),counted:num('counted'),price:num('price'),missing:$('missing').checked,comment:$('comment').value,photos:[...photos]});if(barcode&&description)await put('catalog',{id:barcode,description,price:num('price')});for(const k of ['barcode','description','listed','counted','price','comment'])$(k).value='';$('missing').checked=false;photos=[];drawPhotos();$('suggestions').replaceChildren();say('Vare lagret');items()};
async function items(){const ul=$('items');ul.replaceChildren();for(const x of (await all('items')).filter(x=>x.controlId===active.id)){const li=document.createElement('li');li.append(document.createTextNode(`${x.seq}. ${x.description||x.barcode||'Bilde'} · ${x.direction} · telt ${x.counted??'–'} · avvik ${x.listed===null||x.counted===null?'–':x.counted-x.listed}`));btn(li,'Slett',async()=>{if(confirm('Slette registreringen?')){await remove('items',x.id);items()}});ul.append(li)}}
$('back').onclick=home;
function esc(s){return String(s??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[x]))}
function reportHTML(c,a,filename){return `<html><meta charset="utf-8"><title>${esc(filename.replace(/\.pdf$/i,''))}</title><style>body{font:12px Arial;padding:16px}table{border-collapse:collapse;width:100%}td,th{border:1px solid #888;padding:6px;text-align:left;vertical-align:top}td:nth-child(1),th:nth-child(1),td:nth-child(4),th:nth-child(4),td:nth-child(5),th:nth-child(5),td:nth-child(6),th:nth-child(6),td:nth-child(7),th:nth-child(7){text-align:right;font-variant-numeric:tabular-nums}th{background:#eaf1f8}td:nth-child(2){min-width:100px}img{max-width:260px;max-height:260px}@media print{button{display:none}}</style><h1>Revisjonsforum AS · Varetellingskontroll</h1><p>Kunde: ${esc(c.customer)}<br>Dato: ${esc(c.date)}<br>Kontrollør: ${esc(c.auditor)} (${esc(c.email)})<br>Lagersted: ${esc(c.warehouse)}<br>Adresse: ${esc(c.address)}<br>Plassering: ${esc(c.location)}<br>ID: ${esc(c.id)}</p><table><tr><th>Nr</th><th>Vare</th><th>Retning</th><th>Liste</th><th>Telt</th><th>Avvik</th><th>Salgspris (kr)</th><th>Kommentar</th></tr>${[...a].sort((x,y)=>x.seq-y.seq).map(x=>`<tr><td>${x.seq}</td><td>${esc(x.description||x.barcode)}</td><td>${esc(x.direction)}</td><td>${x.listed??''}</td><td>${x.counted??(x.missing?'Ikke funnet':'')}</td><td>${x.listed===null||x.counted===null?'':x.counted-x.listed}</td><td>${x.price===null||x.price===undefined?'':Number(x.price).toLocaleString('nb-NO',{minimumFractionDigits:2,maximumFractionDigits:2})}</td><td>${esc(x.comment)}</td></tr>`).join('')}</table><p>Varelinjer: ${a.length}. Avvik: ${a.filter(x=>x.listed!==null&&x.counted!==null&&x.listed!==x.counted).length}.</p><h2>Bildedokumentasjon</h2>${a.flatMap(x=>(x.photos||[]).map(p=>`<div><p>Vare ${x.seq}</p><img src="${p}"></div>`)).join('')}<button onclick="print()">Skriv ut / lagre som PDF</button></html>`}
$('finish').onclick=async()=>{if(!await save())return;const a=(await all('items')).filter(x=>x.controlId===active.id);if(!a.length){say('Registrer minst én vare først');return}active.status='Avsluttet';await put('controls',active);const safeName=active.customer.replace(/[\\/:*?"<>|\x00-\x1f]/g,' ').replace(/\s+/g,' ').trim().replace(/[. ]+$/,'')||'Ukjent kunde';
const existing=(await all('reports')).some(x=>x.customer===active.customer);
const filename=`Varetellingskontroll ${safeName}${existing?' '+active.date:''}.pdf`;
const r={id:id(),controlId:active.id,customer:active.customer,date:active.date,email:active.email,filename,html:reportHTML(active,a,filename),sent:false,created:new Date().toISOString()};await put('reports',r);say('Rapport lagret i arkivet');home()};
function reportActions(r){const blob=new Blob([r.html],{type:'text/html'}),url=URL.createObjectURL(blob),w=window.open(url,'_blank');if(!w)alert('Tillat popup for å åpne rapport');if(confirm('Markere rapporten som sendt? Velg OK bare dersom e-post faktisk er sendt.')){r.sent=true;put('reports',r).then(home)}setTimeout(()=>URL.revokeObjectURL(url),60000)}
$('backup').onclick=async()=>{const data={version:2,controls:await all('controls'),items:await all('items'),reports:await all('reports'),catalog:await all('catalog')},a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}));a.download='RF_Varetelling_backup.json';a.click()};$('restore').onchange=async e=>{try{const d=JSON.parse(await e.target.files[0].text());if(![1,2].includes(d.version)||!Array.isArray(d.controls)||!Array.isArray(d.items))throw Error('Ugyldig fil');if(!confirm('Importere sikkerhetskopien?'))return;for(const n of ['controls','items','reports','catalog'])for(const x of d[n]||[])await put(n,x);home()}catch(err){alert(err.message)}};
function stop(){if(stream)stream.getTracks().forEach(x=>x.stop());stream=null;$('video').classList.add('hide');$('stop').classList.add('hide')}$('stop').onclick=stop;$('scan').onclick=async()=>{if(!('BarcodeDetector'in window)){say('Skanning er ikke støttet i denne nettleseren. Skriv inn koden manuelt.');return}try{const detector=new BarcodeDetector({formats:['ean_13','ean_8','upc_a','code_128']});stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'}});$('video').srcObject=stream;$('video').classList.remove('hide');$('stop').classList.remove('hide');const loop=async()=>{if(!stream)return;try{const a=await detector.detect($('video'));if(a.length){$('barcode').value=a[0].rawValue;stop();lookup();return}}catch{}setTimeout(loop,400)};loop()}catch(e){say('Kamerafeil: '+e.message)}};
// OCR v1.3: suggestions require explicit approval. No OCR data leaves the device after model download.
let ocrBusy=false;
function loadOCR(){return new Promise((resolve,reject)=>{
 if(window.Tesseract){resolve();return}
 const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js';
 s.onload=resolve;s.onerror=()=>reject(Error('OCR-biblioteket kunne ikke lastes. Koble til internett og prøv igjen.'));
 document.head.appendChild(s);
})}
function parseShelfText(raw){
 const lines=raw.split(/\r?\n/).map(s=>s.trim()).filter(Boolean);
 const priceCandidates=[];
 const priceRE=/(?:kr\s*|nok\s*)?(\d{1,6}[,.]\d{1,2}|\d{1,3}(?:[ .]\d{3})+(?:[,.]\d{1,2})?|\d{1,6})\s*(?:kr|,-)?/gi;
 for(const line of lines){
  const contextual=/\b(?:kr|nok|pris|tilbud|før|ord\.?)\b/i.test(line)||/[,.]\d{2}\b/.test(line)||/\d+,-/.test(line);
  if(!contextual)continue;
  for(const m of line.matchAll(priceRE)){
   let t=m[1].replace(/\s/g,'');
   if(/^\d{1,3}(?:\.\d{3})+$/.test(t))t=t.replace(/\./g,'');
   else if(t.includes(',')||t.includes('.'))t=t.replace(/\./g,'').replace(',','.');
   const value=Number(t);
   if(Number.isFinite(value)&&value>0&&value<10000000)priceCandidates.push({value,line});
  }
 }
 const unique=[...new Map(priceCandidates.map(x=>[x.value.toFixed(2),x])).values()];
 const productLines=lines.filter(line=> !/^(?:kr|nok|pris|tilbud|førpris|ordinær pris)\b/i.test(line) && !/^\s*[\d\s.,-]+\s*(?:kr)?$/.test(line) && /[A-Za-zÆØÅæøå]{3}/.test(line));
 const itemLine=lines.find(x=>/\b(?:art\.?\s*nr|varenr|varekode|artikkelnummer)\s*[:.#-]?\s*([A-Z0-9-]{4,})/i.test(x));
 const itemMatch=itemLine?.match(/\b(?:art\.?\s*nr|varenr|varekode|artikkelnummer)\s*[:.#-]?\s*([A-Z0-9-]{4,})/i);
 return {description:productLines.filter(x=>!/\b(?:art\.?\s*nr|varenr|varekode|artikkelnummer)\b/i.test(x)).slice(0,2).join(' ').slice(0,140),number:itemMatch?.[1]||'',prices:unique,raw};
}
function showOCR(result){
 const box=$('suggestions');box.replaceChildren();
 const title=document.createElement('h4');title.textContent='OCR-forslag – kontroller før bruk';box.append(title);
 function field(label,value){const l=document.createElement('label');l.textContent=label;const input=document.createElement('input');input.value=value||'';l.append(input);box.append(l);return input}
 const desc=field('Foreslått varebeskrivelse',result.description);
 const number=field('Foreslått varenummer',result.number);
 const priceLabel=document.createElement('label');priceLabel.textContent='Foreslått salgspris (kr)';
 const price=document.createElement('select');const empty=document.createElement('option');empty.value='';empty.textContent='Velg pris / ingen sikker pris';price.append(empty);
 for(const p of result.prices){const o=document.createElement('option');o.value=String(p.value);o.textContent=p.value.toLocaleString('nb-NO',{minimumFractionDigits:2,maximumFractionDigits:2})+' – '+p.line.slice(0,65);price.append(o)}
 if(result.prices.length===1)price.value=String(result.prices[0].value);
 priceLabel.append(price);box.append(priceLabel);
 const apply=document.createElement('button');apply.type='button';apply.textContent='Godkjenn forslag og fyll inn feltene';apply.addEventListener('click',()=>{
  if(desc.value.trim())$('description').value=desc.value.trim();
  if(number.value.trim())$('barcode').value=number.value.trim();
  if(price.value)$('price').value=price.value;
  say('OCR-forslag overført. Kontroller alle felt før du lagrer varen.');
 });box.append(apply);
 const details=document.createElement('details');const summary=document.createElement('summary');summary.textContent='Vis all gjenkjent tekst';const pre=document.createElement('pre');pre.style.whiteSpace='pre-wrap';pre.style.overflowWrap='anywhere';pre.textContent=result.raw;details.append(summary,pre);box.append(details);
}
$('ocr').onclick=()=>$('ocrfile').click();
$('ocrfile').onchange=async e=>{
 const file=e.target.files?.[0];e.target.value='';if(!file||ocrBusy)return;
 ocrBusy=true;$('ocr').disabled=true;
 try{
  say('Leser hyllelapp. Første gang må OCR-modellen lastes ned via internett. Dette kan ta litt tid.');
  await addPhotos([file]);
  await loadOCR();
  const worker=await Tesseract.createWorker('nor+eng',1,{logger:m=>{if(m.status==='recognizing text')say('Leser tekst: '+Math.round((m.progress||0)*100)+' %')}});
  try{const result=await worker.recognize(file);showOCR(parseShelfText(result.data.text));say('Tekst lest. Se gjennom og godkjenn forslagene.')}finally{await worker.terminate()}
 }catch(err){say('OCR mislyktes: '+err.message+'. Bildet er beholdt. Du kan registrere manuelt.');}
 finally{ocrBusy=false;$('ocr').disabled=false}
};
if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});
