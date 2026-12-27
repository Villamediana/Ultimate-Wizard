// CAMPO — sorteia as arenas do Infinito e do Duelo e diz à luta onde há parede, água e coluna. Sem tela e sem sorteio do navegador:
// a mesma semente dá o mesmo campo em todo aparelho e no servidor.
(function(raiz){
'use strict';
const N=raiz.Nucleo||require('./nucleo.js'),E=1.625,UX=16,UY=13,TOPO=24;
const REDONDO={P:0,C:.32,o:0},CHEIO='#% ';
// aparência por seção: masmorra, cisterna, bosque virado, forja, campos, neve, biblioteca, cinzas, trono, céu
const TEMAS=[0,1,5,2,6,7,3,8,4,9];
const vazio=(w,h)=>[...Array(h)].map(()=>Array(w).fill('#'));
// anda por todo o chão a partir de um ponto e conta quantos quadrados alcança
const alcanca=(m,x0,y0)=>{const v=new Set([y0*99+x0]),l=[[x0,y0]];for(const [x,y] of l)for(const [i,j] of [[1,0],[-1,0],[0,1],[0,-1]]){const c=m[y+j]&&m[y+j][x+i],k=(y+j)*99+x+i;if(c&&c!=='#'&&c!=='P'&&c!=='~'&&!v.has(k)){v.add(k);l.push([x+i,y+j]);}}return v.size;};
// op: w, h em quadrados; gira = metade de baixo é a de cima virada (duelo justo); limpo = o alto do meio fica livre para gigante
function sorteia(semente,op={}){const r=N.sorteio(semente|0),w=op.w||19,h=op.h||15,cx=(w-1)/2,cy=(h-1)/2;let m;
  for(let vez=0;vez<12;vez++){m=vazio(w,h);const a=[0,1,2,3,4,5].map(()=>r()*.16),forma=(r()*3)|0;for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const u=Math.abs(x-cx)/(cx-.4),v=Math.abs(y-cy)/(cy-.4),q=forma===0?Math.max(u,v)*.9+(u+v)*.12:forma===1?Math.sqrt(u*u+v*v)*.88:Math.max((u+v)*.70,Math.max(u,v)*.92);if(q<.93+a[(x+y*2)%6]*(vez<8?.5:0))m[y][x]='.';}
    const livre=(x,y)=>m[y]&&m[y][x]==='.',meio=(x,y)=>Math.abs(x-cx)<=1.5&&Math.abs(y-cy)<=1.5||op.limpo&&y<6&&Math.abs(x-cx)<=5||op.gira&&(y<4||y>h-5)&&Math.abs(x-cx)<=1.5||!op.gira&&y>h-5&&Math.abs(x-cx)<=2;
    const poe=(x,y,c)=>{const L=[[x,y]];L.push(op.gira?[w-1-x,h-1-y]:[w-1-x,y]);if(L.every(([x,y])=>livre(x,y)&&!meio(x,y))){for(const [x,y] of L)m[y][x]=c;return 1;}return 0;};
    // colunas em pares, com vão entre elas
    const nc=1+(r()*3|0);for(let k=0,t=0;k<nc&&t<30;t++){const x=2+(r()*(w-4)|0),y=2+(r()*(h-4)|0);if([[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]].every(([i,j])=>livre(x+i,y+j)))k+=poe(x,y,'P');}
    // um laguinho dos dois lados, às vezes. o vento congela e vira passagem
    if(r()<.5&&!op.seco){const x=2+(r()*(cx-4)|0),y=2+(r()*(h-6)|0),lw=2+(r()*2|0),lh=1+(r()*2|0);let ok=1;for(let j=-1;j<=lh;j++)for(let i=-1;i<=lw;i++)if(!livre(x+i,y+j)||meio(x+i,y+j))ok=0;if(ok)for(let j=0;j<lh;j++)for(let i=0;i<lw;i++)poe(x+i,y+j,'~');}
    if(!op.gira){const n=(r()*4)|0;for(let k=0;k<n;k++)poe(2+(r()*(w-4)|0),2+(r()*(h-4)|0),r()<.5?'c':'J');}
    let chao=0;for(const l of m)for(const c of l)if(c!=='#'&&c!=='P'&&c!=='~')chao++;if(alcanca(m,cx|0,cy|0)===chao&&chao>w*h*.45)break;}
  return m.map(l=>l.join(''));}
const lugar=(x,y)=>[(x+.5)*UX/E,(TOPO+(y+.5)*UY)/E];
// da planta para a luta: a mesma conta que a tela faz
function monta(l){const W=Math.ceil(l[0].length*UX/E),H=Math.ceil((l.length*UY+26)/E),parede=new Uint8Array(W*H);let agua=null;const coisas=[],abrigos=[],at=(x,y)=>(l[y]&&l[y][x])||' ';
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const px=(x+.5)*E,py=(y+.5)*E-TOPO,tx=Math.floor(px/UX),ty=Math.floor(py/UY),c=py<0?' ':at(tx,ty);if(CHEIO.includes(c))parede[y*W+x]=1;else if(c==='~'){agua=agua||new Uint8Array(W*H);agua[y*W+x]=1;}}
  l.forEach((r,ty)=>[...r].forEach((c,tx)=>{const [x,y]=lugar(tx,ty),b={id:c+tx+'_'+ty,c,x,y,tx,ty,f0:(tx*7+ty*13)%16};if(c==='P'){abrigos.push({x,y});coisas.push({...b,tipo:'pilar',solida:1,w:4,h:3,r:8,vale:1});}else if(c==='c'||c==='J')coisas.push({...b,tipo:c==='c'?'caixote':'jarro',quebra:1,solida:1,w:c==='J'?2:4,h:c==='J'?2:3,r:7,vale:c==='c'?.6:.2});}));
  return{W,H,parede,agua,coisas,abrigos};}
void REDONDO;
const api={TEMAS,sorteia,monta,lugar,E};if(typeof module!=='undefined')module.exports=api;raiz.Campo=api;
})(typeof globalThis!=='undefined'?globalThis:this);
