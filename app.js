const $=s=>document.querySelector(s);
const key='1dm-webpro-history';
let entries=JSON.parse(localStorage.getItem(key)||'[]');
function save(){localStorage.setItem(key,JSON.stringify(entries));render()}
function safeURL(raw){try{const u=new URL(raw);return ['http:','https:'].includes(u.protocol)?u.href:null}catch{return null}}
function add(raw){
 const url=safeURL(raw);if(!url){$('#status').textContent='Please enter a valid HTTP(S) URL.';return}
 if(!entries.some(x=>x.url===url)){entries.unshift({url,name:decodeURIComponent(url.split('/').pop().split('?')[0]||'Download'),date:new Date().toLocaleString()});save()}
 $('#url').value='';$('#status').textContent='Added. Choose Preview or Download.';
}
function render(){
 const root=$('#downloads');root.innerHTML='';
 if(!entries.length){root.innerHTML='<div id="empty">Your download list is empty.</div>';return}
 entries.forEach((x,i)=>{
  const div=document.createElement('div');div.className='item';
  const title=document.createElement('div');title.textContent=x.name||x.url;
  const link=document.createElement('a');link.href=x.url;link.textContent=x.url;link.target='_blank';link.rel='noopener';
  const meta=document.createElement('div');meta.className='tag';meta.textContent=x.date||'';
  const preview=document.createElement('button');preview.className='secondary';preview.textContent='Preview';preview.onclick=()=>showPreview(x.url);
  const dl=document.createElement('button');dl.textContent='Download';dl.onclick=()=>download(x.url);
  const del=document.createElement('button');del.className='secondary';del.textContent='Remove';del.onclick=()=>{entries.splice(i,1);save()};
  const actions=document.createElement('div');actions.className='actions';actions.append(preview,dl,del);
  div.append(title,link,meta,actions);root.append(div);
 });
}
function showPreview(url){const v=$('#preview');v.src=url;v.hidden=false;$('#previewNote').textContent='Preview loaded if the source is browser-compatible.';v.load()}
function download(url){
 const a=document.createElement('a');a.href=url;a.download='';a.rel='noopener';document.body.append(a);a.click();a.remove();
 $('#status').textContent='Download requested. The browser/source server controls the result.';
}
$('#add').onclick=()=>add($('#url').value);
$('#url').addEventListener('keydown',e=>{if(e.key==='Enter')add(e.target.value)});
$('#paste').onclick=async()=>{try{$('#url').value=await navigator.clipboard.readText()}catch{$('#status').textContent='Clipboard access is unavailable; paste into the URL field.'}};
$('#clear').onclick=()=>{if(confirm('Clear download history?')){entries=[];save()}};
$('#installHelp').onclick=()=>alert('Desktop Chromium: open chrome://extensions → enable Developer mode → Load unpacked → select the extension folder. On mobile, use direct URLs in this web app; extension support depends on the browser.');
render();
// Extension can open dashboard with ?links=URL1|URL2
const params=new URLSearchParams(location.search);const incoming=params.get('links');
if(incoming){incoming.split('|').forEach(s=>add(decodeURIComponent(s)));history.replaceState({},'',location.pathname)}
