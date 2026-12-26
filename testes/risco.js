// desenha um símbolo do jeito torto que um polegar desenha
const G=require('../jogo/simbolos.js');const TAU=Math.PI*2;
const dado=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
function risca(i,r,q=1){const s=G.S[i];let p=G.divide(s.f[(r()*s.f.length)|0],90).map(a=>a.slice());if(r()<.4)p.reverse();
  if(s.gira){const c=(r()*89)|0;p=[...p.slice(c,89),...p.slice(0,c+1)];const f=Math.round((r()-.45)*16*q);if(f>0)p=[...p,...p.slice(1,1+f)];else if(f<0)p=p.slice(0,f);}
  const am=.045*q,k1=1+r()*2.5,k2=1+r()*2.5,f1=r()*TAU,f2=r()*TAU;p=p.map(([x,y],n)=>[x+Math.sin(n/90*TAU*k1+f1)*am,y+Math.sin(n/90*TAU*k2+f2)*am]);
  const n=1+Math.round(r()*4*q);for(let v=0;v<n;v++)p=p.map((a,j)=>{const b=p[Math.max(0,j-1)],c=p[Math.min(p.length-1,j+1)];return[(a[0]*2+b[0]+c[0])/4,(a[1]*2+b[1]+c[1])/4];});
  const a=(r()-.5)*.62*q,sx=(.68+r()*.75),c=Math.cos(a),z=Math.sin(a),T=18+r()*34;p=p.map(([x,y])=>[x*sx*c-y*z,x*sx*z+y*c]).map(([x,y])=>[x*T+(r()-.5)*.9,y*T+(r()-.5)*.9]);
  const o=[];let j=0;while(j<p.length){o.push([Math.round(p[j|0][0]*3)/3,Math.round(p[j|0][1]*3)/3]);j+=1+r()*6;}o.push(p[p.length-1]);return o;}
module.exports={risca,dado};
if(require.main===module){const r=dado(7),N=+process.argv[2]||500,q=+process.argv[3]||1;let ok=0,er=0,nd=0;const nomes='^ ~ O V M 8 @ W * S Z n'.split(' ');for(let i=0;i<12;i++){const c={};for(let k=0;k<N;k++){const g=G.reconhece(risca(i,r,q));const x=!g||g.nota<G.PASSA?'nada':nomes[g.s];c[x]=(c[x]||0)+1;if(x===nomes[i])ok++;else if(x==='nada')nd++;else er++;}console.log(nomes[i].padEnd(3),Object.entries(c).sort((a,b)=>b[1]-a[1]).map(([a,b])=>a+' '+(b/N*100).toFixed(1)+'%').join('  '));}console.log('certo',(ok/N/12*100).toFixed(1)+'%','trocou',(er/N/12*100).toFixed(1)+'%','não leu',(nd/N/12*100).toFixed(1)+'%');
 let ruim=0;for(let k=0;k<2000;k++){const p=[[0,0]];let a=r()*TAU;for(let j=0;j<30;j++){a+=(r()-.5)*2.4;const u=p[p.length-1];p.push([u[0]+Math.cos(a)*3,u[1]+Math.sin(a)*3]);}const g=G.reconhece(p);if(g&&g.nota>=G.PASSA)ruim++;}console.log('rabisco sem sentido aceito:',(ruim/20).toFixed(1)+'%');}
