// SORTEIO — trechos de masmorra diferentes a cada descida.
// O método (árvore mínima + atalhos + papel de cada sala pela distância da entrada) segue a ideia do
// Dungeon Forge, de Majid Manzarpour (licença MIT, github.com/majidmanzarpour/threejs-procedural-dungeon),
// adaptado para salas em grade, com portas nos quatro lados. O código é próprio.
(function(raiz){
'use strict';
const semente=s=>()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^(s>>>15),1|s);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296;};
const VIZ=[['N',0,-1],['S',0,1],['O',-1,0],['L',1,0]],OP={N:'S',S:'N',L:'O',O:'L'};
// quem entra por onde e para onde o trecho leva
const TRECHOS={
  f1a:{and:0,n:5,ent:'S',sai:'N',de:'f1_corredor',para:'f1_guarda'},f1b:{and:0,n:6,ent:'O',sai:'L',de:'f1_fogo',para:'f1_deposito'},
  f2a:{and:1,n:6,ent:'S',sai:'N',de:'f2_canal',para:'f2_ponte'},f2b:{and:1,n:6,ent:'O',sai:'L',de:'f2_fogo',para:'f2_poco'},
  f3a:{and:2,n:7,ent:'S',sai:'N',de:'f3_fornos',para:'f3_muro'},f3b:{and:2,n:6,ent:'O',sai:'L',de:'f3_fogo',para:'f3_arsenal'},
  f4a:{and:3,n:7,ent:'S',sai:'N',de:'f4_estantes',para:'f4_leitura'},f4b:{and:3,n:7,ent:'L',sai:'O',de:'f4_fogo',para:'f4_tumbas'}};
const BANDO=[['sombra','sombra','sombra','sombra','armadura'],['sombra','brasa','lodo','brasa','lodo'],['armadura','armadura','sombra','brasa','lodo'],['sombra','sombra','armadura','brasa','lodo']];
// bilhetes deixados por quem passou
const BILHETES=[
 ['“Contei os dias riscando a parede. Depois percebi que os riscos somem.” Assinado: Hugo, sapateiro.','“Se você está lendo isto, não durma perto das grades.”','“A voz sabe o seu nome antes de você dizer. Pense nisso.”','“Dividi meu último pedaço de pão com uma sombra. Ela chorou.”'],
 ['“A água aqui não mata a sede, porque aqui não existe sede.”','“Vi meu rosto na cisterna. Era de quando eu tinha vinte anos. Entrei aqui com vinte anos. Faz quanto tempo?”','“Ysolda costurou meu ombro e não pediu nada em troca. Se encontrar com ela, agradeça por mim.” Raul.','“As brasas cantam se você ficar quieto. É a mesma música da praça da minha vila.”'],
 ['“Pedi para ele fazer uma perna nova para mim. Ele fez. Agora ela anda quando quer.”','“Encomenda de hoje: quarenta soldados. Motivo: nenhum.”','“O pedreiro está certo. Ninguém deveria descer.”','“Todo fogo desta forja veio de uma fogueira de verdade. Ele guardou cada uma.”'],
 ['“Livro 212. Elias esteve aqui e pediu, de novo, que eu parasse. Disse que não.”','“Livro 340. A aldeia se recusou a ajoelhar. Já não existe aldeia.”','“Livro 341. Sonhei com a mamãe. Ela não me reconheceu.”','“Livro 355. Se eu dividir a alma em pedaços, a morte não vai saber qual deles levar.”']];
