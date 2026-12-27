/* Dessine les tuiles de la carte à part : la page reste libre pour les gestes. */
let cap=42e6,aire=0,cours=0;const C=new Map(),Q=[];
const lache=()=>{for(const [k,o] of C){if(aire<=cap)break;if(o.b&&!o.u){C.delete(k);aire-=o.a;o.b.close()}}};
const image=u=>{let o=C.get(u);if(o){C.delete(u);C.set(u,o);return o}o={u:0,a:0,b:null};o.p=(async()=>{for(let n=0;;n++)try{const r=await fetch(u);if(!r.ok)throw 0;o.b=await createImageBitmap(await r.blob());o.a=o.b.width*o.b.height;aire+=o.a;return o}catch(e){if(n>1){C.delete(u);throw e}await new Promise(r=>setTimeout(r,600))}})();C.set(u,o);return o};
const tuile=async({id,src,x0,y1,w,n,z})=>{const x1=x0+w,y0=y1-w,S=src.filter(s=>s[1]<x1&&s[1]+s[4]*s[3]>x0&&s[2]>y0&&s[2]-s[5]*s[3]<y1&&z>=s[6]-.5).sort((a,b)=>b[3]-a[3]),c=new OffscreenCanvas(n,n),g=c.getContext('2d');g.imageSmoothingQuality='high';let ok=0;
/* les images fines qui couvrent toute la tuile rendent les autres inutiles */
const f=S.filter(s=>s===S[S.length-1]&&s[1]<=x0&&s[1]+s[4]*s[3]>=x1&&s[2]>=y1&&s[2]-s[5]*s[3]<=y0),L=f.length&&f[0][6]?f:S;
const O=L.map(s=>{const o=image(s[0]);o.u++;return o});for(let i=0;i<L.length;i++){try{await O[i].p}catch{continue}const s=L[i],r=s[3],l=Math.max(x0,s[1]),R=Math.min(x1,s[1]+s[4]*r),T=Math.min(y1,s[2]),B=Math.max(y0,s[2]-s[5]*r);if(R<=l||T<=B)continue;const k=n/w;g.drawImage(O[i].b,(l-s[1])/r+(s[7]||0),(s[2]-T)/r+(s[8]||0),(R-l)/r,(T-B)/r,(l-x0)*k,(y1-T)*k,(R-l)*k,(T-B)*k);ok++}O.forEach(o=>o.u--);lache();const b=c.transferToImageBitmap();postMessage({id,b,vide:!ok},[b])};
const suite=()=>{while(cours<3&&Q.length){const t=Q.pop();cours++;tuile(t).catch(()=>postMessage({id:t.id,err:1})).finally(()=>{cours--;suite()})}};
onmessage=e=>{const d=e.data;if(d.cap){cap=d.cap;return}if(d.stop){const i=Q.findIndex(t=>t.id===d.stop);if(i>=0){Q.splice(i,1);postMessage({id:d.stop,stop:1})}return}Q.push(d);suite()};
