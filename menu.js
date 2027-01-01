// Menu startowe, ladowanie, pauza, mapka w rogu i sterowanie palcami. Gra (Strona39.cs) co klatke podaje miastoStan, a odbiera miastoSter
(()=>{
 const $=i=>document.getElementById(i), q=new URLSearchParams(location.search), st=$('start'), hud=$('hud'), auto=q.has('pomiar')||q.has('odrazu');
 const pam=(k,d)=>{ try{ return JSON.parse(localStorage.getItem('w39_'+k))??d; }catch{ return d; } }, zap=(k,v)=>{ try{ localStorage.setItem('w39_'+k,JSON.stringify(v)); }catch{} };
 const M=window.MENU={gotowa:false,otwarte:true,bylaJazda:false}, S=window.miastoSter={gaz:0,kier:0,reczny:0,dx:0,dy:0,bity:0};   // bity: 1 widok, 2 powrot na jezdnie, 4 klakson, 8 od poczatku
 const graj=(m,w)=>{ try{ window.gra?.SendMessage('Strona39',m,w); }catch(e){ console.warn('menu '+e); } };
 // ---- ladowanie
 M.postep=(p,t)=>{ p=Math.max(M.p||0,Math.min(1,p)); M.p=p; $('pasek').firstElementChild.style.transform=`scaleX(${p})`; $('proc').textContent=Math.round(100*p)+'%'; if(t) $('opis').textContent=t; };
 M.blad=t=>{ $('lad').hidden=true; $('uwaga').textContent=t; $('uwagaD').hidden=false; };
 // silnik stanal: zamiast angielskiego okna komunikat w menu i dziennik do wyslania. true = blad obsluzony
 M.awaria=m=>{ if(/pointer ?lock|exited the lock/i.test(m)) return true; if(M.padla) return true; M.padla=true; console.error('AWARIA',m); M.gotowa=false; for(const i of ['jedz','odnowa']) $(i).hidden=true; if(!M.otwarte){ M.otwarte=true; zeruj(); st.classList.remove('koniec','zywe'); hud.classList.remove('jest'); $('dotyk').hidden=$('plan').hidden=true; if(document.pointerLockElement) document.exitPointerLock(); } M.blad('Gra się zatrzymała. Odśwież stronę, żeby zagrać od nowa.'); return true; };
 M.wejscie=()=>{ if(!window.gra) return setTimeout(M.wejscie,50); M.gotowa=true; M.postep(1); performance.mark('miasto-gotowe'); console.log('MIASTO gotowe do jazdy po '+(performance.now()/1000).toFixed(1)+' s'); $('lad').hidden=true; $('jedz').hidden=false; ust(); if(auto) return jazda(); st.classList.add('zywe'); if(!document.activeElement||document.activeElement===document.body) $('jedz').focus({focusVisible:false}); };
 // ---- menu i pauza
 const karta=n=>{ for(const b of st.querySelectorAll('nav [data-k]')) b.setAttribute('aria-expanded',b.dataset.k===n); for(const k of st.querySelectorAll('.karta')) k.hidden=k.id!=='k_'+n; if(n&&innerHeight<700) $('k_'+n)?.scrollIntoView({block:'nearest',behavior:'smooth'}); };
 function jazda(){ if(!M.gotowa) return; M.otwarte=false; M.bylaJazda=true; st.classList.add('koniec'); hud.classList.add('jest'); $('dotyk').hidden=!palce; graj('Pauza',0); window.miastoDzwiek?.ktx()?.resume?.().catch(()=>{}); $('gra').focus(); $('jedz').textContent='Wróć do jazdy'; $('odnowa').hidden=false; }
 function pauza(){ if(M.otwarte||!M.bylaJazda) return; M.otwarte=true; zeruj(); st.classList.remove('koniec'); hud.classList.remove('jest'); $('dotyk').hidden=true; $('plan').hidden=true; graj('Pauza',1); if(document.pointerLockElement) document.exitPointerLock(); $('jedz').focus({focusVisible:false}); }
 M.jazda=jazda; M.pauza=pauza;
 // kursor blokuje strona; Chrome odrzuca prosbe przez ok. 1,25 s po Esc, wtedy probujemy raz jeszcze
 const zamknij=raz=>{ if(palce||auto||M.otwarte||document.pointerLockElement) return; $('gra').requestPointerLock?.()?.catch?.(()=>{ if(raz) setTimeout(()=>zamknij(false),1300); }); };
 $('jedz').onclick=()=>{ jazda(); zamknij(true); }; $('gra').addEventListener('click',()=>zamknij(true));
 $('odnowa').onclick=()=>{ S.bity|=8; jazda(); zamknij(true); };
 for(const b of st.querySelectorAll('nav [data-k]')) b.onclick=()=>karta(b.getAttribute('aria-expanded')==='true'?'':b.dataset.k);
 let bylZamek=false; document.addEventListener('pointerlockchange',()=>{ const z=!!document.pointerLockElement; if(bylZamek&&!z&&!M.otwarte) pauza(); bylZamek=z; });
 addEventListener('keydown',e=>{ if(e.repeat) return; if(e.code==='Escape'){ if(!$('plan').hidden){ $('plan').hidden=true; return; } M.otwarte?M.bylaJazda&&jazda():pauza(); } else if(e.code==='Tab'&&!M.otwarte){ e.preventDefault(); plan(); } else if(!M.otwarte&&palce&&/^(Key|Arrow|Space)/.test(e.code)) dotykaj(false); },true);
 // gra dostaje klawisze tylko w czasie jazdy; w menu chodzi sie po przyciskach
 for(const z of ['keydown','keyup','keypress']) addEventListener(z,e=>{ if(M.otwarte&&z!=='keyup') e.stopImmediatePropagation(); },true);
 document.addEventListener('visibilitychange',()=>{ if(document.hidden&&!auto) pauza(); });
 // ---- ustawienia
 const gl=$('glos'), os=$('ostrosc'), pl=$('plynnosc'); pl.value=pam('plynnosc',matchMedia('(pointer:coarse)').matches?'30':'60'); const tempo=()=>{ if(window.rowno) rowno.min=pl.value==='30'&&!auto?31:11; }; tempo(); pl.onchange=()=>{ zap('plynnosc',pl.value); tempo(); }; if(!window.rowno) pl.closest('.wiersz').hidden=true; gl.value=pam('glos',90); os.value=pam('ostrosc',matchMedia('(pointer:coarse)').matches?'0.75':'1'); const dpr=()=>+q.get('skala')||(os.value==='max'?Math.min(devicePixelRatio||1,Math.sqrt(3.7e6/(innerWidth*innerHeight))):+os.value);
 M.dpr=dpr; function ust(){ graj('Glosnosc',+gl.value/100); if(window.gra) window.gra.Module.devicePixelRatio=dpr(); } gl.oninput=()=>{ zap('glos',+gl.value); graj('Glosnosc',+gl.value/100); }; os.onchange=()=>{ zap('ostrosc',os.value); ust(); }; addEventListener('resize',()=>{ if(window.gra) window.gra.Module.devicePixelRatio=dpr(); });
 $('pelny').onclick=()=>{ document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.().catch(()=>{}); }; document.addEventListener('fullscreenchange',()=>{ $('pelny').textContent=document.fullscreenElement?'Wyłącz pełny ekran':'Włącz pełny ekran'; if(!document.fullscreenElement&&!M.otwarte) pauza(); }); if(!document.documentElement.requestFullscreen) $('pelny').hidden=true;
 // ---- okienko pomiaru: skad sie bierze wolna klatka na danym urzadzeniu
 const pu=$('pomiarU'), li=$('licznik'); pu.value=String(pam('pomiar','0')); pu.onchange=()=>zap('pomiar',pu.value); if(!window.rowno) pu.closest('.wiersz').hidden=true;
 setInterval(()=>{ li.hidden=pu.value!=='1'||M.otwarte||!window.rowno; if(li.hidden) return; const m=window.DZIENNIK?.zmierz(3000), c=$('gra'); if(!m) return;
  li.textContent=`${m.kl} kl/s, najdłuższa ${m.naj} ms\nprocesor ${m.cpu} ms, karta ${m.karta} ms\nobraz ${c.width}x${c.height}, paczki ${m.paczki}, z urządzenia ${window.CALOSC?.zUrzadzenia||0}`; },1000); 
 // ---- mapka: obraz narysowany z naszego modelu (eksport/mapka/mapka.py), kierunek jazdy zawsze u gory
 const X={x:0,z:0,kat:0,v:0}; let ob,dane,kt=null,ostU=0,ostN='',nrU=0; const cm=$('mapka').querySelector('canvas'), cp=$('plan').querySelector('canvas'), g=cm.getContext('2d');
 fetch('mapka.json').then(r=>r.json()).then(async d=>{ const o=new Image(); o.src='mapka.webp'; await o.decode(); ob=o; dane=d; }).catch(e=>console.warn('mapka '+e));
 const PROM=105;   // tyle metrow widac od auta do brzegu
 function strzalka(c,r){ c.beginPath(); c.moveTo(0,-r); c.lineTo(r*.72,r*.8); c.lineTo(0,r*.42); c.lineTo(-r*.72,r*.8); c.closePath(); c.fillStyle='#f3b355'; c.fill(); c.lineWidth=r*.16; c.strokeStyle='#1a1008'; c.stroke(); }
 function mapka(){ const w=Math.round(cm.clientWidth*Math.min(2,devicePixelRatio||1)); if(!w) return; if(cm.width!==w) cm.width=cm.height=w; const s=w/2/PROM, px=ob.width/dane.sx, c=w/2, cy=c*1.18, R=PROM*1.75; const a=(X.kat-90)*Math.PI/180;
  g.setTransform(1,0,0,1,0,0); g.fillStyle='#26211f'; g.fillRect(0,0,w,w); g.translate(c,cy); g.rotate(a); g.scale(s,s); const ix=(X.x-dane.x0)*px, iy=(dane.z0+dane.sz-X.z)*px, r=R*px, x0=Math.max(0,ix-r), y0=Math.max(0,iy-r), x1=Math.min(ob.width,ix+r), y1=Math.min(ob.height,iy+r); if(x1>x0&&y1>y0) g.drawImage(ob,x0,y0,x1-x0,y1-y0,(x0-ix)/px,(y0-iy)/px,(x1-x0)/px,(y1-y0)/px);
  g.setTransform(1,0,0,1,c,cy); strzalka(g,w*.062);
  const n=w*.43; let nx=Math.sin(a), ny=-Math.cos(a); g.setTransform(1,0,0,1,c+nx*n,c+ny*n); g.beginPath(); g.arc(0,0,w*.055,0,7); g.fillStyle='#1a1613'; g.fill(); g.fillStyle='#f1e4c8'; g.font=`600 ${Math.round(w*.075)}px "Gill Sans","Century Gothic",sans-serif`; g.textAlign='center'; g.textBaseline='middle'; g.fillText('N',0,w*.004); }
 function gdzie(){ let n='',m=18*18; for(const [nz,p] of dane.ulice) for(let i=0;i+3<p.length;i+=2){ const ax=p[i],az=p[i+1],bx=p[i+2]-ax,bz=p[i+3]-az; let t=((X.x-ax)*bx+(X.z-az)*bz)/(bx*bx+bz*bz||1); t=t<0?0:t>1?1:t; const dx=X.x-ax-bx*t,dz=X.z-az-bz*t; let d=dx*dx+dz*dz; if(nz===ostN) d*=.55; if(d<m){ m=d; n=nz; } } return n; }
 function plan(){ const P=$('plan'); P.hidden=!P.hidden; if(!P.hidden) rysujPlan(); } M.plan=plan;
 function rysujPlan(){ if(!ob) return; const d=Math.min(2,devicePixelRatio||1), w=cp.width=innerWidth*d, h=cp.height=innerHeight*d, c=cp.getContext('2d'), o=dane.obszar, s=Math.min(w/(o[2]-o[0]),h/(o[3]-o[1]))*.94, px=ob.width/dane.sx, T=(x,z)=>[w/2+(x-(o[0]+o[2])/2)*s,h/2-(z-(o[1]+o[3])/2)*s]; c.fillStyle='#26211f'; c.fillRect(0,0,w,h); const [a,b]=T(dane.x0,dane.z0+dane.sz); c.imageSmoothingQuality='high'; c.drawImage(ob,a,b,ob.width/px*s,ob.height/px*s);
  c.textAlign='center'; c.textBaseline='middle'; c.lineJoin='round'; for(const [t,x,z,k,r] of dane.napisy){ const [e,f]=T(x,z); c.save(); c.translate(e,f); c.rotate(-k*Math.PI/180); c.font=`${Math.max(11*d,r*s)}px "Gill Sans","Century Gothic",sans-serif`; c.lineWidth=3.2*d; c.strokeStyle='rgba(28,22,18,.92)'; c.strokeText(t,0,0); c.fillStyle='#f6ebd2'; c.fillText(t,0,0); c.restore(); }
  const [e,f]=T(X.x,X.z); c.save(); c.translate(e,f); c.rotate((90-X.kat)*Math.PI/180); strzalka(c,13*d); c.restore(); }
 let planOd=0; const planP=e=>{ if(e.button===0&&performance.now()-planOd>350){ planOd=performance.now(); plan(); } }; $('mapka').onpointerup=planP; $('plan').onpointerup=planP;   // pointerup, bo klikniecia nie ma, gdy drugi kciuk trzyma gaz
 let kl=0; (function petla(){ (window.rafStrony||requestAnimationFrame)(petla); if(M.otwarte||!ob||++kl&1) return; const s=window.miastoStan; if(!s) return; X.x=s[0]; X.z=s[1]; X.kat=s[2]; if(!$('plan').hidden){ if(kl%8===0) rysujPlan(); } else mapka();
  const t=performance.now(); if(t-ostU>300){ ostU=t; const n=gdzie(); if(n!==ostN){ ostN=n; const u=$('ulica'), k=++nrU; u.style.opacity=0; setTimeout(()=>{ if(k===nrU){ u.textContent=n; u.style.opacity=1; } },300); } } })();
 // ---- palce
 let palce=q.has('dotyk')||matchMedia('(pointer:coarse)').matches; const D=$('dotyk');
 function dotykaj(t){ palce=t; document.body.classList.toggle('palce',t); D.hidden=!t||M.otwarte; for(const e of document.querySelectorAll('[data-dla]')) e.hidden=(e.dataset.dla==='palce')!==t; if(!t) zeruj(); }
 // palce obsluguje strona (zdarzenia pointer*). Do silnika dotyk nie moze dojsc: jego wlasna obsluga konczy sie bledem SuspendError i oknem z komunikatem
 for(const z of ['touchstart','touchmove','touchend','touchcancel']) addEventListener(z,e=>{ if(z==='touchstart'&&!palce) dotykaj(true); e.stopImmediatePropagation(); },{capture:true,passive:true});
 const kt1=new Map(), gk=$('galka'), gi=gk.firstElementChild; function zeruj(){ S.gaz=S.kier=S.reczny=0; kt1.clear(); gi.style.transform=''; for(const b of D.querySelectorAll('.wcis')) b.classList.remove('wcis'); gazD=hamD=0; } let gazD=0,hamD=0;
 const ster=(e,r)=>{ const x=Math.max(-46,Math.min(46,e.clientX-r.x)), y=Math.max(-46,Math.min(46,e.clientY-r.y)), a=Math.abs(x)/46; gi.style.transform=`translate(${x}px,${y*.35}px)`; S.kier=a<.08?0:Math.sign(x)*Math.pow((a-.08)/.92,1.35); };
 D.addEventListener('pointerdown',e=>{ e.preventDefault(); const k=e.target.closest('.kolo'), id=k?.id; try{ D.setPointerCapture(e.pointerId); }catch{} k?.classList.add('wcis');
  if(id==='galka'||!k&&e.clientX<innerWidth*.42&&e.clientY>innerHeight*.45){ const r=gk.getBoundingClientRect(), p={co:'ster',k:gk,x:id?r.left+r.width/2:e.clientX,y:id?r.top+r.height/2:e.clientY}; kt1.set(e.pointerId,p); ster(e,p); }
  else if(id==='gaz'){ gazD=1; kt1.set(e.pointerId,{co:'gaz',k}); } else if(id==='ham'){ hamD=1; kt1.set(e.pointerId,{co:'ham',k}); }
  else if(k){ kt1.set(e.pointerId,{co:'',k}); if(id==='pauzaD') pauza(); else S.bity|={widokD:1,powrD:2,klakD:4}[id]||0; } else kt1.set(e.pointerId,{co:'widok',x:e.clientX,y:e.clientY}); S.gaz=hamD?-1:gazD; });
 D.addEventListener('pointermove',e=>{ const p=kt1.get(e.pointerId); if(!p) return; if(p.co==='ster') ster(e,p); else if(p.co==='widok'){ S.dx+=(e.clientX-p.x)*2.2; S.dy-=(e.clientY-p.y)*2.2; p.x=e.clientX; p.y=e.clientY; } });
 const pusc=e=>{ const p=kt1.get(e.pointerId); if(!p) return; kt1.delete(e.pointerId); p.k?.classList.remove('wcis'); if(p.co==='ster'){ S.kier=0; gi.style.transform=''; } if(p.co==='gaz') gazD=0; if(p.co==='ham') hamD=0; S.gaz=hamD?-1:gazD; }; D.addEventListener('pointerup',pusc); D.addEventListener('pointercancel',pusc);
 document.addEventListener('contextmenu',e=>{ if(palce) e.preventDefault(); }); document.addEventListener('gesturestart',e=>e.preventDefault());
 dotykaj(palce); if(!palce) karta('ster');
})();
