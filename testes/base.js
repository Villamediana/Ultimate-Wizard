// utilidades dos testes: monta a sala como o jogo monta, sem desenhar nada
global.window=global;const N=require('../jogo/nucleo.js'),M=require('../jogo/montagem.js'),S=require('../jogo/sorteio.js'),PL=require('../jogo/plantas.js');require('../jogo/magias.js');
const E=1.625,DURO=M.SOLIDO+'PcbJeWpEB# gX',VIVO='PcbJeW';
const parede=(l,x,y)=>{const px=(x+.5)*E,py=(y+.5)*E-24,tx=Math.floor(px/16),ty=Math.floor(py/13);if(py<0)return 1;const c=(l[ty]||'')[tx]||' ';if('PcbJepEBxf'.includes(c))return((px/16-tx-.5)/.34)**2+((py/13-ty-.5)/.34)**2<1?1:0;if(c==='C')return((px/16-tx-.5)/.32)**2+((py/13-ty-.5)/(.32*1.06*.42))**2<1?1:0;if(VIVO.includes(c))return 0;return'# '.includes(c)||M.SOLIDO.includes(c)?1:0;};
const monta=l=>{const W=Math.ceil(l[0].length*16/E),H=Math.ceil((l.length*13+26)/E),p=new Uint8Array(W*H),ag=new Uint8Array(W*H);for(let y=0;y<H;y++)for(let x=0;x<W;x++){p[y*W+x]=parede(l,x,y);if((l[Math.floor(((y+.5)*E-24)/13)]||'')[Math.floor((x+.5)*E/16)]==='~')ag[y*W+x]=1;}return new N.Luta({W,H,parede:p,agua:ag,semente:1});};
const pontos=(l,pts={})=>{const o=Object.entries(pts).map(([k,[x,y]])=>[(x+.5)*16/E,(24+(y+.5)*13)/E,k,x,y]);l.forEach((r,y)=>[...r].forEach((c,x)=>{if('NSLO123456789'.includes(c))o.push([(x+.5)*16/E,(24+(y+.5)*13)/E,c,x,y]);}));return o;};
module.exports={N,M,S,PL,E,monta,pontos};
