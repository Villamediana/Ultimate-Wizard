// MONTAGEM — junta as peças esculpidas numa sala inteira. O que se mexe, quebra ou acende fica de fora e é desenhado vivo.
(function(raiz){
'use strict';
const semente=s=>()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^(s>>>15),1|s);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296;};
// SOLIDO = tapa o passo e fica no desenho | VIVO = o jogo põe e tira | PISA = dá para andar em cima
const SOLIDO='ktlxjTuQMGFiHnwyzaZD%B',VIVO='PcbeJWpEvCYI^"',PISA='.,:-=NSLOXR123456789smohrf"^vCYI'; // '-' é trilho de bonde
const TRES={t:1},cache=[];void TRES;
// extra.piso: o chão por baixo das coisas, numa planta à parte (as cidades usam). ':' é calçada de pedra
function compoe(nome,linhas,tema,extra={}){const A=raiz.Arte.a,sel=linhas.join('')+tema;if(A.s[nome]&&A.s[nome].montada===sel){const i=cache.indexOf(nome);if(i>=0)cache.push(cache.splice(i,1)[0]);return;}const H=linhas.length,W=linhas[0].length,w=W*16,h=H*13+26,n=w*h,a=new Uint8Array(n),nn=new Uint8Array(n),k=new Uint8Array(n),z=new Uint8Array(n),r=semente(w*31+h*7+linhas[3].charCodeAt(4)*13),at=(x,y)=>(linhas[y]&&linhas[y][x])||' ',fora=tema>4,muro=c=>c==='#'||c==='g',chao=c=>!muro(c)&&c!==' ',ceu=tema===9;
  const poe=(p,X,Y,sx,sw,esc)=>{const S=A.s[p];if(!S)return;const f=S.f[0],x0=sx==null?0:sx,x1=sx==null?S.w:sx+sw;for(let j=0;j<f.h;j++)for(let i=0;i<f.w;i++){const u=f.x+i;if(u<x0||u>=x1)continue;const c=j*f.w+i,q=f.a[c];if(!q)continue;const x=X+u-x0,y=Y+f.y+j;if(x<0||y<0||x>=w||y>=h)continue;const o=y*w+x;a[o]=q;nn[o]=f.n[c];k[o]=esc?((f.k[c]>>3)*esc|0)<<3|(f.k[c]&7):f.k[c];z[o]=f.z?f.z[c]:0;}};
  const obj=(p,tx,ty,dx=0,dy=0,esc)=>{const S=A.s[p];if(S)poe(p,tx*16+8+dx-(S.w>>1),24+ty*13+6+dy-S.pe,null,null,esc);},cor=(R,G,B)=>{const l=A.pal;let b=1,m=1e9;for(let i=0;i<223;i++){const d=3*(l[i*3]-R)**2+5*(l[i*3+1]-G)**2+2*(l[i*3+2]-B)**2;if(d<m){m=d;b=i+1;}}return b;};
  const LIQ=[[[14,10,22],[10,7,17],[24,18,34],[8,5,14]],[[44,108,140],[34,88,118],[74,146,176],[28,60,84]],[[214,92,30],[168,52,22],[250,170,70],[96,26,20]],[[30,20,54],[22,14,42],[52,36,84],[14,9,28]],[[30,20,54],[22,14,42],[52,36,84],[14,9,28]],[[34,86,110],[26,68,92],[90,160,170],[20,48,66]],[[58,124,168],[44,100,146],[120,184,214],[34,76,108]],[[128,176,214],[104,152,196],[190,224,244],[80,120,164]],[[214,92,30],[168,52,22],[250,170,70],[96,26,20]],[[0,0,0],[0,0,0],[0,0,0],[0,0,0]]][tema],ag=LIQ.map(c=>cor(...c)),margem=cor(...(fora?[150,140,120]:[176,164,144])),quente=tema===2||tema===8;
  const PI=A.s['piso_'+tema].f[0],TR=fora?A.s['trilha_'+tema].f[0]:null,CL=fora&&A.s.calcada?A.s.calcada.f[0]:null,pis=extra.piso?(x,y)=>(extra.piso[y]&&extra.piso[y][x])||' ':at,esp=(v,m)=>{v%=m*2;return v<m?v:m*2-1-v;};
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const c=at(x,y),mt=fora&&c==='#';if(!chao(c)&&!(mt&&!ceu))continue;const X=x*16,Y=24+y*13;for(let j=0;j<13;j++)for(let i=0;i<16;i++){const xx=X+i,yy=y*13+j,o=(Y+j)*w+xx;let f=PI;
        const pc=pis(x,y);if(CL&&pc===':'){const vz=(u,v)=>pis(x+u,y+v)!==':',b=Math.min(vz(-1,0)?i:9,vz(1,0)?15-i:9,vz(0,-1)?j:9,vz(0,1)?12-j:9);if(b>((xx*5+yy*11+(yy>>1)*3)%4)-.5)f=CL;}else if(TR&&(pc===','||'NSLO'.includes(c)&&!ceu)){const vz=(u,v)=>{const q=pis(x+u,y+v);return q!==','&&q!==':'&&!'NSLO='.includes(q);},b=Math.min(vz(-1,0)?i:9,vz(1,0)?15-i:9,vz(0,-1)?j:9,vz(0,1)?12-j:9);if(b>((xx*7+yy*13+(xx>>2)*5)%5)-.5)f=TR;}
        const s=fora?esp(yy,f.h)*f.w+esp(xx,f.w):(yy%f.h)*f.w+xx%f.w;a[o]=f.a[s];nn[o]=f.n[s];let K=f.k[s]>>3;
        let e=1;if(!fora){if(muro(at(x,y-1))&&j<7)e*=.52+j*.07;if(muro(at(x-1,y))&&i<8)e*=.55+i*.055;if(muro(at(x+1,y))&&i>13)e*=.78;if(muro(at(x-1,y-1))&&!muro(at(x,y-1))&&!muro(at(x-1,y))&&i+j<8)e*=.75;}else if(mt)e=.5;else if(!ceu){if(at(x,y-1)==='#'&&j<6)e*=.66+j*.055;if(at(x-1,y)==='#'&&i<7)e*=.70+i*.045;if(at(x+1,y)==='#'&&i>12)e*=.85;}
        if((i+j)&1&&e<1)e*=.94;K=K*e;let g=0;
        if(c==='~'){if(ceu){a[o]=0;continue;}const bo=at(x,y-1)!=='~'&&j<4,on=((X+i)*.21+Math.sin((Y+j)*.45)*2.2+(Y+j)*.13)%5;a[o]=bo?ag[3]:on<.7?ag[2]:on<2.4?ag[1]:ag[0];K=bo?11:quente?26:20;if(quente&&!bo)g=on<.7?6:on<2.4?2:3;const f0=tema===0||tema===3||tema===4;if(!f0&&(at(x,y-1)!=='~'&&at(x,y-1)!=='='&&j===0||at(x-1,y)!=='~'&&at(x-1,y)!=='='&&i===0||at(x+1,y)!=='~'&&at(x+1,y)!=='='&&i===15||at(x,y+1)!=='~'&&at(x,y+1)!=='='&&j===12)){a[o]=margem;K=22;g=0;}if(f0&&at(x,y-1)!=='~'&&j<9){a[o]=PI.a[s];K=Math.max(3,15-j*1.5);}}
        k[o]=(Math.min(31,K)|0)<<3|g;}}
  const somb=(tx,ty,c)=>{for(let j=-3;j<=5;j++)for(let i=-4;i<=13;i++){const x=tx*16+8+i,y=24+ty*13+7+j,o=y*w+x;if(x<0||x>=w||y<0||y>=h||(i-4)**2/70+(j-1)**2/16>1||z[o]>1)continue;k[o]=((k[o]>>3)*c|0)<<3;}};
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const c=at(x,y);if('kxlQFGMwyBiD'.includes(c))somb(x,y,.55);}
  // tapete por baixo de tudo
  if(!fora)for(let y=0;y<H;y++)for(let x=0;x<W;x++){const tp=(X,Y)=>{const c=at(X,Y);return c==='R'||'123456789'.includes(c)&&c!==''&&(at(X-1,Y)==='R'||at(X,Y-1)==='R');};if(tp(x,y)&&A.s.tapete_m){const f=tp(x-1,y)?tp(x+1,y)?'tapete_m':'tapete_d':'tapete_e';poe(f,x*16,24+y*13,0,16);}}
  const casas=extra.casas||[];
  for(let y=0;y<H;y++){
    for(let x=0;x<W;x++){const c=at(x,y);if(!muro(c))continue;
      if(!fora){const p=chao(at(x,y+1))&&at(x,y+1)!=='W'||c==='g'?'alta_':chao(at(x,y-1))||y===H-1?'baixa_':'meia_';poe(p+tema,x*16,y*13,x*16%256,16);if(c==='g')obj('gargula',x,y,0,-7);}
      else if(ceu){if(chao(at(x,y-1))&&at(x,y-1)!=='~')poe('beira_9',x*16,24+y*13-6,x*16%256,16);}
      else{const borda=[[0,1],[0,-1],[1,0],[-1,0]].some(([i,j])=>chao(at(x+i,y+j))),v=r();if(borda&&v<.42)obj('moita_'+tema,x,y,(r()-.5)*6|0,(r()-.5)*4|0,.92);else if(v<.93)obj((r()<.5?'arvorea_':'arvoreb_')+tema,x,y,(r()-.5)*8|0,(r()-.5)*5|0,borda?1:.72);}}
    for(const [t,cx,cy] of casas)if(cy===y)obj(t,cx,cy,0,6);
    for(let x=0;x<W;x++){const c=at(x,y);if('NS'.includes(c)&&!fora){const p=c==='N'?'umbral_':'marco_';if(muro(at(x-1,y)))obj(p+tema,x,y,-8);if(muro(at(x+1,y)))obj(p+tema,x,y,8);}
      if('OL'.includes(c)&&!fora){if(muro(at(x,y-1)))obj('poste_'+tema,x,y,0,-7);}
      if(c==='='){poe('tabua',x*16,24+y*13-2);}if(c==='-')poe('trilhos',x*16,24+y*13-2);
      const s={B:'braseiro',s:'palha',o:'ossos',m:'limo',r:'entulho_'+tema,x:'cristal',k:'estante'+(c==='k'?r()*3|0:0),l:'tumulo',j:'grade',u:'cama',Q:'estatua',M:'espelho',G:'ampulheta',F:'fonte',i:'bigorna',n:'cerca',w:'poco',y:'lanterna',z:'banco',a:'horta',h:'cogumelo',Z:'sinal',D:'lapide'}[c];if(s)obj(s,x,y);
      if(c==='H'&&at(x-1,y)!=='H')obj('forno',x,y,8);if(c==='T'&&at(x-1,y)==='T'&&at(x+1,y)==='T')obj('trono',x,y);
      if(c==='t'&&at(x-1,y)!=='t'){let e=x;while(at(e,y)==='t')e++;const q=Math.min(3,e-x);obj('mesa'+q+(r()<.5?'a':'b'),x,y,(q-1)*8);}}}
  A.s[nome]={w,h,pe:h,montada:sel,f:[{x:0,y:0,w,h,a,n:nn,k,z}]};A.salas[nome]={t:tema,l:linhas};cache.push(nome);if(cache.length>5){const v=cache.shift();if(!cache.includes(v))delete A.s[v];}}
const api={compoe,SOLIDO,VIVO,PISA,semente};if(typeof module!=='undefined')module.exports=api;raiz.Montagem=api;
})(typeof globalThis!=='undefined'?globalThis:this);