function trecho(id,sem){const T=TRECHOS[id],r=semente(sem),chave=(x,y)=>x+','+y;
  for(let tent=0;tent<60;tent++){
    // 1. espalha salas vizinhas a partir da entrada, puxando para o lado da saída
    const S=[{x:0,y:0}],oc=new Map([[chave(0,0),0]]),puxa=VIZ.find(v=>v[0]===T.sai);const proib=VIZ.find(v=>v[0]===T.ent);oc.set(chave(proib[1],proib[2]),-1);
    for(let k=0;S.length<T.n&&k<200;k++){const a=S[(r()*S.length)|0],v=r()<.42?puxa:VIZ[(r()*4)|0],x=a.x+v[1],y=a.y+v[2],c=chave(x,y);if(oc.has(c))continue;oc.set(c,S.length);S.push({x,y});}
    // 2. árvore mínima com pesos sorteados garante que tudo se liga; alguns atalhos voltam
    const A=[];S.forEach((s,i)=>{for(const [d,dx,dy] of [VIZ[1],VIZ[3]]){const j=oc.get(chave(s.x+dx,s.y+dy));if(j>=0)A.push({i,j,d,p:r()});}});A.sort((a,b)=>a.p-b.p);const pai=S.map((_,i)=>i),raizDe=i=>pai[i]===i?i:(pai[i]=raizDe(pai[i]));S.forEach(s=>{s.portas={};});const liga=e=>{S[e.i].portas[e.d]=e.j;S[e.j].portas[OP[e.d]]=e.i;};for(const e of A){const a=raizDe(e.i),b=raizDe(e.j);if(a!==b){pai[a]=b;liga(e);}else if(r()<.24)liga(e);}
    // 3. papel de cada sala pela distância da entrada
    const dist=S.map(()=>-1),vem=S.map(()=>-1),f=[0];dist[0]=0;for(let q=0;q<f.length;q++)for(const d in S[f[q]].portas){const j=S[f[q]].portas[d];if(dist[j]<0){dist[j]=dist[f[q]]+1;vem[j]=f[q];f.push(j);}}
    let sai=-1;S.forEach((s,i)=>{if(i&&!s.portas[T.sai]&&!oc.has(chave(s.x+puxa[1],s.y+puxa[2]))&&(sai<0||dist[i]>dist[sai]))sai=i;});if(sai<0||dist[sai]<2)continue;
    const cam=new Set();for(let c=sai;c>=0;c=vem[c])cam.add(c);S.forEach((s,i)=>{s.id='t:'+id+':'+i;s.prof=dist[i];s.papel=i===0?'entrada':i===sai?'elite':!cam.has(i)&&Object.keys(s.portas).length===1?'tesouro':'luta';});
    const livres=S.filter(s=>s.papel==='luta');if(livres.length)livres[(r()*livres.length)|0].papel='bilhete';
    S.forEach((s,i)=>{s.lig={};for(const d in s.portas)s.lig[d]='t:'+id+':'+s.portas[d];if(i===0)s.lig[T.ent]=T.de;if(i===sai)s.lig[T.sai]=T.para;s.plano=planta(semente((r()*1e9)|0),T.and,Object.keys(s.lig),s.papel);
      const B=BANDO[T.and],n={entrada:1+(r()*2|0),luta:2+(r()*2|0),elite:4,tesouro:2,bilhete:0}[s.papel];s.inim=[];for(let k=0;k<n;k++)s.inim.push([s.papel==='elite'&&k===0&&T.and!==1?'armadura':B[(r()*B.length)|0],String(3+k%4)]);s.tema=T.and;});
    return{id,salas:S,entrada:0,saida:sai,bilhete:(r()*4)|0,...T};}
  throw new Error('trecho '+id);}
