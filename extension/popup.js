let found=[];
const msg=document.getElementById('msg'),count=document.getElementById('count');
document.getElementById('scan').onclick=async()=>{
 try{
  const [tab]=await chrome.tabs.query({active:true,currentWindow:true});
  const results=await chrome.scripting.executeScript({target:{tabId:tab.id},func:()=>{
   const out=new Set();
   document.querySelectorAll('video, video source, audio source').forEach(el=>{
    const u=el.currentSrc||el.src;if(u&&/^https?:/.test(u))out.add(u);
   });
   document.querySelectorAll('a[href]').forEach(a=>{
    const u=a.href;if(/\.(mp4|webm|ogv|mov|m4v|mp3|m4a|pdf|zip)(?:$|[?#])/i.test(u))out.add(u);
   });
   return [...out];
  }});
  found=results[0]?.result||[];
  count.textContent=found.length+' possible direct media/file link(s) found.';
  msg.textContent=found.length?found.slice(0,4).join('\\n'):'No standard direct media links found. Dynamic/DRM streams may not be detectable.';
 }catch(e){msg.textContent='Could not scan this page. Try a normal website tab.'}
};
document.getElementById('send').onclick=async()=>{
 if(!found.length){msg.textContent='Scan first; no links to send.';return}
 const encoded=found.map(encodeURIComponent).join('|');
 const dashboard=chrome.runtime.getURL('dashboard-placeholder');
 await chrome.storage.local.set({detectedLinks:found});
 // Open dashboard URL configured by user; default local dev address.
 chrome.tabs.create({url:'http://localhost:8080/?links='+encoded});
 msg.textContent='Opened dashboard. If it is not running, start the web folder server first.';
};
