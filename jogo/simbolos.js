// SÍMBOLOS — cada feitiço é um risco no ar. Aqui mora o formato de cada um e quem reconhece o desenho.
(function(raiz){
'use strict';
const circ=(cx,cy,r,a0,a1,n=24)=>[...Array(n+1)].map((_,i)=>{const a=a0+(a1-a0)*i/n;return[cx+Math.cos(a)*r,cy+Math.sin(a)*r];}),TAU=Math.PI*2;
const onda=(p,v,h)=>[...Array(33)].map((_,i)=>[i/32,.5-Math.sin(i/32*TAU*p)*v*h]);
const oito=[...Array(41)].map((_,i)=>{const a=i/40*TAU;return[.5+Math.sin(a)*.5,.5+Math.sin(a*2)*.24];});
const espiral=(n,s)=>[...Array(61)].map((_,i)=>{const u=i/60,a=u*TAU*n-1.57;return[.5+Math.cos(a)*s*(.07+.43*u),.5+Math.sin(a)*(.07+.43*u)];});
const esse=[...circ(.5,.27,.25,-.5,-Math.PI*1.5,16),...circ(.5,.77,.25,-Math.PI/2,Math.PI*.85,16)];
const estrela=[...Array(6)].map((_,i)=>{const a=Math.PI*.7+i*TAU*2/5;return[.5+Math.cos(a)*.5,.5+Math.sin(a)*.5];});
// número = elemento + 4 × tipo (0 lança e jato, 1 gira, 2 especial, 3 escudo; o 15 é o punho). f = formas aceitas; a 1ª é a que se ensina
const S=[
 {n:'Chama',f:[[[0,1],[.5,0],[1,1]]]},
 {n:'Jorro',f:[onda(1,1,.2),onda(1,-1,.2),onda(1.5,1,.16),onda(1.5,-1,.16)],chato:1},
 {n:'Sopro',f:[circ(.5,.5,.5,-1.57,-1.57+TAU)],gira:1},
 {n:'Pedra',f:[[[0,0],[.5,1],[1,0]]]},
 {n:'Roda de fogo',f:[[[0,1],[.25,0],[.5,.85],[.75,0],[1,1]]],alto:1},
 {n:'Redemoinho',f:[oito,oito.map(([x,y])=>[y*1.02,x])],gira:1},
 {n:'Vendaval',f:[espiral(2,1),espiral(2,-1),espiral(2.6,1),espiral(2.6,-1)]},
 {n:'Tremor',f:[[[0,0],[.25,1],[.5,.15],[.75,1],[1,0]]],alto:1},
 {n:'Meteoro',f:[estrela],gira:1},
 {n:'Cura',f:[esse]},
 {n:'Raio',f:[[[0,0],[1,0],[0,1],[1,1]],[[.65,0],[.1,.55],[.9,.45],[.35,1]]]},
 {n:'Casca de pedra',f:[[[0,1],[0,0],[1,0],[1,1]]]},
 {n:'Escudo de fogo',f:[[[.5,0],[1,1],[0,1],[.5,0]]],gira:1},
 {n:'Escudo de água',f:[[[0,0],...circ(.5,.55,.5,Math.PI,0,14),[1,0]]]},
 {n:'Escudo de vento',f:[[[0,.9],...circ(.5,.38,.34,2.2,7.4,24),[1,.9]]]},
 {n:'Punho de pedra',f:[[...circ(.35,.26,.26,-2.4,1.57,12),...circ(.35,.74,.26,-1.57,2.4,12)]]},
].map((s,i)=>({...s,i,el:i&3,tipo:i>>2}));
const NP=36,comp=p=>{let l=0;for(let i=1;i<p.length;i++)l+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);return l;};
function divide(p,n=NP){const L=comp(p)/(n-1),r=[p[0].slice(0,2)];if(!(L>0))return Array.from({length:n},()=>p[0].slice(0,2));let d=0,a=p[0];for(let i=1;i<p.length;i++){let b=p[i],q=Math.hypot(b[0]-a[0],b[1]-a[1]);while(d+q>=L-1e-9&&r.length<n){const u=(L-d)/q;a=[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u];r.push(a);q=Math.hypot(b[0]-a[0],b[1]-a[1]);d=0;if(q<1e-9)break;}d+=q;a=b;}while(r.length<n)r.push(p[p.length-1].slice(0,2));return r;}
const caixa=p=>{let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const [x,y] of p){a=Math.min(a,x);b=Math.min(b,y);c=Math.max(c,x);d=Math.max(d,y);}return[a,b,c-a,d-b];};
// tira posição e tamanho; estica para o quadrado, menos quando o desenho é bem chato
function normal(p){const [,,w,h]=caixa(p),m=Math.max(w,h)||1,sx=w/m<.15?m:w,sy=h/m<.15?m:h;let cx=0,cy=0;for(const [x,y] of p){cx+=x;cy+=y;}cx/=p.length;cy/=p.length;return p.map(([x,y])=>[(x-cx)/sx,(y-cy)/sy]);}
const rumo=p=>{const r=[];for(let i=1;i<p.length;i++){const dx=p[i][0]-p[i-1][0],dy=p[i][1]-p[i-1][1],l=Math.hypot(dx,dy)||1;r.push([dx/l,dy/l]);}return r;};
const roda=(p,a)=>{const c=Math.cos(a),s=Math.sin(a);return p.map(([x,y])=>[x*c-y*s,x*s+y*c]);};
const MOLDE=[];for(const s of S)for(const f of s.f){const v=[f,[...f].reverse()];for(const q of v){if(s.gira){const d=divide(q,NP);for(let k=0;k<12;k++){const c=Math.round(k*(NP-1)/12),g=[...d.slice(c,NP-1),...d.slice(0,c+1)],n=normal(divide(g));MOLDE.push({s,p:n,r:rumo(n)});}}else{const n=normal(divide(q));MOLDE.push({s,p:n,r:rumo(n)});}}}
// giro total do traço, em voltas: separa círculo, espiral e oito
const voltas=p=>{let t=0,a=0;const r=rumo(p);for(let i=1;i<r.length;i++){const g=Math.atan2(r[i-1][0]*r[i][1]-r[i-1][1]*r[i][0],r[i-1][0]*r[i][0]+r[i-1][1]*r[i][1]);t+=g;a+=Math.abs(g);}return[Math.abs(t)/TAU,a/TAU];};
// quinas vivas: estrela tem, espiral não
const quinas=p=>{const r=rumo(p);let n=0;for(let i=2;i<r.length;i++)if(r[i][0]*r[i-2][0]+r[i][1]*r[i-2][1]<.1){n++;i+=2;}return n;};
// desenho → {s, nota 0..1, folga}. sabe = quais símbolos valem
function reconhece(pts,sabe){if(pts.length<3)return null;const L=comp(pts),[,,w,h]=caixa(pts);if(L<10||Math.max(w,h)<6)return null;const d=divide(pts),[lv]=voltas(d),ch=Math.hypot(d[0][0]-d[NP-1][0],d[0][1]-d[NP-1][1])/L,asp=h/(w||1),qn=quinas(d);if(ch>.93)return null;const nota={};
  const cand=[-.36,-.18,0,.18,.36].map(a=>{const n=normal(roda(d,a));return{n,r:rumo(n),a};});
  for(const m of MOLDE){const i=m.s.i;if(sabe&&!sabe(i))continue;let b=0;for(const c of cand){let q=0,g=0;for(let k=0;k<NP;k++)q+=Math.hypot(c.n[k][0]-m.p[k][0],c.n[k][1]-m.p[k][1]);for(let k=0;k<NP-1;k++)g+=c.r[k][0]*m.r[k][0]+c.r[k][1]*m.r[k][1];const v=1-q/NP*1.55-(1-g/(NP-1))*.26-Math.abs(c.a)*.06;if(v>b)b=v;}
    if(m.s.chato&&asp>.72)b-=(asp-.72)*.6;if(m.s.alto&&asp<.42)b-=(.42-asp)*1.2;
    if(i===2)b-=Math.max(0,lv-1.38)*.8+Math.max(0,.72-lv)*.8;if(i===6)b-=Math.max(0,1.45-lv)*.9+(qn>2?.22:0);if(i===8)b+=qn>=3?.06:-.12;if(i===5)b-=Math.max(0,lv-.62)*.8;
    if(!(nota[i]>b))nota[i]=b;}
  const l=Object.entries(nota).sort((a,b)=>b[1]-a[1]);if(!l.length)return null;return{s:+l[0][0],nota:l[0][1],folga:l[0][1]-(l[1]?l[1][1]:0)};}
const reta=pts=>{const L=comp(pts);return L>0?Math.hypot(pts[0][0]-pts[pts.length-1][0],pts[0][1]-pts[pts.length-1][1])/L:1;};
const PASSA=.61,PERFEITO=.86;
const api={S,reconhece,divide,comp,caixa,reta,PASSA,PERFEITO};if(typeof module!=='undefined')module.exports=api;raiz.Simbolos=api;
})(typeof globalThis!=='undefined'?globalThis:this);
