// o desenho de quem está lutando: rápido, torto, com gancho no começo, sobra no fim, sem fechar, uma perna maior que a outra
const G=require('../jogo/simbolos.js'),{dado}=require('./risco.js');const TAU=Math.PI*2;
function pressa(i,r,q=1){const s=G.S[i];let p=G.divide(s.f[(r()*s.f.length)|0],90).map(a=>a.slice());if(r()<.4)p.reverse();
  if(s.gira){const c=(r()*89)|0;p=[...p.slice(c,89),...p.slice(0,c+1)];const f=Math.round((r()-.6)*26*q);if(f>0)p=[...p,...p.slice(1,1+f)];else if(f<0)p=p.slice(0,f);}
  else{const a=r()<.4?Math.round(r()*7*q):0,b=r()<.4?Math.round(r()*7*q):0;p=p.slice(a,90-b);}
  const n=p.length,am=.06*q,k1=.6+r()*2,k2=.6+r()*2,f1=r()*TAU,f2=r()*TAU,cx=(r()-.5)*.5*q,cy=(r()-.5)*.5*q,sh=(r()-.5)*.4*q;
  p=p.map(([x,y],j)=>[x+Math.sin(j/n*TAU*k1+f1)*am,y+Math.sin(j/n*TAU*k2+f2)*am]).map(([x,y])=>[x+cx*(x-.5)*(y-.5)*1.6+sh*(y-.5),y+cy*(x-.5)*(y-.5)*1.6]);
  for(let v=0,m=2+Math.round(r()*7*q);v<m;v++)p=p.map((a,j)=>{const b=p[Math.max(0,j-1)],c=p[Math.min(p.length-1,j+1)];return[(a[0]*2+b[0]+c[0])/4,(a[1]*2+b[1]+c[1])/4];});
  const gancho=(a,b)=>{const g=Math.atan2(a[1]-b[1],a[0]-b[0])+(r()<.5?-1:1)*(.9+r()*1.5),l=(.06+r()*.10)*q;return[.35,.7,1].map(u=>[a[0]+Math.cos(g)*l*u,a[1]+Math.sin(g)*l*u]);};
  if(r()<.35*q)p=[...gancho(p[0],p[4]).reverse(),...p];if(r()<.35*q)p=[...p,...gancho(p[p.length-1],p[p.length-5])];
  const a=(r()-.5)*.8*q,sx=.6+r()*.95,c=Math.cos(a),z=Math.sin(a),T=16+r()*34;p=p.map(([x,y])=>[x*sx*c-y*z,x*sx*z+y*c]).map(([x,y])=>[x*T+(r()-.5),y*T+(r()-.5)]);
  const o=[],v=3+r()*5;let j=0;while(j<p.length){o.push([Math.round(p[j|0][0]*3)/3,Math.round(p[j|0][1]*3)/3]);j+=v*(.6+r()*.8);}o.push(p[p.length-1]);return o;}
// riscos que não são nada: rabisco, gancho, letra L, C aberto, vaivém
function nada_(k,r){const T=18+r()*30,p=[];if(k===0){let x=0,y=0,a=r()*TAU;for(let j=0;j<30;j++){a+=(r()-.5)*2.4;p.push([x,y]);x+=Math.cos(a)*3;y+=Math.sin(a)*3;}}
  else if(k===1){const a=r()*TAU,b=a+(1.2+r()*.7)*(r()<.5?-1:1),l=.15+r()*.3;for(let j=0;j<=10;j++)p.push([Math.cos(a)*T*j/10,Math.sin(a)*T*j/10]);const e=p[10];for(let j=1;j<=5;j++)p.push([e[0]+Math.cos(b)*T*l*j/5,e[1]+Math.sin(b)*T*l*j/5]);}
  else if(k===2){const a=r()*TAU,v=1.4+r()*1.6;for(let j=0;j<=16;j++)p.push([Math.cos(a+v*j/16)*T*.6,Math.sin(a+v*j/16)*T*.6]);}
  else if(k===3){const a=r()*TAU;for(let q=0;q<3+(r()*3|0);q++)for(let j=0;j<8;j++){const u=(q%2?1-j/8:j/8)*T;p.push([Math.cos(a)*u-Math.sin(a)*q*1.2+(r()-.5)*2,Math.sin(a)*u+Math.cos(a)*q*1.2+(r()-.5)*2]);}}
  else{let x=0,y=0;for(let q=0;q<7;q++){const X=(r()-.5)*T*1.6,Y=(r()-.5)*T*1.6;for(let j=0;j<5;j++)p.push([x+(X-x)*j/5,y+(Y-y)*j/5]);x=X;y=Y;}}
  return p;}
const passou=g=>!!g&&(G.vale?G.vale(g):g.nota>=G.PASSA);
// els = elementos que o jogador tem; tipos = até onde ele aprendeu
function mede(ger,N,q,els=[0,1,2,3],tipos=3,sem=7){const r=dado(sem),sabe=i=>els.includes(i&3)&&(i>>2)<=tipos,l=[];let ok=0,er=0,nd=0;for(let i=0;i<16;i++){if(!sabe(i))continue;let a=0,b=0,c={};for(let k=0;k<N;k++){const g=G.reconhece(ger(i,r,q),sabe);if(!passou(g))nd++;else if(g.s===i){ok++;a++;}else{er++;b++;c[g.s]=(c[g.s]||0)+1;}}l.push([i,a/N,b/N,c]);}const t=ok+er+nd;return{ok:ok/t,troca:er/t,nada:nd/t,l};}
function lixo(N,els=[0,1,2,3],sem=9){const r=dado(sem),o=[];for(let k=0;k<5;k++){let n=0;for(let j=0;j<N;j++)if(passou(G.reconhece(nada_(k,r),i=>els.includes(i&3))))n++;o.push(n/N);}return o;}
module.exports={pressa,nada_,mede,lixo};
if(require.main===module){const {risca}=require('./risco.js'),pc=x=>(x*100).toFixed(1)+'%',N=+process.argv[2]||150;for(const [n,g,q] of [['normal',risca,1],['lutando',pressa,1],['desespero',pressa,1.5]])for(const e of [[1],[0,1],[0,1,2,3]]){const m=mede(g,N,q,e);console.log(n.padEnd(10),e.length+' el','certo',pc(m.ok),'troca',pc(m.troca),'não leu',pc(m.nada),e.length===4?m.l.map(x=>G.S[x[0]].n.slice(0,9)+' '+(x[1]*100|0)+(x[2]>.02?'(troca '+(x[2]*100|0)+' '+Object.entries(x[3]).sort((a,b)=>b[1]-a[1])[0][0]+')':'')).join(' · '):'');}
 for(const e of [[1],[0,1],[0,1,2,3]])console.log('lixo aceito',e.length+' el','rabisco/gancho/arco/vaivém/ziguezague',lixo(400,e).map(pc).join(' '));const r=dado(1),L=[...Array(100)].map((_,k)=>pressa(k%16,r)),t=process.hrtime.bigint();for(const p of L)G.reconhece(p);console.log('tempo',(Number(process.hrtime.bigint()-t)/1e8).toFixed(2)+' ms');}
