// SORTEIO — trechos de masmorra e campos abertos diferentes a cada descida.
// O método dos trechos (árvore mínima + atalhos + papel de cada sala pela distância da entrada) segue a ideia do
// Dungeon Forge, de Majid Manzarpour (licença MIT, github.com/majidmanzarpour/threejs-procedural-dungeon),
// adaptado para salas em grade, com portas nos quatro lados. O código é próprio.
(function(raiz){
'use strict';
const Mt=typeof require!=='undefined'&&typeof module!=='undefined'?require('./montagem.js'):raiz.Montagem,{semente,PISA}=Mt;
const VIZ=[['N',0,-1],['S',0,1],['O',-1,0],['L',1,0]],OP={N:'S',S:'N',L:'O',O:'L'};
// quem entra por onde e para onde o trecho leva. aberto = um mapa só, sem paredes
const TRECHOS={
  f1a:{and:0,n:5,ent:'S',sai:'N',de:'f1_corredor',para:'f1_guarda'},f1b:{and:0,n:7,ent:'O',sai:'L',de:'f1_fogo',para:'f1_deposito'},
  f2a:{and:1,bib:1,n:9,ent:'S',sai:'N',de:'f2_canal',para:'f2_ponte'},f2b:{and:1,n:7,ent:'O',sai:'L',de:'f2_fogo',para:'f2_poco'},
  f3c:{and:2,aberto:1,tema:5,ent:'S',sai:'N',de:'f3_ceu',para:'f3_fornos'},
  f3a:{and:2,bib:1,n:9,ent:'S',sai:'N',de:'f3_fornos',para:'f3_muro'},f3b:{and:2,bib:1,n:8,ent:'O',sai:'L',de:'f3_fogo',para:'f3_arsenal'},
  v4a:{and:3,aberto:1,tema:6,ent:'L',sai:'O',de:'v4_vila',para:'v4_colina'},v4b:{and:3,aberto:1,tema:7,ent:'O',sai:'L',de:'v4_vila',para:'v4_lago'},v4c:{and:3,aberto:1,tema:8,ent:'S',sai:'N',de:'v4_vila',para:'f4_estantes'},
  f4a:{and:4,bib:1,tema:3,n:9,ent:'S',sai:'N',de:'f4_estantes',para:'f4_leitura'},f4b:{and:4,bib:1,tema:3,n:9,ent:'L',sai:'O',de:'f4_fogo',para:'f4_tumbas'},
  f5a:{and:5,aberto:1,tema:9,ent:'S',sai:'N',de:'f5_ilhas',para:'f5_escada'}};
// [tipo, elemento de que é feito (-1 nenhum)]
const BANDO=[
 [['sombra',-1],['sombra',-1],['sombra',-1],['morcego',-1],['morcego',-1],['armadura',-1]],
 [['sombra',1],['brasa',0],['lodo',1],['arqueira',-1],['morcego',-1],['cavaleiro',-1],['lobo',-1]],
 [['armadura',0],['golem',3],['brasa',0],['arqueira',0],['cavaleiro',0],['xama',-1],['assassino',-1],['sombra',3]],
 [['lobo',2],['arqueira',2],['bruto',3],['golem',3],['cavaleiro',-1],['xama',-1],['sombra',1]],
 [['sombra',0],['assassino',2],['arqueira',2],['invocador',-1],['cavaleiro',3],['xama',-1],['lodo',1]],
 [['golem',2],['arqueira',0],['cavaleiro',1],['invocador',-1],['bruto',3],['assassino',2],['xama',-1],['brasa',0]]];
const BANDOT={7:[['lobo',1],['lobo',1],['sombra',1],['arqueira',1],['bruto',1],['xama',1]],8:[['brasa',0],['cavaleiro',0],['golem',0],['arqueira',0],['bruto',3],['assassino',3]],5:[['lobo',-1],['lobo',3],['sombra',3],['arqueira',-1],['bruto',3],['xama',-1]]};
function trecho(id,sem){const T=TRECHOS[id],r=semente(sem),tema=T.tema??T.and,chave=(x,y)=>x+','+y;
  if(T.aberto){for(let t=0;t<30;t++){const c=campo(r,tema,T);if(!c)continue;const s={x:0,y:0,portas:{},id:'t:'+id+':0',prof:0,papel:'campo',lig:{[T.ent]:T.de,[T.sai]:T.para},plano:c.l,inim:c.inim(BANDOT[tema]||BANDO[T.and],r,T.and),tema,casas:[]};return{...T,id,salas:[s],entrada:0,saida:0,tema};}throw new Error('campo '+id);}
  for(let tent=0;tent<80;tent++){
    // 1. espalha salas vizinhas a partir da entrada, puxando para o lado da saída
    const S=[{x:0,y:0}],oc=new Map([[chave(0,0),0]]),puxa=VIZ.find(v=>v[0]===T.sai);const proib=VIZ.find(v=>v[0]===T.ent);oc.set(chave(proib[1],proib[2]),-1);
    for(let k=0;S.length<T.n&&k<200;k++){const a=S[(r()*S.length)|0],v=r()<.42?puxa:VIZ[(r()*4)|0],x=a.x+v[1],y=a.y+v[2],c=chave(x,y);if(oc.has(c))continue;oc.set(c,S.length);S.push({x,y});}
    // 2. árvore mínima com pesos sorteados garante que tudo se liga; alguns atalhos voltam
    const A=[];S.forEach((s,i)=>{for(const [d,dx,dy] of [VIZ[1],VIZ[3]]){const j=oc.get(chave(s.x+dx,s.y+dy));if(j>=0)A.push({i,j,d,p:r()});}});A.sort((a,b)=>a.p-b.p);const pai=S.map((_,i)=>i),raizDe=i=>pai[i]===i?i:(pai[i]=raizDe(pai[i]));S.forEach(s=>{s.portas={};});const liga=e=>{S[e.i].portas[e.d]=e.j;S[e.j].portas[OP[e.d]]=e.i;};for(const e of A){const a=raizDe(e.i),b=raizDe(e.j);if(a!==b){pai[a]=b;liga(e);}else if(r()<.24)liga(e);}
    // 3. papel de cada sala pela distância da entrada
    const dist=S.map(()=>-1),vem=S.map(()=>-1),f=[0];dist[0]=0;for(let q=0;q<f.length;q++)for(const d in S[f[q]].portas){const j=S[f[q]].portas[d];if(dist[j]<0){dist[j]=dist[f[q]]+1;vem[j]=f[q];f.push(j);}}
    let sai=-1;S.forEach((s,i)=>{if(i&&!s.portas[T.sai]&&!oc.has(chave(s.x+puxa[1],s.y+puxa[2]))&&(sai<0||dist[i]>dist[sai]))sai=i;});if(sai<0||dist[sai]<3)continue;
    const cam=new Set();for(let c=sai;c>=0;c=vem[c])cam.add(c);S.forEach((s,i)=>{s.id='t:'+id+':'+i;s.prof=dist[i];s.papel=i===0?'entrada':i===sai?'elite':!cam.has(i)&&Object.keys(s.portas).length===1?'ponta':'luta';});
    const mistura=l=>{for(let i=l.length;i-->1;){const j=(r()*(i+1))|0;[l[i],l[j]]=[l[j],l[i]];}return l;};
    const m1=r()<.42;mistura(S.filter(s=>s.papel==='ponta')).forEach((s,i)=>{s.papel=['tesouro','santuario',!m1&&r()<.6?'enigma':'tesouro','tesouro'][i%4];if(!T.and&&s.papel==='enigma')s.papel='tesouro';});
    // a biblioteca é sempre um beco sem saída fora do caminho, o mais longe que der
    if(T.bib){const c=S.filter((s,i)=>!cam.has(i)&&Object.keys(s.portas).length===1).sort((a,b)=>b.prof-a.prof);if(c.length<2)continue;c[0].papel='biblioteca';}
    const meio=mistura(S.filter(s=>s.papel==='luta')),PAP=['bilhete',r()<.5?'armadilha':'enigma','emboscada','luta','armadilha'];meio.forEach((s,i)=>{if(i<PAP.length&&(i||meio.length>1))s.papel=PAP[i];if(!T.and&&s.papel==='enigma')s.papel='luta';}); // enigma pede dois elementos: com um só, as três pedras seriam iguais
    if(!S.some(s=>s.papel==='bilhete')&&meio[0])meio[0].papel='bilhete';
    const seg=mistura(S.filter(s=>['luta','emboscada','bilhete','elite'].includes(s.papel)))[0];if(seg)seg.segredo=1;
    let falha=0;S.forEach((s,i)=>{s.lig={};for(const d in s.portas)s.lig[d]='t:'+id+':'+s.portas[d];if(i===0)s.lig[T.ent]=T.de;if(i===sai)s.lig[T.sai]=T.para;const p=planta(semente((r()*1e9)|0),tema,Object.keys(s.lig),s.papel,s.segredo);if(!p){falha=1;return;}s.plano=p;
      const B=BANDO[T.and],n={entrada:1+(r()*2|0),luta:3+(r()*2|0),elite:5,tesouro:3,armadilha:2,emboscada:4,enigma:0,bilhete:0,santuario:0,biblioteca:3}[s.papel]+((p.length>14?1:0)-(T.and===2?1:0))*(['luta','elite','emboscada'].includes(s.papel)?1:0);s.inim=[];const pes={},teto=T.and?T.and>3?3:2:s.papel==='elite'?0:1;for(let k=0;k<n;k++){let b=B[(r()*B.length)|0];for(let q=0;q<12&&['armadura','golem','invocador','cavaleiro','bruto','xama','assassino'].includes(b[0])&&(pes.t||0)>=teto;q++)b=B[(r()*B.length)|0];if(['armadura','golem','invocador','cavaleiro','bruto','xama','assassino'].includes(b[0]))pes.t=(pes.t||0)+1;if(b[0]==='golem'&&s.papel==='entrada')continue;s.inim.push([b[0],String(3+k%4),b[1]]);if(b[0]==='morcego')s.inim.push(['morcego',String(3+k%4),b[1]]);}
      if(s.papel==='elite'){const c=[['armadura','sombra'],['golem','armadura'],['cavaleiro','bruto'],['bruto','golem'],['assassino','cavaleiro'],['bruto','cavaleiro']][T.and];s.inim[0]=[c[r()<.6?0:1],'3',(r()*4)|0,1];}s.tema=tema;});
    if(falha)continue;return{id,salas:S,entrada:0,saida:sai,bilhete:(r()*4)|0,...T,tema};}
  throw new Error('trecho '+id);}
// ---------- planta de uma sala ----------
const FORMAS={entrada:['ret','oct','cruz'],luta:['ret','oct','cruz','duplo','anel','caverna','salao','corredor','labirinto'],elite:['salao','anel','oct','cruz'],tesouro:['ret','oct','caverna','ilhas'],bilhete:['ret','oct','pequena'],armadilha:['corredor','ret','duplo'],emboscada:['salao','oct','caverna'],enigma:['ret','oct','ilhas'],santuario:['pequena'],biblioteca:['ret']};
function planta(r,tema,portas,papel,segredo){for(let t=0;t<70;t++){const g=tenta(r,tema,portas,papel,t>55?'ret':null,segredo&&t<45);if(g)return g;}return null;}
function tenta(r,tema,portas,papel,forca,segredo){const ri=n=>(r()*n)|0,de=l=>l[ri(l.length)],lat=portas.includes('O')||portas.includes('L'),ver=portas.includes('N')||portas.includes('S');let fo=forca||de(FORMAS[papel]||['ret']);if(fo==='ilhas'&&tema!==1&&r()<.6)fo='oct';
  let W,H;if(papel==='biblioteca'){W=13;H=10+ri(2);}else if(fo==='pequena'){W=9;H=8+ri(2);}else if(fo==='salao'){W=17+2*ri(3);H=14+ri(4);}else if(fo==='corredor'){if(lat&&(!ver||r()<.5)){W=19+2*ri(2);H=9+ri(2);}else{W=9+2*ri(2);H=16+ri(4);}}else if(fo==='caverna'){W=15+2*ri(3);H=13+ri(4);}else if(fo==='labirinto'){W=15+2*ri(2);H=13+2*ri(2);}else{W=11+2*ri(4);H=10+ri(6);}
  const cx=W>>1,cy=H>>1,g=[];for(let y=0;y<H;y++)g.push([...'#'.repeat(W)]);const den=(x,y)=>x>0&&y>0&&x<W-1&&y<H-1,abre=(x0,y0,x1,y1,c='.')=>{for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)if(den(x,y))g[y][x]=c;},poe=(x,y,c)=>{if(den(x,y)&&g[y][x]==='.')g[y][x]=c;},sim=(x,y,c)=>{poe(x,y,c);if(W-1-x!==x)poe(W-1-x,y,c);};
  // 1. contorno
  if(fo==='cruz'){const a=Math.max(2,(W>>2)),b=Math.max(2,(H>>2));abre(cx-a-1,1,cx+a+1,H-2);abre(1,cy-b,W-2,cy+b);}
  else if(fo==='caverna'){const v=[];for(let y=0;y<H;y++){v.push([]);for(let x=0;x<W;x++)v[y].push(den(x,y)&&r()>.36?1:0);}for(let k=0;k<3;k++){const c=v.map(l=>l.slice());for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){let n=0;for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++)n+=c[y+j][x+i];v[y][x]=n>=5?1:0;}}for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++)if(v[y][x])g[y][x]='.';abre(cx-2,cy-2,cx+2,cy+2);}
  else{abre(1,1,W-2,H-2);if(fo==='oct'){const c=2+ri(2);for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){const d=Math.min(x,W-1-x)+Math.min(y,H-1-y);if(d<=c)g[y][x]='#';}}
    if(fo==='duplo'){if(W>H&&!r()<.3){for(let y=1;y<H-1;y++)if(Math.abs(y-cy)>1){g[y][cx]='#';}}else for(let x=1;x<W-1;x++)if(Math.abs(x-cx)>1)g[cy][x]='#';}
    if(fo==='anel'){const a=Math.max(1,(W>>2)-1),b=Math.max(1,(H>>2)-1),c=tema===1||tema===2||r()<.4?'~':'#';abre(cx-a,cy-b,cx+a,cy+b,c);if(c==='~'&&r()<.6){abre(cx-a,cy,cx+a,cy,'=');}}
    if(fo==='labirinto')for(let y=3;y<H-3;y+=3)for(let x=3;x<W-3;x+=4){if(Math.abs(x-cx)<2&&r()<.5)continue;const c=de(['#','#','P',tema===3?'k':'#']);g[y][x]=c;if(r()<.55&&den(x+1,y)&&x+1<W-2)g[y][x+1]=c;else if(r()<.5&&y+1<H-2)g[y+1][x]=c;}
    if(fo==='ilhas'){abre(2,2,W-3,H-3,'~');abre(cx-1,cy-1,cx+1,cy+1);const l=de([0,1]);if(l||!lat){abre(cx,1,cx,H-2,'=');}else abre(1,cy,W-2,cy,'=');for(let k=0;k<3;k++){const x=2+ri(W-4),y=2+ri(H-4);abre(x,y,x+1,y+1);}abre(cx-1,cy-1,cx+1,cy+1);}
    if(fo==='salao'){const px=W>19?4:3;for(let y=3;y<H-3;y+=4)for(let x=px;x<cx-1;x+=4)sim(x,y,'P');}
    if(fo==='corredor'&&papel!=='armadilha'){if(W>H)for(let x=4;x<W-4;x+=5){poe(x,2+ri(2),'P');poe(x+2,H-3-ri(2),'P');}else for(let y=4;y<H-4;y+=4)sim(2,y,'P');}
    if(fo==='ret'&&papel!=='armadilha'&&papel!=='enigma'){const mo=papel==='biblioteca'?'estantes':de([['colunas','colunas','bloco','livre'],['lago','colunas','margens','livre'],['colunas','lago','bloco','fornos'],['estantes','estantes','colunas','tumulos'],['colunas','livre']][tema]||['colunas']);
      if(mo==='colunas'){const dx=W>12?3:2;for(const y of H>12?[3,cy,H-4]:[3,H-4])sim(cx-dx,y,'P');}if(mo==='bloco')abre(cx-1,cy-1,cx+1,cy,'#');if(mo==='lago'){const a=W>12?2:1;abre(cx-a,cy-1,cx+a,cy+1,'~');}if(mo==='margens')for(let y=2;y<H-2;y++)if(Math.abs(y-cy)>1||!lat)sim(1,y,'~');if(mo==='fornos'){sim(2,1,'H');sim(3,1,'H');}if(mo==='estantes')for(let y=3;y<H-2;y+=3)for(let x=2;x<cx-1;x++)sim(x,y,'k');if(mo==='tumulos')for(let y=3;y<H-2;y+=3)sim(3,y,'l');}}
  // 2. portas de três quadrados, sempre com caminho limpo até o miolo
  const alvo=(x,y)=>'#~kPlH'.includes(g[y]&&g[y][x]);
  for(const d of portas){if(d==='N'||d==='S'){const y=d==='N'?0:H-1,s=d==='N'?1:-1;for(let x=cx-1;x<=cx+1;x++){g[y][x]=d;for(let k=1;k<=2;k++)if(den(x,y+s*k))g[y+s*k][x]='.';}for(let k=3;k<H>>1;k++){const yy=y+s*k;if(den(cx,yy)&&!alvo(cx,yy))break;if(den(cx,yy)&&g[yy][cx]==='~')for(let i=-1;i<=1;i++)g[yy][cx+i]='=';else if(den(cx,yy)&&fo!=='anel')for(let i=-1;i<=1;i++)g[yy][cx+i]='.';}}
    else{const x=d==='O'?0:W-1,s=d==='O'?1:-1;for(let y=cy-1;y<=cy+1;y++){g[y][x]=d;for(let k=1;k<=2;k++)if(den(x+s*k,y))g[y][x+s*k]='.';}for(let k=3;k<W>>1;k++){const xx=x+s*k;if(den(xx,cy)&&!alvo(xx,cy))break;if(den(xx,cy)&&g[cy][xx]==='~')for(let i=-1;i<=1;i++)g[cy+i][xx]='=';else if(den(xx,cy)&&fo!=='anel')for(let i=-1;i<=1;i++)g[cy+i][xx]='.';}}}
  const perto=(x,y,q)=>portas.some(d=>{const X=d==='O'?0:d==='L'?W-1:cx,Y=d==='N'?0:d==='S'?H-1:cy;return Math.abs(x-X)+Math.abs(y-Y)<q;});
  // 3. chão que ninguém alcança vira parede; precisa sobrar espaço
  const alaga=(ok)=>{const v=new Set(),q=[];for(let y=0;y<H&&!q.length;y++)for(let x=0;x<W;x++)if('NSLO'.includes(g[y][x])){q.push([x,y]);v.add(x+','+y);break;}for(const [a,b] of q)for(const [,dx,dy] of VIZ){const x=a+dx,y=b+dy,k=x+','+y;if(g[y]&&g[y][x]&&ok(g[y][x])&&!v.has(k)){v.add(k);q.push([x,y]);}}return v;};
  const pisa=c=>PISA.includes(c);let v=alaga(pisa),chao=0;for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(pisa(g[y][x])){if(!v.has(x+','+y)){if('NSLO'.includes(g[y][x]))return null;g[y][x]='#';}else chao++;}if(chao<(fo==='pequena'?24:38))return null;
  // 4. segredo: um cômodo escondido atrás de parede rachada
  if(segredo){const op=[];for(let y=2;y<H-2;y++)for(const [x,s] of [[1,1],[W-2,-1]]){let k=0;while(k<W>>1&&g[y][x+s*k]==='#')k++;if(k<W>>1&&g[y][x+s*k]==='.'&&!perto(x+s*k,y,4))op.push([x,s,k,y]);}
    // abre um nicho de 2x2 na parede do norte: fica com a frente rachada à vista
    const n=[];for(let x=2;x<W-3;x++){if(!portas.includes('N')||Math.abs(x-cx)>3){let y=0;while(y<cy&&!pisa(g[y][x]))y++;if(y<cy&&g[y][x]==='.'&&g[y-1][x]==='#'&&g[y-1][x-1]==='#'&&g[y-1][x+1]==='#')n.push([x,y]);}}if(!n.length)return null;const [x,y]=de(n);if(y<4){const f=4-y,l=[];for(let k=0;k<f;k++)l.push([...'#'.repeat(W)]);if(portas.includes('N'))for(let k=0;k<f;k++)for(let i=cx-1;i<=cx+1;i++)l[k][i]=k?'.':'N';if(portas.includes('N'))for(let i=cx-1;i<=cx+1;i++)g[0][i]='.';g.unshift(...l);g._f=f;}const Y=y+(g._f||0);g[Y-1][x]='W';for(let j=2;j<=3;j++)for(let i=-1;i<=1;i++)if(x+i>0&&x+i<W-1)g[Y-j][x+i]='.';g[Y-3][x]=r()<.6?'Y':'C';if(g[Y-2][x-1]==='.'&&r()<.5)g[Y-2][x-1]='J';}
  const Hh=g.length,off=g._f||0;if(segredo){let po=0;for(let y=1;y<Hh&&!po;y++)for(let x=0;x<W;x++)if(g[y][x]==='W'){for(const [i,j] of [[2,1],[-2,1],[1,2],[-1,2],[2,2],[-2,2],[0,2]])if(g[y+j]&&g[y+j][x+i]==='.'&&!perto(x+i,y+j-off,3)){g[y+j][x+i]='e';po=1;break;}break;}if(!po)return null;}
  // 5. o que a sala tem de especial
  const livre=(x,y)=>g[y]&&g[y][x]==='.'&&!perto(x,y-off,5);
  if(papel==='armadilha'){const v=W>Hh;if(v){for(let x=5;x<W-5;x+=4)for(let y=1+off;y<Hh-1;y++)if(g[y][x]==='.')g[y][x]='^';}else for(let y=5+off;y<Hh-4;y+=4)for(let x=1;x<W-1;x++)if(g[y][x]==='.')g[y][x]='^';for(let k=0,q=0;k<40&&q<(v?3:2);k++){const x=2+ri(W-4);if(Math.abs(x-cx)>1&&g[off][x]==='#'&&g[off+1]&&g[off+1][x]==='.'){g[off][x]='g';q++;}}}
  if(papel==='enigma'){const l=fo==='ilhas'?[[2,2+off],[W-3,2+off],[cx-2,Hh-3]]:[[cx-3,cy-1+off],[cx+3,cy-1+off],[cx,cy+2+off]];for(const [x,y] of l){if(!g[y]||!'.~'.includes(g[y][x]))return null;g[y][x]='p';}const y=cy-2+off;if(!g[y]||g[y][cx]!=='.')return null;g[y][cx]='C';}
  if(papel==='biblioteca'){const y=cy+off;if(!g[y]||g[y][cx]!=='.')return null;g[y][cx]='7';for(let x=2;x<W-2;x++)if(g[1+off]&&g[1+off][x]==='.'&&g[off][x]==='#'&&!perto(x,1,3))g[1+off][x]='k';}
  if(papel==='santuario'){if(!g[cy+off]||g[cy+off][cx]!=='.')return null;g[cy+off][cx]='F';}
  // 6. móveis e enfeites
  const pa=(x,y)=>[[0,-1],[-1,0],[1,0]].some(([a,b])=>g[y+b]&&g[y+b][x+a]==='#'),duro=[['c','b','c','J','u','j','t'],['b','c','J','x','t'],['c','b','e','i','J','t'],['k','x','t','G','Q','J'],['Q','x','J']][tema]||['J'],mole=[['s','s','o'],['m','m','o','h'],['r','o'],['o','s','h'],['o']][tema]||['s'];let nb=0,yb=-9;
  for(let y=1;y<Hh-1;y++)for(let x=1;x<=cx;x++){const X=W-1-x;if(g[y][x]!=='.'||perto(x,y-off,4))continue;const esp=g[y][X]==='.'&&!perto(X,y-off,4);if(pa(x,y)&&(g[y][x-1]==='#'||g[y-1][x]==='#')&&nb<3&&y-yb>3&&r()<.20){g[y][x]='B';if(esp)g[y][X]='B';nb++;yb=y;continue;}
    const canto=(g[y][x-1]==='#'||g[y][x+1]==='#')&&(g[y-1][x]==='#'||g[y+1]&&g[y+1][x]==='#');if(canto&&r()<.62){let c=de(duro);if((c==='u'||c==='i'||c==='G'||c==='Q')&&r()<.4)c='J';g[y][x]=c;if(esp&&r()<.6)g[y][X]=de(duro.filter(c=>c!=='u'));}else if(r()<.05)g[y][x]=de(mole);else if(pa(x,y)&&r()<.05)g[y][x]=de(['J','c','b']);}
  // encostado na parede do fundo mora o que dá cara ao lugar: estantes na biblioteca, bigornas na forja, grades nas celas
  const fila=[['j',.16],['J',.10],['i',.12],['k',.62],['Q',.08]][tema];if(fila&&papel!=='armadilha')for(let y=1;y<Hh-2;y++)for(let x=1;x<W-1;x++)if(g[y][x]==='.'&&g[y-1][x]==='#'&&g[y+1][x]==='.'&&!perto(x,y-off,4)&&r()<fila[1]&&(tema===3||'#.'.includes(g[y][x-1])))g[y][x]=fila[0];
  if(!nb&&papel!=='armadilha'){for(let y=2;y<Hh-2&&!nb;y++)for(const x of [1,W-2])if(g[y][x]==='.'&&!perto(x,y-off,3)){g[y][x]='B';nb++;}}
  // pólvora perto do miolo, onde vai ter briga
  if(['luta','elite','emboscada'].includes(papel)&&r()<.6)for(let k=0,q=0;k<30&&q<1+ri(2);k++){const x=2+ri(W-4),y=2+off+ri(Hh-off-4);if(livre(x,y)){g[y][x]='e';q++;}}
  // 7. onde aparecem inimigos
  const l=[];for(let y=2+off;y<Hh-2;y++)for(let x=2;x<W-2;x++)if(livre(x,y))l.push([x,y]);if(papel!=='santuario'&&papel!=='enigma'){if(l.length<7)return null;const usa=n=>{const [x,y]=l.splice((r()*l.length)|0,1)[0];g[y][x]=n;for(let i=l.length;i--;)if(Math.abs(l[i][0]-x)+Math.abs(l[i][1]-y)<3&&l.length>5)l.splice(i,1);};
    if(papel==='tesouro'){l.sort((a,b)=>Math.abs(a[0]-cx)+Math.abs(a[1]-cy-off)-Math.abs(b[0]-cx)-Math.abs(b[1]-cy-off));const [x,y]=l.shift();g[y][x]='C';}if(papel==='bilhete'){const [x,y]=l.splice((r()*l.length)|0,1)[0];g[y][x]='7';}for(const n of ['3','4','5','6'])if(l.length)usa(n);else return null;}
  // 8. confere tudo de novo com os móveis no lugar: nada pode ficar isolado, fora o que está atrás da rachadura
  const passa=c=>pisa(c)||c==='W',a=alaga(passa),b=alaga(pisa);for(let y=0;y<Hh;y++)for(let x=0;x<W;x++)if(pisa(g[y][x])){if(!a.has(x+','+y))return null;if(!b.has(x+','+y)&&'NSLO34567'.includes(g[y][x]))return null;}
  for(let y=0;y<Hh;y++)for(let x=0;x<W;x++)if(g[y][x]==='p'&&!VIZ.some(([,i,j])=>b.has((x+i)+','+(y+j))||g[y+j]&&g[y+j][x+i]==='~'))return null;
  return g.map(a=>a.join(''));}
