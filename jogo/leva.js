// LEVA — o que está no chão e no ar passa de uma horda para a outra. A folha da horda leva um retrato do campo: fogo, água, vento, lava, gelo, marcas, pedras,
// tiros, giros, escudos em volta e aliados. Todo aparelho, e o servidor, monta a horda nova a partir do mesmo retrato, então a conta continua igual em todos.
(function(raiz){
'use strict';
const AB='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789_-',VA={};[...AB].forEach((c,i)=>VA[c]=i);
// cada quadradinho vira uma letra; depois de um ponto vêm duas letras que dizem quantas vezes a anterior se repete. isto roda no quadro em que a horda vira,
// então cada lista é lida uma vez só, e o que está vazio passa direto
const rep=(s,a,n)=>{while(n>4095){s+='.--';n-=4095;}if(n>3)return s+'.'+AB[n>>6]+AB[n&63];while(n--)s+=AB[a];return s;};
const aperta=(v,n=v.length,k=1,teto=63)=>{let s='',a=0,c=0;for(let i=0;i<n;i++){const x=v[i];let z=0;if(x>0){z=(x*k+.5)|0;if(z>teto)z=teto;}if(z===a){c++;continue;}if(c)s=rep(s,a,c);a=z;c=0;s+=AB[z];}return c?rep(s,a,c):s;};
const abre=(s,n,f)=>{let a=0,i=0;for(let k=0;k<s.length&&i<n;k++){if(s[k]==='.'){const q=Math.min(n-i,((VA[s[k+1]]|0)<<6)+(VA[s[k+2]]|0));k+=2;if(a)for(let j=0;j<q;j++)f(i+j,a);i+=q;}else{a=VA[s[k]]|0;if(a)f(i,a);i++;}}};
const solta=(s,n)=>{const v=new Uint8Array(n);abre(s,n,(i,a)=>{v[i]=a;});return v;};
const vai=x=>{if(x<.004&&x>-.004)return 32;const s=(Math.sqrt(Math.min(8,x<0?-x:x)/8)*31+.5)|0;return 32+(x<0?-s:s);},VEM=Float64Array.from({length:64},(_,k)=>{const z=(k-32)/31;return z*Math.abs(z)*8;});
// nome, teto e se vai pela metade da resolução. as marcas são manchas largas, e o vento é liso: pela metade não se nota
const FINO=[['q0',1.8],['q1',1.6],['q2',1.6],['q3',1.6],['q4',1.8],['q5',1.6],['lava',1.1],['gelo',1],['lama',1],['poca',1]],LARGO=[['u',0],['v',0],['quei',1,.95],['umi',1],['trin',1,.95],['cinza',1]],de=(f,k)=>k[0]==='q'&&k.length===2?f.q[+k[1]]:f[k];
const LIM={p:60,v:20,z:40,o:12,a:12,b:26,q:40,w:20,g:8},ONDE={p:'proj',v:'vort',z:'zonas',o:'orb',a:'auras',q:'quedas',w:'avisos'};
// só número, texto e lista disso. quem fez vira o nome da pessoa
const num=x=>Math.round(x*1e4)/1e4,chato=(v,n=0)=>typeof v==='number'?Number.isFinite(v)?num(v):undefined:typeof v==='string'?v.slice(0,24):v===null?null:typeof v!=='object'||n>2||'hp' in v?undefined:Array.isArray(v)?v.length>24?undefined:v.map(x=>chato(x,n+1)??null):Object.fromEntries(Object.entries(v).map(([k,x])=>[k,chato(x,n+1)]).filter(e=>e[1]!==undefined));
const coisa=(o,id)=>{const r={};for(const k in o){if(k==='de'){r.de=id;continue;}if(k==='ja'){r.ja=Array.isArray(o.ja)?[]:{};continue;}const v=k==='hp'?num(o.hp):chato(o[k]);if(v!==undefined)r[k]=v;}return r;};
const VAZIO=n=>Math.ceil(n/4095)*3;
function guarda(L,jog){const f=L.f,{W,H}=f,n=f.n,w=W+1>>1,h=H+1>>1,c={};
  for(const [k,mx] of FINO){const t=aperta(de(f,k),n,63/mx);if(t[0]!=='.'||t.length>VAZIO(n))c[k]=t;}
  const sol=f.sol,v=new Uint8Array(w*h);for(const [k,mx,cl=1] of LARGO){const q=de(f,k),K=63*cl/(mx||1);let tem=0;for(let j=0;j<h;j++)for(let i=0;i<w;i++){const A=j*2*W+i*2,a=i*2+1<W,b=j*2+1<H,B=a?q[A+1]:0,C=b?q[A+W]:0,D=a&&b?q[A+W+1]:0,E=q[A];let z=mx?0:32;if(E||B||C||D){const m=(sol[A]?0:1)+(a&&!sol[A+1]?1:0)+(b&&!sol[A+W]?1:0)+(a&&b&&!sol[A+W+1]?1:0);if(m){const s=(E+B+C+D)/m;z=mx?Math.min(63,(s*K+.5)|0):vai(s);}}v[j*w+i]=z;if(z!==(mx?0:32))tem=1;}if(tem)c[k]=aperta(v);}
  const id=m=>{const j=m&&jog.includes(m)&&!m.fora?m:m&&m.dono;return j&&jog.includes(j)?j.id:null;},o={};
  for(const k in ONDE){const l=L[ONDE[k]].filter(q=>id(q.de)!=null).slice(-LIM[k]).map(q=>coisa(q,id(q.de)));if(l.length)o[k]=l;}
  const b=L.blocos.filter(q=>q.hp>0).map(q=>coisa(q,id(q.de)??jog[0].id));if(b.length)o.b=b;
  const g=L.m.filter(q=>q.time===0&&q.tipo==='golem'&&q.dono&&q.hp>0&&q.fim_>L.t&&id(q)!=null).slice(-LIM.g).map(q=>({de:id(q),x:num(q.x),y:num(q.y),hp:Math.round(q.hp),max:q.max,dano:num(q.dano),acesa:q.acesa|0,t:q.fim_-L.t,mira:q.mira}));if(g.length)o.g=g;
  return Object.keys(c).length||Object.keys(o).length?{c,o}:null;}
// o chão vem antes das pessoas: quem estava em cima do gelo continua em cima dele
function campo(L,lv){const f=L.f,{W,H}=f,n=f.n,w=W+1>>1,h=H+1>>1,c=lv.c||{};
  const {tem,sol}=f;let x0=W,y0=H,x1=0,y1=0;const viva=(x,y)=>{if(x<1||y<1||x>W-2||y>H-2)return;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;};
  for(const [k,mx] of FINO){if(typeof c[k]!=='string')continue;const q=de(f,k),b=k[0]==='q'?1<<+k[1]:0,z=mx/63,ac=b||k==='lava';abre(c[k],n,(i,a)=>{if(sol[i])return;q[i]=a*z;tem[i]|=b;if(ac)viva(i%W,(i/W)|0);});}
  // cada quadrado grande cobre quatro pequenos, e o valor de cada um puxa para os vizinhos: a mancha volta sem degrau
  for(const [k,mx] of LARGO){if(typeof c[k]!=='string')continue;const q=de(f,k),v=solta(c[k],w*h),z=mx?x=>x/63*mx:x=>VEM[x],nada=mx?0:32;
    for(let y=0;y<h;y++){const y2=Math.min(h-1,y+1),yy=y*w,YY=y2*w;for(let x=0;x<w;x++){const x2=Math.min(w-1,x+1),A=v[yy+x],B=v[yy+x2],C=v[YY+x],D=v[YY+x2];if(A===nada&&B===nada&&C===nada&&D===nada)continue;const a=z(A),b=z(B),c1=z(C),d=z(D);
      for(let j=y?0:-1;j<2;j++)for(let i=x?0:-1;i<2;i++){const X=x*2+1+i,Y=y*2+1+j;if(X>=W||Y>=H)continue;const t=Y*W+X;if(sol[t])continue;const m=i<0?0:.25+i*.5,o=j<0?0:.25+j*.5;q[t]=(a*(1-m)+b*m)*(1-o)+(c1*(1-m)+d*m)*o;if(!mx)viva(X,Y);}}}}
  if(x1>=x0){f.x0=x0;f.y0=y0;f.x1=x1+1;f.y1=y1+1;}}
function coisas(L,lv,jog,aliado){const o=lv.o||{},dono=id=>jog.find(m=>m.id===id&&!m.fora),l=k=>Array.isArray(o[k])?o[k].slice(0,LIM[k]).filter(q=>q&&typeof q==='object'&&Number.isFinite(q.x??0)&&Number.isFinite(q.y??0)):[];
  for(const k in ONDE)for(const q of l(k)){const m=dono(q.de);if(m)L[ONDE[k]].push({...JSON.parse(JSON.stringify(q)),de:m});}
  for(const q of l('b'))if(q.x>6&&q.y>6&&q.x<L.W-7&&q.y<L.H-7)L.blocos.push({...q,de:dono(q.de)||jog[0]});L.marca();for(const q of l('g')){const m=dono(q.de);if(m)aliado(m,q);}L.f.chao();}
// a primeira vez que o aparelho roda uma conta é a mais lenta. então ele treina num campo pequeno enquanto a horda abre, e não na virada
let quente=0;function aquece(L){if(quente)return;quente=1;const F=L.f.constructor,vazio={blocos:[],m:[],t:0};for(const k in ONDE)vazio[ONDE[k]]=[];for(let q=0;q<8;q++){const f=new F(72,54);for(const [k] of [...FINO,...LARGO]){const l=de(f,k);for(let i=0;i<f.n;i++)if((i*7+q*31)%11<4)l[i]=((i*13)%29)/29;}const lv=guarda({...vazio,f},[]);campo({f:new F(72,54)},lv);}}
// tamanho e forma, para o servidor não aceitar qualquer coisa
const pequeno=(v,n=0)=>typeof v==='number'?Number.isFinite(v)&&Math.abs(v)<1e6:typeof v==='string'?v.length<60:v==null||typeof v==='boolean'||typeof v==='object'&&n<5&&Object.values(v).every(x=>pequeno(x,n+1));
const vale=lv=>lv==null||typeof lv==='object'&&!Array.isArray(lv)&&Object.entries(lv.c||{}).every(([k,s])=>typeof s==='string'&&s.length<30000&&/^[\w.-]*$/.test(s)&&[...FINO,...LARGO].some(q=>q[0]===k))&&Object.entries(lv.o||{}).every(([k,l])=>LIM[k]&&Array.isArray(l)&&l.length<=LIM[k])&&pequeno(lv.o||{});
const api={guarda,campo,coisas,vale,aquece,aperta,solta};if(typeof module!=='undefined')module.exports=api;raiz.Leva=api;
})(typeof globalThis!=='undefined'?globalThis:this);
