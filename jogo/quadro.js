// QUADRO — a pedra onde se desenha mostra o que a pessoa quer lembrar. Começa com os feitiços originais; dali é pegar e arrastar: mudar de lugar, trocar, tirar, pôr uma mistura. É o mesmo na história e no Cooperativo.
(function(){
'use strict';
const N=window.Nucleo,{T,COR8}=window.Tema,A=window.App.prototype,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x;
// a pedra é uma grade de seis por cinco. um símbolo ocupa uma casa, uma mistura ocupa duas. o canto de baixo é do botão de esquiva
const NC=6,NL=5,LX=10.4,LY=11,presa=c=>(c/NC|0)>2&&c%NC>3,cor=i=>COR8[i>15?4:i&3],chave=r=>r.slice().sort((a,b)=>a-b).join('+');
const bate=(a,n,b,m)=>(a/NC|0)===(b/NC|0)&&a<b+m&&b<a+n,cabe=(c,n)=>{if(c<0||c>=NC*NL||c%NC+n>NC)return false;for(let i=0;i<n;i++)if(presa(c+i))return false;return true;},livre=(d,c,n)=>cabe(c,n)&&!Object.keys(d).some(q=>bate(+q,d[q].length,c,n));
const vaga=(d,n)=>{for(const f of n>1?[c=>c%NC>3,()=>1]:[()=>1])for(let c=0;c<NC*NL;c++)if(f(c)&&livre(d,c,n))return c;return-1;};
Object.assign(A,{
  tem_(i){const s=this.s;return!!s.sim[i]&&(i>15||s.els.includes(i&3));},
  // o que está gravado. sem ninguém ter mexido: cada original no seu lugar, um elemento por coluna
  pedraQ(){const s=this.s;if(s.qd)return s.qd;if(s.qua){/* quadro antigo do Cooperativo: só vale guardar se a pessoa pôs mistura */const l=s.qua.filter(r=>r&&r.length&&r.length<3);s.qua=null;if(l.some(r=>r.length>1)){const d={};for(const r of l){const c=vaga(d,r.length);if(c>=0)d[c]=r;}return s.qd=d;}}
    const d={};for(let i=0;i<18;i++)if(this.tem_(i))d[i<16?(i>>2)*NC+(i&3):4*NC+i-16]=[i];return d;},
  novoNaPedra_(i){const s=this.s;if(!s.qd||Object.values(s.qd).some(r=>r.length===1&&r[0]===i))return;const c=vaga(s.qd,1);if(c>=0)s.qd[c]=[i];},
  original_(){this.s.qd=null;this.som?.toca('ponto');this.vibra(12);this.salva();},
  ondeQ_(c,n,e){const col=c%NC,p=this.s.cfg.canhoto?NC-col-n:col;return[Math.round((1+p*LX)*e),Math.round((2+(c/NC|0)*LY)*e)];},
  riscos_(r,x,y,t,passo,c){const Z=this.Z();r.forEach((i,q)=>Z.marca(i,Math.round(x+q*passo),y,t,c?c(cor(i)):cor(i),{sulco:c?[14,9,20]:null}));},
  // desenha a pedra: k é a força da gravura, e é o tamanho
  pedra_(x,y,k,e=1,vivo=-1,m=null,fora=null){const d=this.pedraQ(),na=m&&m.mao?[m.mao.s,m.mao.s2].filter(v=>v!=null):[];for(const q in d){if(+q===fora)continue;const r=d[q],n=r.length,[dx,dy]=this.ondeQ_(+q,n,e),on=na.length?na.length===n&&na.every(v=>r.includes(v)):n===1&&r[0]===vivo;const w=Math.round((n*LX-.8)*e),h=Math.round(9.8*e),X=x+dx-1,Y=y+dy-1;/* a mistura fica num encaixe só dela */if(n>1){this.U.ret(X+1,Y,w-2,h,[22,16,29]);this.U.ret(X,Y+1,w,h-2,[22,16,29]);this.U.ret(X+1,Y+h-1,w-2,1,e>1?[74,58,90]:[52,41,64]);}if(on)this.U.ret(X,Y,w,h,[70,52,40]);this.riscos_(r,x+dx,y+dy,Math.round(8*e),LX*e,on?null:c=>c.map((v,z)=>v*k+[34,26,44][z]*(1-k)));}},
  // o ícone: uma lousa de pedra com um risco aceso
  lousa_(x,y,c){const U=this.U,G=['..2222222..','.211111112.','21100000112','21000000012','21000000012','21000000012','21000000012','21000000012','21100000112','.211111112.','..2222222..'],K=[[30,22,38],[150,134,166],[92,78,108]];for(let j=0;j<11;j++)for(let i=0;i<11;i++){const g=G[j][i];if(g!=='.')U.ret(x+i,y+j,1,1,g==='1'&&(j>6||i>8)?[112,96,130]:K[+g]);}for(const [i,j] of [[5,3],[4,4],[6,4],[4,5],[6,5],[3,6],[7,6],[3,7],[7,7]])U.ret(x+i,y+j,1,1,c);},
  // uma runa solta: pedrinha de quinas cortadas, clara em cima e escura embaixo
  runa_(x,y,w,h,o={}){const U=this.U,c=o.c||[70,56,84],b=c.map(v=>v*1.55+14),s_=c.map(v=>v*.55);U.ret(x+1,y+1,w-2,h,[8,5,12],.75);U.ret(x+2,y,w-4,h,c);U.ret(x+1,y+1,w-2,h-2,c);U.ret(x,y+2,w,h-4,c);U.ret(x+2,y,w-4,1,b);U.ret(x+1,y+1,1,1,b);U.ret(x,y+2,1,h-5,b);U.ret(x+w-2,y+1,1,1,b);U.ret(x+2,y+h-1,w-4,1,s_);U.ret(x+1,y+h-2,1,1,s_);U.ret(x+w-2,y+h-2,1,1,s_);U.ret(x+w-1,y+3,1,h-5,s_);if(o.ouro){U.ret(x+2,y-1,w-4,1,T.ouro);U.ret(x+2,y+h,w-4,1,T.ouro);U.ret(x-1,y+2,1,h-4,T.ouro);U.ret(x+w,y+2,1,h-4,T.ouro);}},
  // ---------- tela ----------
  ini_quadro(){this.mq=null;this.rolQ=0;this.vQ=0;this.sq=Object.values(this.pedraQ())[0]||null;},
  medQ_(){const {W,H}=this,y0=this.topo+4,e=H-y0>=222?1.6:1.15,w=Math.round(64*e),h=Math.round(57*e),x=Math.round((W-w)/2),y=y0+21,yi=y+h+6,yb=yi+45;return{y0,e,x,y,w,h,yi,yb,nl:Math.max(1,Math.floor((H-yb-2)/19))};},
  // embaixo fica só o que a pessoa já tem e não está na pedra: os originais tirados e as misturas que ela já descobriu
  bandeja_(){const s=this.s,d=this.pedraQ(),na=new Set(Object.values(d).map(chave)),l=[];for(let i=0;i<18;i++)if(this.tem_(i)&&!na.has(''+i))l.push([i]);for(const k of Object.keys(s.fus||{})){const F=N.FUSOES[k];if(F&&this.tem_(F.a)&&this.tem_(F.b)&&!na.has(chave([F.a,F.b])))l.push([F.a,F.b]);}
    // enche a primeira fila, depois a segunda. só rola de lado quando não cabe em todas
    const M=this.medQ_(),lar=r=>r.length>1?31:19,soma=l.reduce((a,r)=>a+lar(r),0),lim=Math.max(this.W-4,Math.ceil(soma/M.nl)+34),o=[];let x=5,q=0,mx=0;for(const r of l){const w=lar(r);if(x+w>lim&&q<M.nl-1){q++;x=5;}o.push({r,x,y:M.yb+q*19,w});x+=w;mx=Math.max(mx,x);}this.rolQM=Math.max(0,mx-this.W+4);return o;},
  acheQ_(x,y){const M=this.medQ_(),d=this.pedraQ();for(const q in d){const n=d[q].length,[dx,dy]=this.ondeQ_(+q,n,M.e);if(x>=M.x+dx-1&&x<M.x+dx+n*LX*M.e&&y>=M.y+dy-2&&y<M.y+dy+LY*M.e)return{r:d[q],de:+q};}for(const o of this.bandeja_())if(x>=o.x-this.rolQ&&x<o.x-this.rolQ+o.w&&y>=o.y&&y<o.y+19)return{r:o.r,de:null};return null;},
  // em que casa o que está no dedo cairia. o desenho fica um pouco acima do dedo, para dar para ver
  casaQ_(x,y,n){const M=this.medQ_(),X=(x-M.x)/M.e-n*LX/2,Y=(y-14-M.y)/M.e-LY/2,p=Math.round((X-1)/LX),l=Math.round((Y-2)/LY);if(X<-9||Y<-9||X>64-n*LX+9||Y>57)return-1;const pc=cl(p,0,NC-n),li=cl(l,0,NL-1),c=li*NC+(this.s.cfg.canhoto?NC-pc-n:pc);if(cabe(c,n))return c;for(let k=1;k<NC;k++)for(const q of [c-k,c+k])if((q/NC|0)===li&&cabe(q,n)&&k<3)return q;return-1;},
  baixaQ_(id,x,y){const a=this.acheQ_(x,y);this.vQ=0;this.mq={id,x,y,x0:x,y0:y,rol:this.rolQ,t:0,modo:'',h:[],...(a||{r:null})};if(a)this.sq=a.r;},
  moveQ_(x,y,t){const m=this.mq;m.x=x;m.y=y;m.h.push([t,x]);if(m.h.length>8)m.h.shift();const dx=x-m.x0,dy=y-m.y0;if(!m.modo){if(Math.hypot(dx,dy)<4)return;const M=this.medQ_();/* na bandeja, de lado rola; para cima pega. na pedra, qualquer lado pega */if(m.r&&(m.de!=null||Math.abs(dy)>Math.abs(dx)*.8))this.pegaQ_();else m.modo=m.y0>M.yi+40?'rola':'nada';}if(m.modo==='rola')this.rolQ=cl(m.rol-dx,0,this.rolQM||0);},
  pegaQ_(){this.mq.modo='leva';this.som?.toca('ponto');this.vibra(14);},
  soltaQ_(x,y){const m=this.mq;this.mq=null;if(m.modo==='rola'){const h=m.h,a=h[0],b=h[h.length-1];if(b&&b[0]-a[0]>8)this.vQ=cl((a[1]-b[1])/(b[0]-a[0])*33.3,-40,40);return;}if(m.modo!=='leva'){if(m.r)this.som?.toca('clique');return;}
    const n=m.r.length,c=this.casaQ_(x,y,n);if(c<0&&m.de==null)return;const d={...this.pedraQ()};if(m.de!=null)delete d[m.de];if(c>=0){const sai=Object.keys(d).map(Number).filter(q=>bate(q,d[q].length,c,n)),l=sai.map(q=>d[q]);for(const q of sai)delete d[q];d[c]=m.r;/* quem estava ali vai para o lugar de onde este veio */if(m.de!=null){let v=m.de;for(const o of l)if(livre(d,v,o.length)){d[v]=o;v+=o.length;}}}
    this.s.qd=d;this.som?.toca(c<0?'apaga':'risco');this.vibra(c<0?8:18);this.salva();},
  passa_quadro(){const m=this.mq;if(m&&!m.modo&&m.r&&++m.t>7)this.pegaQ_();if(this.vQ){const a=this.rolQ;this.rolQ=cl(a+this.vQ,0,this.rolQM||0);this.vQ*=.93;if(this.rolQ===a||Math.abs(this.vQ)<.15)this.vQ=0;}},
  des_quadro(){const U=this.U,{W,H}=this,s=this.s,M=this.medQ_(),m=this.mq,leva=m&&m.modo==='leva',{x:X,y:Y,w,h,e}=M;this.fundoO();
    // a mesma pedra de onde se desenha, vista de perto: quinas cortadas, luz em cima e as rachaduras dela
    for(let j=-4;j<h+4;j++)for(let i=-4;i<w+4;i++){const bo=Math.min(i+4,w+3-i,j+4,h+3-j),qu=Math.min(i+4,w+3-i)+Math.min(j+4,h+3-j);if(qu<4)continue;const lu=j<0||i<0,g=((i*13+j*29+(i*j>>3))%17+17)%17;U.ret(X+i,Y+j,1,1,bo<1||qu<5?[8,5,12]:bo<4?(lu&&!(j>=h||i>=w)?[104,86,122]:[52,40,62]):g===0?[42,33,53]:g===7?[31,24,40]:[36,28,46]);}
    for(const [a,b,c] of [[8,46,7],[14,47,5],[41,3,9],[49,4,4],[3,24,3],[56,30,5]])U.ret(X+a*e,Y+b*e,Math.round(c*e),1,[20,14,27]);
    // o canto do botão de esquiva
    {const can=s.cfg.canhoto,cx=can?X+9*e:X+w-9*e,cy=Y+h-8*e,R_=11*e;for(let j=-R_;j<=R_;j++)for(let i=-R_;i<=R_;i++){const d=Math.max(Math.abs(i),Math.abs(j),(Math.abs(i)+Math.abs(j))*.70),x=Math.round(cx+i),y=Math.round(cy+j);if(d>R_||x<X||y<Y||x>=X+w||y>=Y+h)continue;U.ret(x,y,1,1,d>R_-1.2?[58,45,70]:[22,15,29]);}U.icone('esquiva',cx-5,cy-5,[66,52,78]);}
    if(leva){const n=m.r.length,c=this.casaQ_(m.x,m.y,n);for(let q=0;q<NC*NL;q++)if(!presa(q)){const [dx,dy]=this.ondeQ_(q,1,e),w1=Math.round((LX-1.4)*e),h1=Math.round((LY-1.4)*e);U.ret(X+dx-1,Y+dy-1,w1,h1,[25,18,33]);U.ret(X+dx-1,Y+dy-1+h1,w1,1,[56,44,68]);}if(c>=0){const [dx,dy]=this.ondeQ_(c,n,e),w1=Math.round((n*LX-1.4)*e),h1=Math.round((LY-1.4)*e),pu=.75+.25*Math.sin(this.t*.3);U.ret(X+dx-2,Y+dy-2,w1+2,h1+2,[196,150,255].map(v=>v*pu));U.ret(X+dx-1,Y+dy-1,w1,h1,[70,48,92]);}}
    else if(this.sq)for(const q in this.pedraQ()){const o=this.pedraQ()[q];if(chave(o)!==chave(this.sq))continue;const [dx,dy]=this.ondeQ_(+q,o.length,e);U.ret(X+dx-2,Y+dy-2,Math.round((o.length*LX-.8)*e)+2,Math.round(9.8*e)+2,[196,150,255].map(v=>v*.62));if(o.length<2)U.ret(X+dx-1,Y+dy-1,Math.round((LX-.8)*e),Math.round(9.8*e),[44,33,56]);}
    this.pedra_(X,Y,.95,e,-1,null,leva&&m.de!=null?m.de:null);
    // legenda do escolhido
    const r=leva?m.r:this.sq;if(r){const F=r.length>1?N.FUSOES[N.chaveFusao(r[0],r[1])]:null,tx=F?F.x:r[0]>15?(r[0]===16?'Para o tempo dos outros':'Faz aparecer outro de você'):window.Magias.MAG[r[0]][0].x;U.txt(F?F.n:window.Simbolos.S[r[0]].n,W/2,M.yi+3,T.ouro,{meio:1});U.quebra(tx+'.',W-14).slice(0,2).forEach((l,q)=>U.txt(l,W/2,M.yi+14+q*9,[190,174,198],{meio:1}));}
    // as runas soltas, numa prateleira funda
    const l=this.bandeja_();U.ret(0,M.yb-4,W,H-M.yb+4,[10,6,15]);U.ret(0,M.yb-4,W,1,[52,40,62]);U.ret(0,M.yb-3,W,1,[4,2,7]);
    for(const o of l){const x=Math.round(o.x-this.rolQ);if(x>W||x+o.w<0)continue;const eu=leva&&m.de==null&&chave(m.r)===chave(o.r),se=!leva&&r&&chave(r)===chave(o.r);if(eu){U.ret(x+2,o.y+2,o.w-6,13,[18,12,25]);continue;}this.runa_(x,o.y,o.w-2,17,{ouro:se});this.riscos_(o.r,x+(o.w-2-(o.r.length>1?23:11)>>1),o.y+3,11,12);}
    if(this.rolQM>0){const w1=W-8,t=Math.max(12,w1*w1/(w1+this.rolQM));U.ret(4+(w1-t)*this.rolQ/this.rolQM,H-2,t,1,[104,76,96]);}
    this.volta_(M.y0);U.txt('Quadro',W/2,M.y0+2,T.claro,{meio:1});if(s.qd)U.botao('original',W-41,M.y0,38,14,'Original');
    // o que está no dedo: a runa levantada, com a sombra dela embaixo
    if(leva){const t=Math.round(8.4*e)+1,n=m.r.length,w1=n*(t+2)+7,h1=t+8,x=Math.round(m.x-w1/2),y=Math.round(m.y-14-h1/2);U.ret(x+3,y+h1+4,w1-4,3,[4,2,7],.6);this.runa_(x,y,w1,h1,{c:[88,70,106],ouro:1});this.riscos_(m.r,x+4,y+4,t,t+2);}},
});
})();
