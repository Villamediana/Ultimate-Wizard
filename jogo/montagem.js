// MONTAGEM — junta as peças esculpidas numa sala inteira. O que se mexe, quebra ou acende fica de fora e é desenhado vivo.
(function(raiz){
'use strict';
const semente=s=>()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^(s>>>15),1|s);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296;};
// SOLIDO = tapa o passo e fica no desenho | VIVO = o jogo põe e tira | PISA = dá para andar em cima
const SOLIDO='ktlxjTuQMGFiHnwyzaZD%B',VIVO='PcbeJWpEvCYI^"',PISA='.,:=NSLOXR123456789smohrf"^vCYI';
const TRES={t:1},cache=[];void TRES;
// as cidades passam mais: extra.piso é o chão por baixo das coisas, numa planta à parte; extra.chaos diz que desenho cada letra dele usa;
// extra.mar a água (com margem redonda e fundo que escurece); extra.mata o que cresce na beira; extra.tapetes o que é pintado no chão; extra.casas as construções
function compoe(nome,linhas,tema,extra={}){const A=raiz.Arte.a,sel=linhas.join('')+tema;if(A.s[nome]&&A.s[nome].montada===sel){const i=cache.indexOf(nome);if(i>=0)cache.push(cache.splice(i,1)[0]);return;}const H=linhas.length,W=linhas[0].length,w=W*16,h=H*13+26,n=w*h,a=new Uint16Array(n),nn=new Uint8Array(n),k=new Uint8Array(n),z=new Uint8Array(n),r=semente(w*31+h*7+linhas[3].charCodeAt(4)*13),at=(x,y)=>(linhas[y]&&linhas[y][x])||' ',fora=tema>4,muro=c=>c==='#'||c==='g',chao=c=>!muro(c)&&c!==' ',ceu=tema===9;
  const poe=(p,X,Y,sx,sw,esc)=>{const S=A.s[p];if(!S)return;const f=S.f[0],B=S.b||0,x0=sx==null?0:sx,x1=sx==null?S.w:sx+sw,fw=f.w,fa=f.a,fn=f.n,fk=f.k,fz=f.z,dx=X-x0+f.x,i0=Math.max(0,x0-f.x,-dx),i1=Math.min(fw,x1-f.x,w-dx);for(let j=Math.max(0,-Y-f.y);j<f.h;j++){const y=Y+f.y+j;if(y>=h)break;let c=j*fw+i0,o=y*w+dx+i0;for(let i=i0;i<i1;i++,c++,o++){const q=fa[c];if(!q)continue;a[o]=q+B;nn[o]=fn[c];k[o]=esc?((fk[c]>>3)*esc|0)<<3|(fk[c]&7):fk[c];z[o]=fz?fz[c]:0;}}};
  const obj=(p,tx,ty,dx=0,dy=0,esc)=>{const S=A.s[p];if(S)poe(p,tx*16+8+dx-(S.w>>1),24+ty*13+6+dy-S.pe,null,null,esc);},cor=(R,G,B)=>{const l=A.pal;let b=1,m=1e9;for(let i=0;i<223;i++){const d=3*(l[i*3]-R)**2+5*(l[i*3+1]-G)**2+2*(l[i*3+2]-B)**2;if(d<m){m=d;b=i+1;}}return b;};
  const LIQ=[[[14,10,22],[10,7,17],[24,18,34],[8,5,14]],[[44,108,140],[34,88,118],[74,146,176],[28,60,84]],[[214,92,30],[168,52,22],[250,170,70],[96,26,20]],[[30,20,54],[22,14,42],[52,36,84],[14,9,28]],[[30,20,54],[22,14,42],[52,36,84],[14,9,28]],[[34,86,110],[26,68,92],[90,160,170],[20,48,66]],[[58,124,168],[44,100,146],[120,184,214],[34,76,108]],[[128,176,214],[104,152,196],[190,224,244],[80,120,164]],[[214,92,30],[168,52,22],[250,170,70],[96,26,20]],[[0,0,0],[0,0,0],[0,0,0],[0,0,0]]][tema]||[[40,150,180],[30,120,160],[140,220,220],[24,90,120]],ag=LIQ.map(c=>cor(...c)),margem=cor(...(fora?[150,140,120]:[176,164,144])),quente=tema===2||tema===8;
  const FR=n=>{const S=n&&A.s[n];return S?{...S.f[0],b:S.b||0}:null;},PI=FR('piso_'+tema),TR=fora?FR('trilha_'+tema):null,PZ={};for(const c in extra.chaos||{})PZ[c]=FR(extra.chaos[c]);const MA=extra.mar?FR(extra.mar):null,/* água com água em toda a volta: o chão embaixo nunca aparece */tudoAgua=(x,y)=>{for(let v=-1;v<2;v++)for(let u=-1;u<2;u++){const c=at(x+u,y+v);if(c!=='~'&&c!=='='&&c!==' ')return false;}return true;},pis=extra.piso?(x,y)=>(extra.piso[y]&&extra.piso[y][x])||' ':at,esp=(v,m)=>{v%=m*2;return v<m?v:m*2-1-v;};
  // o que depende só do quadrado é visto uma vez por quadrado, e não uma vez por ponto
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const c=at(x,y),mt=fora&&c==='#';if(!chao(c)&&!(mt&&!ceu))continue;if((c==='~'||c==='=')&&MA&&tudoAgua(x,y))continue;const X=x*16,Y=24+y*13,cN=at(x,y-1),cS=at(x,y+1),cO=at(x-1,y),cL=at(x+1,y),mN=muro(cN),mO=muro(cO),mL=muro(cL),mD=!mN&&!mO&&muro(at(x-1,y-1)),pc=pis(x,y),pz=PZ[pc],reto=pz&&'dg;'.includes(pc),bor=pz&&pc!=='g'&&'d;'.includes(pc),tr=!pz&&TR&&(pc===','||'NSLO'.includes(c)&&!ceu);
      let vO=0,vL=0,vN=0,vS=0;if(bor){vO=pis(x-1,y)!==pc;vL=pis(x+1,y)!==pc;vN=pis(x,y-1)!==pc;vS=pis(x,y+1)!==pc;}else if(pz&&!reto){vO=!PZ[pis(x-1,y)];vL=!PZ[pis(x+1,y)];vN=!PZ[pis(x,y-1)];vS=!PZ[pis(x,y+1)];}else if(tr){const vz=(u,v)=>{const q=pis(x+u,y+v);return q!==','&&!PZ[q]&&!'NSLO='.includes(q);};vO=vz(-1,0);vL=vz(1,0);vN=vz(0,-1);vS=vz(0,1);}
      const aN=cN!=='~',aB=(q)=>q!=='~'&&q!=='=',eN=aB(cN),eS=aB(cS),eO=aB(cO),eL=aB(cL);
      for(let j=0;j<13;j++)for(let i=0;i<16;i++){const xx=X+i,yy=y*13+j,o=(Y+j)*w+xx;let f=PI;if(reto)f=pz;else if(pz||tr){const b=Math.min(vO?i:9,vL?15-i:9,vN?j:9,vS?12-j:9);if(b>(pz?(xx*5+yy*11+(yy>>1)*3)%4:(xx*7+yy*13+(xx>>2)*5)%5)-.5)f=pz||TR;}
        const s=fora&&!f.b?esp(yy,f.h)*f.w+esp(xx,f.w):(yy%f.h)*f.w+xx%f.w;a[o]=f.a[s]+f.b;nn[o]=f.n[s];let K=f.k[s]>>3;
        let e=1;if(!fora){if(mN&&j<7)e*=.52+j*.07;if(mO&&i<8)e*=.55+i*.055;if(mL&&i>13)e*=.78;if(mD&&i+j<8)e*=.75;}else if(mt)e=.5;else if(!ceu){if(cN==='#'&&j<6)e*=.66+j*.055;if(cO==='#'&&i<7)e*=.70+i*.045;if(cL==='#'&&i>12)e*=.85;}
        if((i+j)&1&&e<1)e*=.94;if(bor&&(vO&&i<1||vL&&i>14||vN&&j<1||vS&&j>11))K*=.55;K=K*e;let g=pz===f?f.k[s]&7:0;
        if(MA&&(c==='~'||c==='='))continue;if(c==='~'){if(ceu){a[o]=0;continue;}const bo=aN&&j<4,on=((X+i)*.21+Math.sin((Y+j)*.45)*2.2+(Y+j)*.13)%5;a[o]=bo?ag[3]:on<.7?ag[2]:on<2.4?ag[1]:ag[0];K=bo?11:quente?26:20;if(quente&&!bo)g=on<.7?6:on<2.4?2:3;const f0=tema===0||tema===3||tema===4;if(!f0&&(eN&&j===0||eO&&i===0||eL&&i===15||eS&&j===12)){a[o]=margem;K=22;g=0;}if(f0&&aN&&j<9){a[o]=PI.a[s]+PI.b;K=Math.max(3,15-j*1.5);}}
        k[o]=(Math.min(31,K)|0)<<3|g;}}
  // a água das cidades: a margem não segue os quadrados, é uma linha só, com barranco em cima, espuma nos lados e fundo que escurece para longe
  if(MA){const mo=(x,y)=>{const c=at(x,y);return c==='~'||c==='='||extra.gelo&&pis(x,y)==='g'?1:0;},M=new Uint8Array((W+2)*(H+2)),D=new Uint8Array((W+2)*(H+2)).fill(9),L_=W+2;for(let y=-1;y<=H;y++)for(let x=-1;x<=W;x++){const o=(y+1)*L_+x+1,X=Math.max(0,Math.min(W-1,x)),Y=Math.max(0,Math.min(H-1,y));M[o]=mo(X,Y);if(!M[o])D[o]=0;}
    for(let q=0;q<8;q++)for(let y=1;y<=H;y++)for(let x=1;x<=W;x++){const o=y*L_+x;D[o]=Math.min(D[o],1+Math.min(D[o-1],D[o+1],D[o-L_],D[o+L_]));}
    const PP=A.pals&&A.pals[A.s[extra.mar].p-1],cp=c=>{let b=1,m=1e9;for(let i=0;i<255;i++){const d=3*(PP[i*3]-c[0])**2+5*(PP[i*3+1]-c[1])**2+2*(PP[i*3+2]-c[2])**2;if(d<m){m=d;b=i+1;}}return b+MA.b;},BA=extra.barranco.map(cp),ES=cp(extra.espuma||[250,252,255]),DK=[cp([70,44,34]),cp([44,28,28])],reto=extra.reto|0,alB=extra.altB||6;
    const bi=(xx,yy)=>{const u=xx/16+.5,v=yy/13+.5,X=u|0,Y=v|0,a=u-X,b=v-Y,o=Y*L_+X;return(M[o]*(1-a)+M[o+1]*a)*(1-b)+(M[o+L_]*(1-a)+M[o+L_+1]*a)*b;},de=(x,y)=>pis(x,y)==='d',ag=(xx,yy)=>{const x=xx>>4,y=yy/13|0;if(reto||de(x,y)||de(x-1,y)||de(x+1,y)||de(x,y-1)||de(x,y+1))return M[(y+1)*L_+x+1];return bi(xx,yy)>.5+.10*Math.sin(xx*.31+Math.sin(yy*.27)*2);};
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){let so=1,al=0;for(let v=-1;v<2;v++)for(let u=-1;u<2;u++){const m=M[(y+1+v)*L_+x+1+u];if(m)al=1;else so=0;}if(!al)continue;const gl=extra.gelo&&!'~='.includes(at(x,y));for(let j=0;j<13;j++)for(let i=0;i<16;i++){const xx=x*16+i,yy=y*13+j;if(yy<0||!so&&!ag(xx,yy))continue;const o=(24+yy)*w+xx,s=(yy%MA.h)*MA.w+xx%MA.w;let c=MA.a[s]+MA.b,K=MA.k[s]>>3,g=MA.k[s]&7,nr=MA.n[s];
          {const u=xx/16+.5,v=yy/13+.5,X=u|0,Y=v|0,p=u-X,q=v-Y,b=Y*L_+X,d=(D[b]*(1-p)+D[b+1]*p)*(1-q)+(D[b+L_]*(1-p)+D[b+L_+1]*p)*q;K*=1-Math.min(.42,Math.max(0,d-1)*(extra.fundo??.07));}
          if(!so){let d=0;for(let q=1;q<=alB+4;q++)if(yy-q<0||!ag(xx,yy-q)){d=q;break;}const pd=d&&de(x,(yy-d)/13|0),h=pd?5:alB;if(d&&d<=h){if(pd){c=DK[(xx%16<3||d<2)?0:1];K=d<2?24:xx%16<3?20:9;}else{c=BA[d<=1?0:(xx*7+(yy>>1)*13)%5<3?1:2];K=d<=1?28:24-d*1.6;}g=0;nr=136;}else if(d&&d<=h+3){K*=.62;if(d===h+1&&!extra.quente&&(xx*3+yy)%7<4){c=ES;K=26;}}
            else if(!ag(xx-1,yy)||!ag(xx+1,yy)||!ag(xx,yy+1)){c=extra.quente?BA[2]:ES;K=extra.quente?14:28;g=0;}else if(!extra.quente&&(xx*5+yy*3)%11<4&&(!ag(xx-3,yy)||!ag(xx+3,yy)||!ag(xx,yy+3))){c=ES;K=25;}}
          a[o]=c;nn[o]=nr;k[o]=(Math.min(31,K)|0)<<3|g;}void gl;}}
  for(const [n,x,y] of extra.tapetes||[]){const S=A.s[n];if(S)poe(n,Math.round(x*16+8)-(S.w>>1),Math.round(24+y*13+6)-S.pe);}
  const somb=(tx,ty,c)=>{for(let j=-3;j<=5;j++)for(let i=-4;i<=13;i++){const x=tx*16+8+i,y=24+ty*13+7+j,o=y*w+x;if(x<0||x>=w||y<0||y>=h||(i-4)**2/70+(j-1)**2/16>1||z[o]>1)continue;k[o]=((k[o]>>3)*c|0)<<3;}};
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const c=at(x,y);if('kxlQFGMwyBiD'.includes(c))somb(x,y,.55);}
  // tapete por baixo de tudo
  if(!fora)for(let y=0;y<H;y++)for(let x=0;x<W;x++){const tp=(X,Y)=>{const c=at(X,Y);return c==='R'||'123456789'.includes(c)&&c!==''&&(at(X-1,Y)==='R'||at(X,Y-1)==='R');};if(tp(x,y)&&A.s.tapete_m){const f=tp(x-1,y)?tp(x+1,y)?'tapete_m':'tapete_d':'tapete_e';poe(f,x*16,24+y*13,0,16);}}
  const casas=extra.casas||[];
  for(let y=0;y<H;y++){
    for(let x=0;x<W;x++){const c=at(x,y);if(!muro(c))continue;
      if(!fora){const p=chao(at(x,y+1))&&at(x,y+1)!=='W'||c==='g'?'alta_':chao(at(x,y-1))||y===H-1?'baixa_':'meia_';poe(p+tema,x*16,y*13,x*16%256,16);if(c==='g')obj('gargula',x,y,0,-7);}
      else if(ceu){if(chao(at(x,y-1))&&at(x,y-1)!=='~')poe('beira_9',x*16,24+y*13-6,x*16%256,16);}
      else{const borda=[[0,1],[0,-1],[1,0],[-1,0]].some(([i,j])=>chao(at(x+i,y+j))),v=r();if(extra.mata){const Q=extra.mata,p=borda?Q.beira:Q.dentro;if(v<(borda?Q.nb??.75:Q.nd??.9)){const n=p[(r()*p.length)|0];obj(n,x,y,(r()-.5)*7|0,(r()-.5)*5|0,borda?1:.80);}}else if(borda&&v<.42)obj('moita_'+tema,x,y,(r()-.5)*6|0,(r()-.5)*4|0,.92);else if(v<.93)obj((r()<.5?'arvorea_':'arvoreb_')+tema,x,y,(r()-.5)*8|0,(r()-.5)*5|0,borda?1:.72);}}
    for(const [t,cx,cy] of casas)if(Math.floor(cy)===y){const S=A.s[t];obj(t,cx,cy,0,S&&S.p?0:6);}
    for(let x=0;x<W;x++){const c=at(x,y);if('NS'.includes(c)&&!fora){const p=c==='N'?'umbral_':'marco_';if(muro(at(x-1,y)))obj(p+tema,x,y,-8);if(muro(at(x+1,y)))obj(p+tema,x,y,8);}
      if('OL'.includes(c)&&!fora){if(muro(at(x,y-1)))obj('poste_'+tema,x,y,0,-7);}
      if(c==='='&&!MA){poe('tabua',x*16,24+y*13-2);}
      const s={B:'braseiro',s:'palha',o:'ossos',m:'limo',r:'entulho_'+tema,x:'cristal',k:'estante'+(c==='k'?r()*3|0:0),l:'tumulo',j:'grade',u:'cama',Q:'estatua',M:'espelho',G:'ampulheta',F:'fonte',i:'bigorna',n:'cerca',w:'poco',y:'lanterna',z:'banco',a:'horta',h:'cogumelo',Z:'sinal',D:'lapide'}[c];if(s)obj(s,x,y);
      if(c==='H'&&at(x-1,y)!=='H')obj('forno',x,y,8);if(c==='T'&&at(x-1,y)==='T'&&at(x+1,y)==='T')obj('trono',x,y);
      if(c==='t'&&at(x-1,y)!=='t'){let e=x;while(at(e,y)==='t')e++;const q=Math.min(3,e-x);obj('mesa'+q+(r()<.5?'a':'b'),x,y,(q-1)*8);}}}
  A.s[nome]={w,h,pe:h,montada:sel,f:[{x:0,y:0,w,h,a,n:nn,k,z}]};A.salas[nome]={t:tema,l:linhas};cache.push(nome);if(cache.length>5){const v=cache.shift();if(!cache.includes(v))delete A.s[v];}}
const api={compoe,SOLIDO,VIVO,PISA,semente};if(typeof module!=='undefined')module.exports=api;raiz.Montagem=api;
})(typeof globalThis!=='undefined'?globalThis:this);