// ---------- planta de uma sala: simétrica, com um motivo no meio e coisas encostadas nas paredes ----------
function planta(r,tema,portas,papel){for(let t=0;t<40;t++){const g=tenta(r,tema,portas,papel,t>30);if(g)return g;}throw new Error('planta');}
function tenta(r,tema,portas,papel,simples){const ri=n=>(r()*n)|0,W=[11,13,13,15][ri(4)],H=papel==='elite'?13+ri(2):papel==='bilhete'||papel==='tesouro'?10+ri(2):11+ri(4),cx=W>>1,cy=1+((H-1)>>1),g=[];for(let y=0;y<H;y++)g.push([...'#'.repeat(W)]);for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++)g[y][x]='.';
  const lado=portas.includes('O')||portas.includes('L'),sim=(x,y,c)=>{g[y][x]=c;g[y][W-1-x]=c;};
  // contorno
  const fo=simples?0:ri(4);if(fo===1)for(const y of [1,H-2])sim(1,y,'#');if(fo===2)for(const y of [1,2,H-3,H-2])for(let x=1;x<=(W>12?2:1);x++)sim(x,y,'#');if(fo===3&&!lado&&H>=12)for(let y=cy-1;y<=cy+1;y++)sim(1,y,'#');
  // motivo central
  const op=simples?['livre']:[['colunas','colunas','bloco','livre','alas'],['lago','lago','margens','colunas','livre'],['fornos','fornos','colunas','bloco','alas'],['estantes','estantes','colunas','tumulos','livre']][tema],mo=papel==='tesouro'||papel==='bilhete'?(tema===1?'margens':'livre'):op[ri(op.length)];
  if(mo==='colunas'){const dx=W>12?3:2;for(const y of H>12?[3,cy,H-4]:[3,H-4])sim(cx-dx,y,'P');}
  if(mo==='bloco')for(let y=cy-1;y<=cy;y++)for(let x=cx-1;x<=cx+1;x++)g[y][x]='#';
  if(mo==='alas')for(let y=3;y<H-3;y++)if(y!==cy&&y!==cy+1&&y!==cy-1)sim(3,y,'#');
  if(mo==='lago'){const a=W>12?3:2;for(let y=cy-1;y<=cy+1;y++)for(let x=cx-a+1;x<=cx+a-1;x++)g[y][x]='~';if(r()<.5)g[cy][cx]='.';}
  if(mo==='margens')for(let y=2;y<H-2;y++)if(Math.abs(y-cy)>1||!lado)sim(1,y,'~');
  if(mo==='fornos')for(const y of [3,4,H-5,H-4])if(Math.abs(y-cy)>0)sim(3,y,'#');
  if(mo==='estantes')for(let y=3;y<H-2;y+=2)if(y!==cy)for(let x=2;x<cx-1;x++)sim(x,y,'k');
  if(mo==='tumulos')for(let y=3;y<H-2;y+=3)sim(3,y,'l');
  // portas de três quadrados e o caminho livre na frente delas
  const limpa=(x,y)=>{if(g[y]&&g[y][x]&&x>0&&y>0&&x<W-1&&y<H-1)g[y][x]='.';};
  for(const d of portas){if(d==='N'||d==='S'){const y=d==='N'?0:H-1,s=d==='N'?1:-1;for(let x=cx-1;x<=cx+1;x++){g[y][x]=d;limpa(x,y+s);limpa(x,y+2*s);}}else{const x=d==='O'?0:W-1,s=d==='O'?1:-1;for(let y=cy-1;y<=cy+1;y++){g[y][x]=d;limpa(x+s,y);limpa(x+2*s,y);}}}
  // alcance: tudo o que é chão precisa ser caminhável a partir de qualquer porta
  const anda=c=>'.'.includes(c)||'NSLO'.includes(c),q=[],v=new Set();for(let x=0;x<W&&!q.length;x++)for(let y=0;y<H;y++)if('NSLO'.includes(g[y][x])){q.push([x,y]);v.add(x+','+y);break;}for(let i=0;i<q.length;i++)for(const [,dx,dy] of VIZ){const x=q[i][0]+dx,y=q[i][1]+dy,k=x+','+y;if(g[y]&&g[y][x]&&anda(g[y][x])&&!v.has(k)){v.add(k);q.push([x,y]);}}
  let chao=0;for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(anda(g[y][x])){if(!v.has(x+','+y)){if('NSLO'.includes(g[y][x]))return null;g[y][x]=tema===1?'~':'#';}else chao++;}if(chao<W*H*.38)return null;
  // enfeites encostados na parede, espelhados de vez em quando
  const perto=(x,y)=>{for(const [d,dx,dy] of VIZ)if(g[y+dy]&&'NSLO'.includes(g[y+dy][x+dx]))return true;return false;},borda=(x,y)=>[[0,-1],[-1,0],[1,0]].some(([a,b])=>g[y+b][x+a]==='#'),porta2=(x,y)=>portas.some(d=>{const X=d==='O'?0:d==='L'?W-1:cx,Y=d==='N'?0:d==='S'?H-1:cy;return Math.abs(x-X)+Math.abs(y-Y)<4;});
  const duro=[['c','b','c','r'],['b','r','c'],['c','b','r'],['k','x','x']][tema],mole=[['s','s','o'],['m','m','o'],['r','o'],['o','s']][tema];let nb=0,yb=-9;
  for(let y=1;y<H-1;y++)for(let x=1;x<=cx;x++){if(g[y][x]!=='.'||g[y][W-1-x]!=='.'||porta2(x,y)||porta2(W-1-x,y))continue;if(borda(x,y)&&nb<2&&y-yb>2&&(x===1||g[y][x-1]==='#')&&y>1&&r()<.22){sim(x,y,'B');nb++;yb=y;continue;}const canto=(g[y][x-1]==='#'||g[y][x+1]==='#')&&(g[y-1][x]==='#'||g[y+1][x]==='#');if(canto&&r()<.7){g[y][x]=duro[ri(duro.length)];if(r()<.6)g[y][W-1-x]=duro[ri(duro.length)];}else if(r()<.05){const X=r()<.5?x:W-1-x;if(g[y][X]==='.')g[y][X]=mole[ri(mole.length)];}}
  // onde aparecem inimigos e o que a sala guarda
  const l=[];for(let y=2;y<H-2;y++)for(let x=2;x<W-2;x++)if(g[y][x]==='.'&&!portas.some(d=>{const X=d==='O'?0:d==='L'?W-1:cx,Y=d==='N'?0:d==='S'?H-1:cy;return Math.abs(x-X)+Math.abs(y-Y)<5;}))l.push([x,y]);if(l.length<6)return null;const usa=n=>{const [x,y]=l.splice((r()*l.length)|0,1)[0];g[y][x]=n;for(let i=l.length;i--;)if(Math.abs(l[i][0]-x)+Math.abs(l[i][1]-y)<2&&l.length>4)l.splice(i,1);};
  if(papel==='tesouro'||papel==='bilhete'){l.sort((a,b)=>Math.abs(a[0]-cx)+Math.abs(a[1]-cy)-Math.abs(b[0]-cx)-Math.abs(b[1]-cy));const [x,y]=l.shift();g[y][x]='7';}for(const n of ['3','4','5','6'])if(l.length)usa(n);else return null;
  // confere de novo com os móveis no lugar: braseiro ou caixote não pode fechar a passagem
  const pisa=c=>!!c&&'.NSLO34567smo'.includes(c),q2=[],v2=new Set();for(let y=0;y<H&&!q2.length;y++)for(let x=0;x<W;x++)if('NSLO'.includes(g[y][x])){q2.push([x,y]);v2.add(x+','+y);break;}for(const [a,b] of q2)for(const [,dx,dy] of VIZ){const x=a+dx,y=b+dy,k=x+','+y;if(g[y]&&pisa(g[y][x])&&!v2.has(k)){v2.add(k);q2.push([x,y]);}}for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(pisa(g[y][x])&&!v2.has(x+','+y))return null;
  return g.map(a=>a.join(''));}
