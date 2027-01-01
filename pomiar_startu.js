// Pomiar startu WebGPU: dolaczyc w index.html PRZED loaderem. Na koncu w konsoli: miastoPomiar(). Nie zmienia dzialania gry
(()=>{ const t0=performance.now(), L={}, w=(n,ms,b)=>{ const x=L[n]??={razy:0,ms:0,bajty:0,najdluzsze:0}; x.razy++; x.ms+=ms; x.bajty+=b||0; x.najdluzsze=Math.max(x.najdluzsze,ms); };
 const klatki=[], zyje={bufory:0,tekstury:0,szczytBufory:0,szczytTekstury:0}, opisy=new Set(), czasy=[];
 const B={bc:{ 'bc1':.5,'bc4':.5 },f:{ r8:1,rg8:2,r16:2,rgba8:4,bgra8:4,rg16:4,r32:4,rg11:4,rgb1:4,rgb9:4,depth16:2,depth24:4,depth32:4,stencil8:1,rg32:8,rgba16:8,rgba32:16 }};
 const naPx=f=>{ if(f.startsWith('bc')) return B.bc[f.slice(0,3)]||1; if(f.startsWith('etc2-rgb8')||f.startsWith('eac-r11')) return .5; if(f.startsWith('astc')||f.startsWith('etc')||f.startsWith('eac')) return 1; const k=Object.keys(B.f).sort((a,b)=>b.length-a.length).find(k=>f.startsWith(k)); return B.f[k]||4; };
 const rozmiar=d=>{ const s=d.size, W=s.width??s[0], H=s.height??s[1]??1, D=s.depthOrArrayLayers??s[2]??1; let p=0; for(let m=0;m<(d.mipLevelCount||1);m++) p+=Math.max(1,W>>m)*Math.max(1,H>>m)*(d.dimension==='3d'?Math.max(1,D>>m):D); return p*naPx(d.format)*(d.sampleCount||1); };
 const owin=(P,n,po)=>{ if(!P||!P[n]) return; const o=P[n]; P[n]=function(...a){ const t=performance.now(), r=o.apply(this,a); try{ po.call(this,performance.now()-t,a,r,t); }catch(e){} return r; }; };
 const D=globalThis.GPUDevice?.prototype, Q=globalThis.GPUQueue?.prototype;
 owin(D,'createShaderModule',(ms,a)=>w('modul shadera',ms,a[0].code.length));
 for(const [n,s] of [['createRenderPipeline','potok rysowania'],['createComputePipeline','potok obliczen'],['createRenderPipelineAsync','potok rysowania w tle']]) owin(D,n,(ms,a,r,t)=>{ w(s,ms); const d=a[0]; if(d.vertex) opisy.add(JSON.stringify([d.vertex.buffers,d.fragment?.targets,d.multisample?.count,d.depthStencil?.format])); czasy.push(Math.round(t-t0)); });
 const zniszcz=(r,k,b)=>{ zyje[k]+=b; const S='szczyt'+k[0].toUpperCase()+k.slice(1); zyje[S]=Math.max(zyje[S],zyje[k]); const o=r.destroy; let juz=false; r.destroy=function(){ if(!juz){ juz=true; zyje[k]-=b; } return o.call(this); }; };
 owin(D,'createBuffer',(ms,a,r)=>{ w('bufor',ms,a[0].size); zniszcz(r,'bufory',a[0].size); });
 owin(D,'createTexture',(ms,a,r)=>{ const b=rozmiar(a[0]); w('tekstura',ms,b); zniszcz(r,'tekstury',b); });
 owin(Q,'writeBuffer',(ms,a)=>w('wysylka do bufora',ms,a[4]??(a[2].byteLength-(a[3]||0))));
 owin(Q,'writeTexture',(ms,a)=>w('wysylka tekstury',ms,a[1].byteLength)); owin(Q,'submit',ms=>w('submit',ms));
 let p=t0; if(globalThis.requestAnimationFrame){ const k=t=>{ if(t-p>100) klatki.push([Math.round(p-t0),Math.round(t-p)]); p=t; requestAnimationFrame(k); }; requestAnimationFrame(k); }
 globalThis.miastoPomiar=()=>{ const M=x=>+(x/1048576).toFixed(1), o={tabela:Object.fromEntries(Object.entries(L).map(([k,v])=>[k,{razy:v.razy,ms:+v.ms.toFixed(1),najdluzsze:+v.najdluzsze.toFixed(1),MB:M(v.bajty)}])),kartaMB:Object.fromEntries(Object.entries(zyje).map(([k,v])=>[k,M(v)])),rodzajePotokow:opisy.size,potokiPoSekundach:czasy.reduce((a,c)=>{ const s=Math.floor(c/1000); a[s]=(a[s]||0)+1; return a; },{}),dlugieKlatki:klatki}; try{ o.stertaMB=M(gra.Module.HEAPU32.buffer.byteLength); }catch(e){} console.table?.(o.tabela); console.log('MIASTO POMIAR STARTU '+JSON.stringify(o)); return o; };
})();
