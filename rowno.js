// Rowne tempo klatek. Bez tego przegladarka zleca klatki szybciej, niz karta je rysuje: kolejka sie zapycha i co kilka klatek obraz staje na 80-100 ms.
// Nastepna klatka gry rusza dopiero, gdy na karcie czekaja mniej niz N zlecone klatki. ?rowno=0 wylacza, ?rowno=3 zmienia N
(()=>{
 const N=+(new URLSearchParams(location.search).get('rowno')??2), raf=window.rafStrony=window.requestAnimationFrame.bind(window); if(!N||!window.GPUQueue) return;
 const MIN=+new URLSearchParams(location.search).get('min')||0;   // ms miedzy klatkami. Zwykle 11: na szybkich ekranach (120 Hz) nie czesciej niz ok. 60-75 razy na sekunde. Ustawienie "rowne 30" daje 31 (rowno.min z menu.js)
 let wLocie=0, kolejka=null, od=0; const sub=GPUQueue.prototype.submit; GPUQueue.prototype.submit=function(...a){ kolejka=this; return sub.apply(this,a); };
 window.rowno={czekano:0,klatek:0,min:11,p:[]};   // p: ostatnie klatki [kiedy, ms procesora, ms karty] dla okienka pomiaru
 window.requestAnimationFrame=cb=>{ const proba=t=>{ const m=performance.now()-od; if(wLocie>=N&&m<400||m<(MIN||rowno.min)){ rowno.czekano++; return raf(proba); }
   kolejka=null; const p0=performance.now(); try{ cb(t); } finally { const q=kolejka; if(q){ od=p0; wLocie++; rowno.klatek++; const p1=performance.now(), w=[p0,p1-p0,0]; rowno.p.push(w); if(rowno.p.length>300) rowno.p.splice(0,100); q.onSubmittedWorkDone().then(()=>{ wLocie--; w[2]=performance.now()-p1; },()=>{ wLocie--; }); } } }; return raf(proba); };
})();