// alcance usa as portas da linha 0; quando o segredo empurra a sala para baixo, a conta continua certa porque só olha letras
// ---------- campo aberto: clareiras ligadas por trilhas no meio do mato, da água ou do céu ----------
function campo(r,tema,T){const ri=n=>(r()*n)|0,W=29+2*ri(4),H=31+ri(6),g=[];for(let y=0;y<H;y++)g.push([...'#'.repeat(W)]);const den=(x,y,m=1)=>x>=m&&y>=m&&x<W-m&&y<H-m,ceu=tema===9;
  const cx=W>>1,cy=H>>1,P={N:[cx,0],S:[cx,H-1],O:[0,cy],L:[W-1,cy]},ini=P[T.ent],fim=P[T.sai],dv={N:[0,1],S:[0,-1],O:[1,0],L:[-1,0]};
  const disco=(X,Y,a,b,c='.')=>{for(let y=Math.floor(Y-b);y<=Y+b;y++)for(let x=Math.floor(X-a);x<=X+a;x++)if(den(x,y,2)&&((x-X)/a)**2+((y-Y)/b)**2<=1+(r()-.5)*.35)g[y][x]=c;};
  // clareiras: entrada, saída e umas tantas no caminho
  const cl=[[ini[0]+dv[T.ent][0]*4,ini[1]+dv[T.ent][1]*4]];const nc=7+ri(3);for(let k=0;k<160&&cl.length<nc;k++){const x=5+ri(W-10),y=5+ri(H-10);if(cl.every(c=>Math.hypot(c[0]-x,c[1]-y)>7.5)&&Math.hypot(fim[0]-x,fim[1]-y)>7)cl.push([x,y]);}if(cl.length<6)return null;cl.push([fim[0]+dv[T.sai][0]*4,fim[1]+dv[T.sai][1]*4]);const u=cl.length-1;
  cl.forEach(([x,y],i)=>disco(x,y,i===0||i===u?3.2:3+r()*2.4,i===0||i===u?2.8:2.6+r()*2));
  // trilhas: árvore mínima entre clareiras, mais dois atalhos
  const tr=(a,b)=>{let [x,y]=a.map(Math.round);const [X,Y]=b.map(Math.round);let k=0;while((x!==X||y!==Y)&&k++<200){if(r()<.5&&x!==X||y===Y)x+=Math.sign(X-x);else y+=Math.sign(Y-y);for(const [i,j] of [[0,0],[1,0],[0,1],[1,1]])if(den(x+i,y+j)&&'#~'.includes(g[y+j][x+i]))g[y+j][x+i]=ceu?'=':'.';if(!ceu&&den(x,y)&&g[y][x]==='.')g[y][x]=',';}};
  const no=[0],re=cl.map((_,i)=>i).slice(1);while(re.length){let b=1e9,p=0,q=0;for(const i of no)for(const j of re){const d=Math.hypot(cl[i][0]-cl[j][0],cl[i][1]-cl[j][1]);if(d<b){b=d;p=i;q=j;}}tr(cl[p],cl[q]);no.push(q);re.splice(re.indexOf(q),1);}for(let k=0;k<2;k++){const a=cl[ri(cl.length)],b=cl[ri(cl.length)];if(a!==b&&Math.hypot(a[0]-b[0],a[1]-b[1])<16)tr(a,b);}
  for(const d of [T.ent,T.sai]){const [x,y]=P[d];for(let i=-1;i<=1;i++){const X=d==='N'||d==='S'?x+i:x,Y=d==='N'||d==='S'?y:y+i;g[Y][X]=d;for(let k=1;k<=4;k++){const a=X+dv[d][0]*k,b=Y+dv[d][1]*k;if(den(a,b))g[b][a]=i?'.':ceu?'.':',';}}}
  // alarga: mato ralo vira chão em alguns pontos
  if(!ceu)for(let k=0;k<2;k++)for(let y=2;y<H-2;y++)for(let x=2;x<W-2;x++)if(g[y][x]==='#'){let n=0;for(const [i,j] of [[1,0],[-1,0],[0,1],[0,-1]])if(g[y+j][x+i]!=='#')n++;if(n>=3||n===2&&r()<.25)g[y][x]='.';}
  const longe=(x,y,q)=>[ini,fim].every(p=>Math.abs(p[0]-x)+Math.abs(p[1]-y)>q),so=(x,y)=>g[y][x]==='.'&&longe(x,y,6);
  // água, pedras de pé, mato alto, flores
  if(!ceu)for(let k=0,q=0;k<40&&q<2+ri(2);k++){const c=cl[1+ri(cl.length-2)],x=c[0]+ri(5)-2,y=c[1]+ri(5)-2;if(so(x,y)){for(let j=-1;j<=1;j++)for(let i=-2;i<=2;i++)if(Math.abs(i)+Math.abs(j)<3&&den(x+i,y+j,2)&&g[y+j][x+i]==='.')g[y+j][x+i]='~';q++;}}
  cl.forEach(([x,y],i)=>{if(!i||i===u)return;const n=1+ri(3);for(let k=0;k<n;k++){const a=x+ri(7)-3,b=y+ri(5)-2;if(den(a,b,2)&&so(a,b))g[b][a]='P';}});
  if(tema===6||tema===5)for(let k=0;k<5;k++){const c=cl[ri(cl.length)],x=c[0]+ri(7)-3,y=c[1]+ri(7)-3;for(let j=-1;j<=1;j++)for(let i=-2;i<=2;i++)if(den(x+i,y+j,2)&&g[y+j][x+i]==='.'&&r()<.8)g[y+j][x+i]='"';}
  for(let y=2;y<H-2;y++)for(let x=2;x<W-2;x++)if(so(x,y)&&r()<.025)g[y][x]=['h','r','J','J','o'][ri(5)]==='J'?'J':tema===5?'h':'r';
  // baú na clareira mais escondida, fonte noutra, caco de memória atrás de pedra rachada
  const lj=cl.map((c,i)=>[i,Math.hypot(c[0]-ini[0],c[1]-ini[1])+Math.hypot(c[0]-fim[0],c[1]-fim[1])]).filter(([i])=>i&&i<u).sort((a,b)=>b[1]-a[1]).map(([i])=>i);const planta1=(i,c)=>{const [x,y]=cl[i];for(let k=0;k<30;k++){const a=x+(k?ri(5)-2:0),b=y+(k?ri(5)-2:0);if(den(a,b,2)&&'.,'.includes(g[b][a])){g[b][a]=c;return[a,b];}}return null;};
  if(!planta1(lj[0],'C')||!planta1(lj[1],'F'))return null;const mem=planta1(lj[2]??lj[1],'Y');if(!mem)return null;if(lj[3]!=null)planta1(lj[3],'e');planta1(lj[lj.length-1],'e');
  // tudo o que é chão tem de ser alcançável
  const pisa=c=>PISA.includes(c),v=new Set(),q=[ini];v.add(ini.join());for(const [a,b] of q)for(const [,dx,dy] of VIZ){const x=a+dx,y=b+dy,k=x+','+y;if(g[y]&&g[y][x]&&pisa(g[y][x])&&!v.has(k)){v.add(k);q.push([x,y]);}}if(!v.has(fim.join())||!v.has(mem.join()))return null;let ch=0;for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(pisa(g[y][x])){if(!v.has(x+','+y)){if('CYF'.includes(g[y][x]))return null;g[y][x]=ceu?'~':'#';}else ch++;}if(ch<190)return null;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++)if('CF'.includes(g[y][x])&&!VIZ.some(([,i,j])=>v.has((x+i)+','+(y+j))))return null;
  const l=g.map(a=>a.join(''));return{l,inim:(B,r,and)=>{const o=[];cl.forEach(([x,y],i)=>{if(!i||i===u)return;const n=2+(r()*2.4|0)+(and>3?1:0);for(let k=0;k<n;k++)for(let t=0;t<12;t++){const a=x+((r()*7)|0)-3,b=y+((r()*5)|0)-2;if(l[b]&&'.,"'.includes(l[b][a])){const e=B[(r()*B.length)|0];o.push([e[0],[a,b],e[1]]);if(e[0]==='morcego')o.push(['morcego',[a,b],e[1]]);break;}}});return o;}};}
const api={TRECHOS,trecho,planta,semente,BANDO};if(typeof module!=='undefined')module.exports=api;raiz.Sorteio=api;
})(typeof globalThis!=='undefined'?globalThis:this);