// ---------- montagem: junta as peças esculpidas numa imagem de sala ----------
const cache=[];
function compoe(nome,linhas,tema){const A=raiz.Arte.a;if(A.s[nome]&&A.s[nome].montada===linhas.join())return;const H=linhas.length,W=linhas[0].length,w=W*16,h=H*13+26,n=w*h,a=new Uint8Array(n),nn=new Uint8Array(n),k=new Uint8Array(n),z=new Uint8Array(n),r=semente(w*31+h*7+linhas[3].charCodeAt(4)*13),at=(x,y)=>(linhas[y]&&linhas[y][x])||' ',chao=c=>c!=='#'&&c!==' ';
  const poe=(p,X,Y,sx,sw)=>{const S=A.s[p],f=S.f[0],x0=sx==null?0:sx,x1=sx==null?S.w:sx+sw;for(let j=0;j<f.h;j++)for(let i=0;i<f.w;i++){const u=f.x+i;if(u<x0||u>=x1)continue;const c=j*f.w+i,q=f.a[c];if(!q)continue;const x=X+u-x0,y=Y+f.y+j;if(x<0||y<0||x>=w||y>=h)continue;const o=y*w+x;a[o]=q;nn[o]=f.n[c];k[o]=f.k[c];z[o]=f.z?f.z[c]:0;}};
  const obj=(p,tx,ty,dx=0)=>{const S=A.s[p];poe(p,tx*16+8+dx-(S.w>>1),24+ty*13+6-S.pe);},cor=(R,G,B)=>{const l=A.pal;let b=1,m=1e9;for(let i=0;i<223;i++){const d=3*(l[i*3]-R)**2+5*(l[i*3+1]-G)**2+2*(l[i*3+2]-B)**2;if(d<m){m=d;b=i+1;}}return b;},ag=[cor(44,108,140),cor(34,88,118),cor(74,146,176),cor(28,60,84)];
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const c=at(x,y);if(!chao(c))continue;const f=A.s['piso_'+tema].f[0],X=x*16,Y=24+y*13;for(let j=0;j<13;j++)for(let i=0;i<16;i++){const s=((y*13+j)%f.h)*f.w+(x*16+i)%f.w,o=(Y+j)*w+X+i;a[o]=f.a[s];nn[o]=f.n[s];let K=f.k[s]>>3;
        // sombra que as paredes fazem no chão
        let e=1;if(at(x,y-1)==='#'&&j<7)e*=.52+j*.07;if(at(x-1,y)==='#'&&i<8)e*=.55+i*.055;if(at(x+1,y)==='#'&&i>13)e*=.78;if(at(x-1,y-1)==='#'&&at(x,y-1)!=='#'&&at(x-1,y)!=='#'&&i+j<8)e*=.75;if((i+j)&1&&e<1)e*=.94;K=K*e;
        if(c==='~'){const bo=at(x,y-1)!=='~'&&j<4,on=((X+i)*.21+Math.sin((Y+j)*.45)*2.2+(Y+j)*.13)%5;a[o]=bo?ag[3]:on<.7?ag[2]:on<2.4?ag[1]:ag[0];K=bo?11:20;if(at(x,y-1)!=='~'&&j===0||at(x-1,y)!=='~'&&i===0||at(x+1,y)!=='~'&&i===15||at(x,y+1)!=='~'&&j===12){a[o]=cor(176,164,144);K=22;}}
        k[o]=(K|0)<<3;}}
  const somb=(tx,ty,c)=>{for(let j=-3;j<=5;j++)for(let i=-4;i<=13;i++){const x=tx*16+8+i,y=24+ty*13+7+j,o=y*w+x;if(x<0||x>=w||(i-4)**2/70+(j-1)**2/16>1||z[o]>1)continue;k[o]=((k[o]>>3)*c|0)<<3;}};
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const c=at(x,y);if('PcbBkrxl'.includes(c))somb(x,y,.55);}
  for(let y=0;y<H;y++){for(let x=0;x<W;x++){const c=at(x,y);if(c!=='#')continue;const p=chao(at(x,y+1))?'alta_':chao(at(x,y-1))||y===H-1?'baixa_':'meia_';poe(p+tema,x*16,y*13,x*16,16);}
    for(let x=0;x<W;x++){const c=at(x,y);if(c==='N'){if(at(x-1,y)==='#')obj('umbral_'+tema,x,y,-8);if(at(x+1,y)==='#')obj('umbral_'+tema,x,y,8);}
      if(c==='P')obj('coluna_'+tema,x,y);if(c==='B')obj('braseiro',x,y);if(c==='c')obj('caixote'+(r()*2|0),x,y);if(c==='b')obj('tonel',x,y);if(c==='s')obj('palha',x,y);if(c==='o')obj('ossos',x,y);if(c==='m')obj('limo',x,y);if(c==='r')obj('entulho_'+tema,x,y);if(c==='x')obj('cristal',x,y);if(c==='k')obj('estante'+(r()*3|0),x,y);if(c==='l')obj('tumulo',x,y);}}
  A.s[nome]={w,h,pe:h,montada:linhas.join(),f:[{x:0,y:0,w,h,a,n:nn,k,z}]};A.salas[nome]={t:tema,l:linhas};cache.push(nome);if(cache.length>6){const v=cache.shift();if(v!==nome){delete A.s[v];delete A.salas[v];}}}
const api={TRECHOS,BILHETES,trecho,planta,compoe,semente};if(typeof module!=='undefined')module.exports=api;raiz.Sorteio=api;
})(typeof globalThis!=='undefined'?globalThis:this);
