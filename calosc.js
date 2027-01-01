// "Pobierz cale miasto": wszystkie paczki naraz do pamieci przegladarki (Cache Storage). Potem gra bierze je z urzadzenia, nie z sieci.
// Lista: Paczki/spis.json (robi ja spis.py po wydaniu). Dolaczyc w <head>, przed czesci.js, bo tamten plik zapamietuje fetch. Nazwy plikow maja skrot tresci, wiec zapisane nigdy sie nie starzeja
(()=>{
 const W=window, NAZWA='w39-miasto', RAZEM=6, sam=W.fetch.bind(W), adr=u=>new URL(u,document.baseURI).href, MB=1e6, $=i=>document.getElementById(i);
 const C=W.CALOSC={stan:'nie',mb:0,razem:0,zUrzadzenia:0}; if(!W.caches) return;
 const mam=new Set(); let skl=null; const gotowe=caches.open(NAZWA).then(async c=>{ skl=c; for(const k of await c.keys()) mam.add(k.url); }).catch(e=>console.warn('calosc '+e));
 W.fetch=async(u,o)=>{ const a=typeof u==='string'?u:u instanceof URL?u.href:u?.url; if(!a||!/\/(Paczki|Build\/cz)\//.test(adr(a))) return sam(u,o); await gotowe; const k=adr(a);
  if(mam.has(k)){ const r=await skl.match(k).catch(()=>null); if(r){ C.zUrzadzenia++; return r; } mam.delete(k); } return sam(u,o); };
 let L=null, stop=null, blok=null; const zapisane=()=>L.pliki.reduce((s,[u,n])=>s+(mam.has(adr(u))?n:0),0);
 async function jeden(u,n,sig){ for(let i=1;;i++) try{ const r=await sam(adr(u),{signal:sig,priority:'low'}); if(!r.ok) throw new Error(r.status+' '+u); const d=await r.arrayBuffer(); if(!r.headers.get('Content-Encoding')&&d.byteLength!==n) throw new Error('zly rozmiar '+u);
   await skl.put(adr(u),new Response(d,{headers:{'Content-Type':'application/octet-stream'}})); mam.add(adr(u)); return; }catch(e){ if(sig.aborted||e.name==='QuotaExceededError'||i>=4) throw e; await new Promise(r=>setTimeout(r,500*2**i)); } }
 function pokaz(t){ const mb=C.mb=Math.round(zapisane()/MB), r=C.razem=Math.round(L.razem/MB), cale=L.pliki.every(([u])=>mam.has(adr(u))); if(cale) C.stan='cale'; $('calePasek').firstElementChild.style.transform=`scaleX(${zapisane()/L.razem})`; $('calePasek').hidden=C.stan==='nie'&&!mb;
  $('caleStan').textContent=t||(C.stan==='cale'?'Całe miasto jest na tym urządzeniu.':C.stan==='trwa'?`Pobrano ${mb} z ${r} MB`:mb?`Pobrano ${mb} z ${r} MB. Możesz dokończyć w dowolnej chwili.`:`Do pobrania ${r} MB, najlepiej przez Wi-Fi.`);
  $('caleStart').hidden=C.stan==='cale'; $('caleStart').textContent=C.stan==='trwa'?'Przerwij':mb?'Dokończ pobieranie':'Pobierz'; $('caleUsun').hidden=C.stan==='trwa'||!mb; }
 async function pobierz(){ C.stan='trwa'; stop=new AbortController(); const sig=stop.signal, kol=L.pliki.filter(([u])=>!mam.has(adr(u))), pr=[[performance.now(),zapisane()]]; let blad=null; pokaz(); navigator.storage?.persist?.().catch(()=>{}); navigator.wakeLock?.request('screen').then(b=>{ C.stan==='trwa'?blok=b:b.release(); }).catch(()=>{});
  const zegar=setInterval(()=>{ const t=performance.now(), z=zapisane(); pr.push([t,z]); if(pr.length>16) pr.shift(); const v=(z-pr[0][1])/(t-pr[0][0]), s=v>0?(L.razem-z)/v/1000:0; pokaz(pr.length>4&&s?`Pobrano ${Math.round(z/MB)} z ${Math.round(L.razem/MB)} MB, jeszcze ${s<75?'ok. minuty':'ok. '+Math.round(s/60)+' min'}`:''); },1000);
  await Promise.all(Array.from({length:RAZEM},async()=>{ while(kol.length&&!sig.aborted) try{ await jeden(...kol.shift(),sig); }catch(e){ if(!sig.aborted){ blad=e; stop.abort(); } } }));
  clearInterval(zegar); blok?.release?.().catch(()=>{}); blok=null; C.stan='nie'; if(blad) console.warn('calosc '+blad); pokaz(blad?(blad.name==='QuotaExceededError'?'Na urządzeniu brakuje miejsca na całe miasto.':'Połączenie się urwało. To, co już pobrane, zostaje.'):''); }
 addEventListener('DOMContentLoaded',async()=>{ try{ const r=await sam('Paczki/spis.json',{cache:'no-cache'}); if(!r.ok) return; L=await r.json(); await gotowe; if(!skl) return; }catch(e){ return; }
  const zyje=new Set(L.pliki.map(([u])=>adr(u))), baza=adr('.'); for(const k of [...mam]) if(k.startsWith(baza)&&!zyje.has(k)){ mam.delete(k); skl.delete(k); }   // paczki ze starszego wydania
  $('caleGuzik').hidden=false; pokaz(); $('caleStart').onclick=()=>C.stan==='trwa'?stop.abort():pobierz(); $('caleUsun').onclick=async()=>{ for(const k of [...mam]) if(k.startsWith(baza)){ await skl.delete(k); mam.delete(k); } C.stan='nie'; pokaz(); }; });
})();
