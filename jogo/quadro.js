// QUADRO — a pedra onde se desenha mostra o que a pessoa quer lembrar. Os feitiços originais entram sozinhos, conforme ela aprende; mistura só entra se ela puser. Pega e arrasta: mudar de lugar, trocar, tirar.
// A mistura se faz como na tela de Magias: toca num símbolo, toca no outro. É o mesmo na história e no Cooperativo.
(function(){
'use strict';
const N=window.Nucleo,{T,COR8}=window.Tema,A=window.App.prototype,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x;
// a pedra é uma grade de cinco por cinco. um símbolo ocupa uma casa, uma mistura ocupa duas. o canto de baixo é do botão de esquiva
const NC=5,NL=5,LX=12.6,LY=11.4,RU=10,presa=c=>(c/NC|0)>2&&c%NC>2,LUGAR=[0,1,2,3,5,6,7,8,10,11,12,13,15,16,17,20,21,22],cor=i=>COR8[N.elDe(i)],doE=(s,e)=>N.SIMBOLOS.filter(i=>(i&3)===e&&(s.on||i<16)),chave=r=>r.slice().sort((a,b)=>a-b).join('+');
const bate=(a,n,b,m)=>(a/NC|0)===(b/NC|0)&&a<b+m&&b<a+n,cabe=(c,n)=>{if(c<0||c>=NC*NL||c%NC+n>NC)return false;for(let i=0;i<n;i++)if(presa(c+i))return false;return true;},livre=(d,c,n)=>cabe(c,n)&&!Object.keys(d).some(q=>bate(+q,d[q].length,c,n));
const vaga=(d,n)=>{for(const f of n>1?[c=>c%NC>2,()=>1]:[()=>1])for(let c=0;c<NC*NL;c++)if(f(c)&&livre(d,c,n))return c;return-1;};
// não tem duas casas juntas? se houver casas soltas, quem está no caminho muda para elas
const abre=(d,n)=>{let c=vaga(d,n);if(c>=0||n<2)return c;let m=null;for(let q=NC*NL;q--;){if(!cabe(q,n))continue;const no=Object.keys(d).filter(k=>bate(+k,d[k].length,q,n));if(no.some(k=>d[k].length>1)||m&&no.length>=m.no.length)continue;const x={...d};for(const k of no)delete x[k];x[q]=[0,0];const v=[];for(const k of no){const z=vaga(x,1);if(z<0)break;x[z]=d[k];v.push([k,z]);}if(v.length===no.length)m={c:q,no,v};}if(!m)return-1;const g=m.v.map(([k,z])=>[z,d[k]]);for(const k of m.no)delete d[k];for(const [z,o] of g)d[z]=o;return m.c;};
Object.assign(A,{
  tem_(i){const s=this.s;return!!s.sim[i]&&(i===16||i===17||s.els.includes(i&3));},
  // o que está gravado. sem ninguém ter mexido: cada original no seu lugar, um elemento por coluna
  pedraQ(){const s=this.s;if(s.qd)return s.qd;if(s.qua){/* quadro antigo do Cooperativo: só vale guardar se a pessoa pôs mistura */const l=s.qua.filter(r=>r&&r.length&&r.length<3);s.qua=null;if(l.some(r=>r.length>1)){const d={};for(const r of l){const c=vaga(d,r.length);if(c>=0)d[c]=r;}return s.qd=d;}}
    const d={};if(s.on){/* no Cooperativo, um elemento de cada lado, em duas colunas */s.els.forEach((e,q)=>doE(s,e).forEach((i,z)=>{if(this.tem_(i))d[(z>>1)*NC+(z&1)+q*3]=[i];}));return d;}for(let i=0;i<18;i++)if(this.tem_(i))d[LUGAR[i]]=[i];return d;},
  novoNaPedra_(i){const s=this.s;if(!s.qd||Object.values(s.qd).some(r=>r.length===1&&r[0]===i))return;const c=vaga(s.qd,1);if(c>=0)s.qd[c]=[i];},
  original_(){this.s.qd=null;this.som?.toca('ponto');this.vibra(12);this.salva();},
  ondeQ_(c,n,e){const col=c%NC,p=this.s.cfg.canhoto?NC-col-n:col;return[Math.round((1+p*LX)*e),Math.round((1.6+(c/NC|0)*LY)*e)];},
  riscos_(r,x,y,t,passo,c){const Z=this.Z();r.forEach((i,q)=>Z.marca(i,Math.round(x+q*passo),y,t,c?c(cor(i)):cor(i),{sulco:c?[14,9,20]:null}));},
  // desenha a pedra: k é a força da gravura, e é o tamanho
  pedra_(x,y,k,e=1,vivo=-1,m=null,fora=null){const d=this.pedraQ(),na=m&&m.mao?[m.mao.s,m.mao.s2].filter(v=>v!=null):[];for(const q in d){if(+q===fora)continue;const r=d[q],n=r.length,[dx,dy]=this.ondeQ_(+q,n,e),on=na.length?na.length===n&&na.every(v=>r.includes(v)):n===1&&r[0]===vivo;const w=Math.round((n*LX-.8)*e),h=Math.round((LY-.9)*e),X=x+dx-1,Y=y+dy-1;/* a mistura fica num encaixe só dela */if(n>1){this.U.ret(X+1,Y,w-2,h,[22,16,29]);this.U.ret(X,Y+1,w,h-2,[22,16,29]);this.U.ret(X+1,Y+h-1,w-2,1,e>1?[74,58,90]:[52,41,64]);}if(on)this.U.ret(X,Y,w,h,[70,52,40]);this.riscos_(r,x+dx,y+dy,Math.round(RU*e),LX*e,on?null:c=>c.map((v,z)=>v*k+[34,26,44][z]*(1-k)));}},
  // o ícone: uma lousa de pedra com um risco aceso
  lousa_(x,y,c){const U=this.U,G=['..2222222..','.211111112.','21100000112','21000000012','21000000012','21000000012','21000000012','21000000012','21100000112','.211111112.','..2222222..'],K=[[30,22,38],[150,134,166],[92,78,108]];for(let j=0;j<11;j++)for(let i=0;i<11;i++){const g=G[j][i];if(g!=='.')U.ret(x+i,y+j,1,1,g==='1'&&(j>6||i>8)?[112,96,130]:K[+g]);}for(const [i,j] of [[5,3],[4,4],[6,4],[4,5],[6,5],[3,6],[7,6],[3,7],[7,7]])U.ret(x+i,y+j,1,1,c);},
  // uma runa solta: pedrinha de quinas cortadas, clara em cima e escura embaixo
  runa_(x,y,w,h,o={}){const U=this.U,c=o.c||[70,56,84],b=c.map(v=>v*1.55+14),s_=c.map(v=>v*.55);U.ret(x+1,y+1,w-2,h,[8,5,12],.75);U.ret(x+2,y,w-4,h,c);U.ret(x+1,y+1,w-2,h-2,c);U.ret(x,y+2,w,h-4,c);U.ret(x+2,y,w-4,1,b);U.ret(x+1,y+1,1,1,b);U.ret(x,y+2,1,h-5,b);U.ret(x+w-2,y+1,1,1,b);U.ret(x+2,y+h-1,w-4,1,s_);U.ret(x+1,y+h-2,1,1,s_);U.ret(x+w-2,y+h-2,1,1,s_);U.ret(x+w-1,y+3,1,h-5,s_);if(o.ouro){U.ret(x+2,y-1,w-4,1,T.ouro);U.ret(x+2,y+h,w-4,1,T.ouro);U.ret(x-1,y+2,1,h-4,T.ouro);U.ret(x+w,y+2,1,h-4,T.ouro);}},
  // ---------- tela ----------
  ini_quadro(){this.mq=null;this.sq=null;this.negaQ=0;},
  medQ_(){const {W,H}=this,y0=this.topo+4,e=H-y0>=214?1.6:1.15,w=Math.round(64*e),h=Math.round(57*e),x=Math.round((W-w)/2),y=y0+21,yi=y+h+9;return{y0,e,x,y,w,h,yi,yb:yi+38};},
  mistura_(a,b){const k=N.chaveFusao(a,b),F=N.elDe(a)<4&&N.elDe(b)<4&&a!==b&&this.s.fus&&this.s.fus[k]?N.FUSOES[k]:null;return F&&this.tem_(a)&&this.tem_(b)?[F.a,F.b]:null;},
  // os símbolos que a pessoa tem, como na tela de Magias: uma coluna por elemento. em tela baixa, blocos lado a lado
  grade_(){const {W,H}=this,M=this.medQ_(),o=[];if(this.s.on){const s=this.s,pa=Math.min(23,Math.floor((H-M.yb-1)/3)),cw=s.els.length>1?28:34,x0=Math.round((W-cw*2*s.els.length)/2)+1;s.els.forEach((e,q)=>doE(s,e).filter(i=>this.tem_(i)).forEach((i,z)=>o.push({i,x:x0+(q*2+(z&1))*cw,y:M.yb+(z>>1)*pa,w:cw-2,h:pa-3})));return o;}const els=[0,1,2,3].filter(e=>[0,1,2,3].some(f=>this.tem_(f*4+e))),g=[16,17].filter(i=>this.tem_(i)),pa=Math.min(23,Math.floor((H-M.yb-1)/4));if(pa>=19){const n=els.length+(g.length?1:0),cw=Math.min(30,(W-4)/n|0),x0=Math.round((W-cw*n)/2)+1;els.forEach((e,c)=>[0,1,2,3].filter(f=>this.tem_(f*4+e)).forEach(f=>o.push({i:f*4+e,x:x0+c*cw,y:M.yb+f*pa,w:cw-2,h:pa-3})));g.forEach((i,q)=>o.push({i,x:x0+els.length*cw,y:M.yb+q*pa,w:cw-2,h:pa-3}));return o;}
    const l=els.map(e=>[0,1,2,3].map(f=>f*4+e).filter(i=>this.tem_(i)));if(g.length)l.push(g);l.forEach((q,b)=>q.forEach((i,j)=>o.push({i,x:2+(b&1)*59+j*14.4|0,y:M.yb+(b>>1)*19,w:13,h:17})));return o;},
  pares_Q(i){return this.grade_().filter(o=>this.mistura_(i,o.i)).map(o=>o.i);},
  acheQ_(x,y){const M=this.medQ_(),d=this.pedraQ();for(const q in d){const n=d[q].length,[dx,dy]=this.ondeQ_(+q,n,M.e);if(x>=M.x+dx-1&&x<M.x+dx+n*LX*M.e&&y>=M.y+dy-2&&y<M.y+dy+LY*M.e)return{r:d[q],de:+q,on:'pedra'};}
    const r=this.sq;if(r&&y>=M.yi-2&&y<M.yi+26&&x<(r.length>1?44:26))return{r,de:this.deQ_(r),on:'forja'};for(const o of this.grade_())if(x>=o.x-1&&x<o.x+o.w+1&&y>=o.y-1&&y<o.y+o.h+2)return{r:[o.i],de:this.deQ_([o.i]),on:'grade'};return null;},
  // em que casa isto já está gravado
  deQ_(r){const d=this.pedraQ(),k=chave(r),q=Object.keys(d).find(q=>chave(d[q])===k);return q==null?null:+q;},
  // em que casa o que está no dedo cairia. o desenho fica um pouco acima do dedo, para dar para ver
  casaQ_(x,y,n){const M=this.medQ_(),X=(x-M.x)/M.e-n*LX/2,Y=(y-14-M.y)/M.e-LY/2,p=Math.round((X-1)/LX),l=Math.round((Y-2)/LY);if(X<-9||Y<-9||X>64-n*LX+9||Y>57)return-1;const pc=cl(p,0,NC-n),li=cl(l,0,NL-1),c=li*NC+(this.s.cfg.canhoto?NC-pc-n:pc);if(cabe(c,n))return c;for(let k=1;k<NC;k++)for(const q of [c-k,c+k])if((q/NC|0)===li&&cabe(q,n)&&k<3)return q;return-1;},
  baixaQ_(id,x,y){const a=this.acheQ_(x,y);this.mq={id,x,y,x0:x,y0:y,t:0,modo:'',...(a||{r:null})};},
  moveQ_(x,y){const m=this.mq;m.x=x;m.y=y;if(!m.modo&&m.r&&Math.hypot(x-m.x0,y-m.y0)>4)this.pegaQ_();},
  pegaQ_(){const m=this.mq;m.modo='leva';this.sq=m.r;this.som?.toca('ponto');this.vibra(14);},
  soltaQ_(x,y){const m=this.mq;this.mq=null;if(m.modo==='leva')return this.largaQ_(m.r,m.de,this.casaQ_(x,y,m.r.length),1);if(!m.r)return;if(m.on==='pedra'){this.sq=m.r;this.som?.toca('clique');return;}
    // tocar no que está formado põe na primeira vaga
    if(m.on==='forja'){if(m.de!=null)return;const d={...this.pedraQ()},c=abre(d,m.r.length);if(c<0){this.negaQ=12;this.som?.toca('apaga');return;}this.s.qd=d;this.largaQ_(m.r,null,c);return;}
    // um símbolo e depois o outro: se ela já descobriu essa mistura, os dois se juntam
    const i=m.r[0],q=this.sq,j=q&&q.length===1&&q[0]!==i?this.mistura_(q[0],i):null;this.sq=j||(q&&q.length===1&&q[0]===i?null:[i]);this.som?.toca(j?'nivel':'clique');if(j)this.formaQ=14;},
  largaQ_(r,de,c,dedo){if(c<0&&(de==null||!dedo))return;const n=r.length,d={...this.pedraQ()};if(de!=null)delete d[de];if(c>=0){const sai=Object.keys(d).map(Number).filter(q=>bate(q,d[q].length,c,n)),l=sai.map(q=>d[q]);for(const q of sai)delete d[q];d[c]=r;/* quem estava ali vai para o lugar de onde este veio */let v=de??-1;for(const o of l){if(v>=0&&livre(d,v,o.length)){d[v]=o;v+=o.length;continue;}/* ou para a primeira vaga; sem vaga, sai da pedra */const z=vaga(d,o.length);if(z>=0)d[z]=o;}}
    this.s.qd=d;this.som?.toca(c<0?'apaga':'risco');this.vibra(c<0?8:18);this.salva();},
  passa_quadro(){const m=this.mq;if(m&&!m.modo&&m.r&&++m.t>8)this.pegaQ_();if(this.formaQ>0)this.formaQ--;if(this.negaQ>0)this.negaQ--;},
  des_quadro(){const U=this.U,{W,H}=this,s=this.s,M=this.medQ_(),m=this.mq,leva=m&&m.modo==='leva',{x:X,y:Y,w,h,e}=M;this.fundoO();
    // a mesma pedra de onde se desenha, vista de perto: quinas cortadas, luz em cima e as rachaduras dela
    for(let j=-4;j<h+4;j++)for(let i=-4;i<w+4;i++){const bo=Math.min(i+4,w+3-i,j+4,h+3-j),qu=Math.min(i+4,w+3-i)+Math.min(j+4,h+3-j);if(qu<4)continue;const lu=j<0||i<0,g=((i*13+j*29+(i*j>>3))%17+17)%17;U.ret(X+i,Y+j,1,1,bo<1||qu<5?[8,5,12]:bo<4?(lu&&!(j>=h||i>=w)?[104,86,122]:[52,40,62]):g===0?[42,33,53]:g===7?[31,24,40]:[36,28,46]);}
    for(const [a,b,c] of [[8,46,7],[14,47,5],[41,3,9],[49,4,4],[3,24,3],[56,30,5]])U.ret(X+a*e,Y+b*e,Math.round(c*e),1,[20,14,27]);
    // o canto do botão de esquiva
    {const can=s.cfg.canhoto,cx=can?X+9*e:X+w-9*e,cy=Y+h-8*e,R_=11*e;for(let j=-R_;j<=R_;j++)for(let i=-R_;i<=R_;i++){const d=Math.max(Math.abs(i),Math.abs(j),(Math.abs(i)+Math.abs(j))*.70),x=Math.round(cx+i),y=Math.round(cy+j);if(d>R_||x<X||y<Y||x>=X+w||y>=Y+h)continue;U.ret(x,y,1,1,d>R_-1.2?[58,45,70]:[22,15,29]);}U.icone('esquiva',cx-5,cy-5,[66,52,78]);}
    if(leva){const n=m.r.length,c=this.casaQ_(m.x,m.y,n);for(let q=0;q<NC*NL;q++)if(!presa(q)){const [dx,dy]=this.ondeQ_(q,1,e),w1=Math.round((LX-1.4)*e),h1=Math.round((LY-1.4)*e);U.ret(X+dx-1,Y+dy-1,w1,h1,[25,18,33]);U.ret(X+dx-1,Y+dy-1+h1,w1,1,[56,44,68]);}if(c>=0){const [dx,dy]=this.ondeQ_(c,n,e),w1=Math.round((n*LX-1.4)*e),h1=Math.round((LY-1.4)*e),pu=.75+.25*Math.sin(this.t*.3);U.ret(X+dx-2,Y+dy-2,w1+2,h1+2,[196,150,255].map(v=>v*pu));U.ret(X+dx-1,Y+dy-1,w1,h1,[70,48,92]);}}
    else if(this.sq)for(const q in this.pedraQ()){const o=this.pedraQ()[q];if(chave(o)!==chave(this.sq))continue;const [dx,dy]=this.ondeQ_(+q,o.length,e);U.ret(X+dx-2,Y+dy-2,Math.round((o.length*LX-.8)*e)+2,Math.round((LY-.9)*e)+2,[196,150,255].map(v=>v*.62));if(o.length<2)U.ret(X+dx-1,Y+dy-1,Math.round((LX-.8)*e),Math.round((LY-.9)*e),[44,33,56]);}
    this.pedra_(X,Y,.95,e,-1,null,leva&&m.de!=null?m.de:null);
    // o que está formado: um símbolo, ou os dois juntos. daqui vai para a pedra. o encaixe vazio espera o outro
    const r=leva?m.r:this.sq,na=r&&this.deQ_(r)!=null,um=!leva&&r&&r.length===1?r[0]:-1,par=um<0?[]:this.pares_Q(um),vao=(x,p)=>{for(let j=0;j<19;j++)for(let i=0;i<18;i++){const bo=!i||!j||i===17||j===18;if((i<2||i>15)&&(j<2||j>16)&&i+j!==2&&bo)continue;if(bo?((i+j)%4<2):0)U.ret(x+i,M.yi+j,1,1,p?[196,150,255].map(v=>v*(.6+.4*Math.sin(this.t*.2))):[74,58,88]);}},mais=x=>{U.ret(x,M.yi+9,5,1,T.fraco);U.ret(x+2,M.yi+7,1,5,T.fraco);};
    if(!r){vao(W/2-24|0,0);mais(W/2-2|0);vao(W/2+7|0,0);}
    else{const n=r.length,w1=n>1?37:20,F=n>1?N.FUSOES[N.chaveFusao(r[0],r[1])]:null,tx=F?F.x:N.elDe(r[0])>3?(r[0]===16?'Para o tempo dos outros':'Faz aparecer outro de você'):window.Magias.MAG[r[0]][0].x,tr=this.negaQ>0?Math.round(Math.sin(this.negaQ*1.9)*2):0,no=leva&&m.on!=='pedra';
      if(no)U.ret(6,M.yi+1,w1-4,17,[18,12,25]);else{this.runa_(4+tr,M.yi-1,w1,21,{c:na?[46,37,56]:[84,66,102],ouro:!na});this.riscos_(r,4+tr+3+(n>1?0:1),M.yi+3,13,16,na?c=>c.map(v=>v*.62):null);if(this.formaQ>0)for(let q=0;q<10;q++){const a=q*.63,z=(14-this.formaQ)*1.6+4;U.ret(4+w1/2+Math.cos(a)*z*1.3,M.yi+9+Math.sin(a)*z*.8,1,1,cor(r[q%n]),this.formaQ/14);}}
      if(par.length){mais(27);vao(35,1);}const tx0=par.length?58:w1+10;U.txt(F?F.n:window.Simbolos.S[r[0]].n,tx0,M.yi-2,T.ouro);U.quebra(tx+'.',W-tx0-2).slice(0,3).forEach((l,q)=>U.txt(l,tx0,M.yi+8+q*8,[190,174,198]));}
    // os símbolos. com um escolhido, acendem os que formam uma mistura que ela já conhece
    U.ret(0,M.yb-4,W,H-M.yb+4,[10,6,15]);U.ret(0,M.yb-4,W,1,[52,40,62]);U.ret(0,M.yb-3,W,1,[4,2,7]);
    for(const o of this.grade_()){const se=!leva&&r&&r.includes(o.i),bom=par.includes(o.i),apaga=par.length>0&&!bom&&!se,t=Math.min(14,o.w-3,o.h-4);this.runa_(o.x,o.y,o.w,o.h,{ouro:se,c:apaga?[36,28,44]:bom?[84,66,102]:undefined});this.riscos_([o.i],o.x+(o.w-t>>1),o.y+(o.h-t>>1),t,0,apaga?c=>c.map(v=>v*.45):null);}
    this.volta_(M.y0);U.txt('Quadro',W/2,M.y0+2,T.claro,{meio:1});if(s.qd)U.botao('original',W-41,M.y0,38,14,'Original');
    // o que está no dedo: a runa levantada, com a sombra dela embaixo
    if(leva){const t=Math.round(RU*e)+1,n=m.r.length,w1=n*(t+2)+7,h1=t+8,x=Math.round(m.x-w1/2),y=Math.round(m.y-14-h1/2);U.ret(x+3,y+h1+4,w1-4,3,[4,2,7],.6);this.runa_(x,y,w1,h1,{c:[88,70,106],ouro:1});this.riscos_(m.r,x+4,y+4,t,t+2);}},
});
})();
