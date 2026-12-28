// CAPA — a tela de título: a vila de cabeça para baixo no céu, e quem está na fogueira hoje.
// a cena acompanha a partida em uso: o Corvo fica até ele descobrir a verdade, a Lia aparece quando chega, e o Nico cresce junto.
(function(){
'use strict';
const N=window.Nucleo,W=120,A=window.App.prototype,R=Math.random,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,L=(a,b,t)=>a+(b-a)*t,sv=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x);},BY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>v/16-.47),VH=328;
const BRASA=[[.05,96,18,36],[.12,168,38,40],[.24,228,92,44],[.42,248,152,62],[.70,253,214,128]];
// a vila inteira, pintada uma vez só. lá o tempo não anda, então ela não precisa mexer
let vila=null,grama=null;
function pintaVila(P){const H=P.H,o=new Uint8ClampedArray(W*VH*3),hy=P.Hy;P.Hy=H;P.alt=0;P.clima([1.62,1.30,.90],[.46,.40,.58],[-.4,.62,.62]);P.brilho=[1.5,1.0,.5];P.pulso=1.2;for(let y0=0;;y0=Math.min(VH-H,y0+H)){P.fundo('vila',22,y0);P.ilumina();P.pinta();for(let y=0;y<H&&y+y0<VH;y++)for(let x=0;x<W;x++)for(let i=0;i<3;i++)o[((y+y0)*W+x)*3+i]=P.px[(y*W+x)*4+i];if(y0>=VH-H)break;}P.Hy=hy;P.cam=[0,0];return o;}
// quem está em volta do fogo
function roda(s){const f=s.f||{},el=(s.els&&s.els[0])||0,l=[];const mo=s.mestre?'mago7_0':(s.adulto?'mago6_':'mago0_')+el;l.push({n:mo,q:(s.mestre?1:3)*31+24,x:25,cor:s.mestre?0:el});if(f.lia||s.mestre)l.push({n:'lia',q:0,x:61,atras:1,lia:1});if(!f.corvo2&&!s.mestre)l.push({n:'mago2_0',q:3*31+24,x:96,esp:1,cor:6,semsombra:1});else l[0].x=l.length>1?30:36;if(l.length===2&&l[1].lia){l[1].x=88;l[1].atras=0;l[1].q=3*18;l[1].esp=1;}return l;}
Object.assign(A,{
  ini_titulo(){this.certeza=0;this.saiu=1;const P=this.P;P.alt=0;P.vazio=[9,6,15];P.estrelas=false;P.part=[];if(!vila)vila=pintaVila(P);P.clima([1.16,1.06,.86],[.36,.38,.46],[-.3,.62,.6]);this.fT=new N.Fluido(62,140);this.fT.it=8;this.capa_={r:roda(this.s),px:null,e_:[...Array(20)].map((_,i)=>[(i*47+13)%W,(i*31)%100/100,i])};},
  passa_titulo(){const TT=window.Arte.a.t,f=this.fT,y=this.yLogo(),q=(m,x,y,n)=>{for(let i=0;i<n;i++){const a=(R()*m.w)|0,b=(R()*m.h)|0;if(m.m[b*m.w+a])f.sopra((x+a)/2,(y+b)/2,1.5,(R()-.5)*.5,-.6-R()*.6,N.FOGO,.18,.35);}};q(TT.ultimate_p,24,y,20);q(TT.wizard_p,31,y+20,16);f.passo();},
  // o título desce o quanto der, para a vila aparecer inteira em cima dele
  yLogo(){const H=this.H;return Math.max(this.topo+20,H*.20|0,Math.min(H*.31|0,this.base_()-(H>230?114:86)));},
  base_(){const co=this.temCoop(),tot=(co?47:this.s.hist?44:23)+(this.temNovidade?.()?40:20);this.b0_=this.H-tot-Math.max(5,this.H*.03|0);return this.b0_-(this.H>230?11:7);},
  // o céu, o morro e a fogueira. base = onde os pés ficam.
  // tudo parado, de propósito: só o fogo do título e o da fogueira se mexem. a cena é pintada uma vez e fica guardada
  capa(base){const c=this.capa_,P=this.P;if(!c.px||c.base!==base||c.H!==this.H||c.yl!==this.yLogo()){this.pintaCapa_(base);Object.assign(c,{px:P.px.slice(),base,H:this.H,yl:this.yLogo()});}else{P.Hy=this.H;P.cam=[0,0];P.px.set(c.px);}
    const e=c.e;window.Chegada.prototype.chama.call({P,v:this.t/30},60,base-e*3,e>1?1.12:.52,0,2);},
  pintaCapa_(base){const P=this.P,px=P.px,{H}=this,yl=this.yLogo(),n1=yl+44,e=this.capa_.e=base-(yl+38)>50?2:1,fy=base-(e>1?3:2),ru=window.Arte.ruido;P.Hy=H;P.cam=[0,0];if(!grama||grama.length!==W*H){grama=new Float32Array(W*H);for(let y=0;y<H;y++)for(let x=0;x<W;x++)grama[y*W+x]=ru(x*.10,y*.16)*.6+ru(x*.5,y*.22)*.4;}
    // do alto para baixo: a vila clara, o lusco-fusco roxo e a noite, sem degrau nem pontilhado
    const CEU=[[0,112,58,88],[.38,86,46,96],[.60,50,34,88],[.80,27,23,66],[1,14,14,42]],ceu=t=>{let i=1;while(i<CEU.length-1&&t>CEU[i][0])i++;const a=CEU[i-1],b=CEU[i],q=cl((t-a[0])/(b[0]-a[0]));return[1,2,3].map(z=>L(a[z],b[z],q));},VY=58;
    for(let y=0;y<H;y++){const k=sv(H*.09,n1-4,y),k2=k,tom=ceu(cl(y/(base-20))),vy=cl(VH-1-y-VY,0,VH-1),es=1.06-.42*k;for(let x=0;x<W;x++){const p=(y*W+x)*4,by=BY[(y&3)<<2|x&3],topo_=base-(e>1?13:8)+Math.round(((x-60)/60)**2*(e>1?9:5)+Math.sin(x*.21)*1.1);let r,g,b;
      if(y<topo_){const o=(vy*W+x)*3,lz=cl(1-Math.hypot((x-60)/52,(y-fy)/46))**2*.8;r=L(vila[o]*es,tom[0],k2)+lz*60;g=L(vila[o+1]*es,tom[1],k2)+lz*25;b=L(vila[o+2]*es,tom[2],k2)+lz*8;}
      else{const f=grama[y*W+x],c=f>.62?[118,148,74]:f>.46?[98,130,64]:f>.32?[80,112,56]:[64,94,50],d=Math.hypot((x-60)/60,(y-fy)/30),q=Math.round((cl(1.06-d)+by*.12)*7)/7,fu=1-.72*cl((y-base-4)/46),am=[.24,.27,.50];r=c[0]*(am[0]+q*1.35)*fu;g=c[1]*(am[1]+q*.72)*fu;b=c[2]*(am[2]+q*.30)*fu+6;}
      px[p]=r;px[p+1]=g;px[p+2]=b;px[p+3]=255;}}
    for(const [x,q,i] of this.capa_.e_){const y=n1+4+q*(base-n1-(e>1?40:24))|0;if(y<base-16)P.ponto(x,y,[.78,.80,1],.30+(i*37%10)*.05);}
    // as árvores fecham os lados
    const ar=[16,12,26];for(const [x,dy,z] of e>1?[[2,-5,2],[118,-6,2]]:[[3,-4,1],[117,-4,1]])P.vulto('arvorea_6',0,x,base+dy,z,ar);
    const am=[1.22,1,.82],poe=g=>{const X=g.x,Y=base+(g.atras?-e*4:0),w=e*6;if(!g.semsombra){const dx=(X-60)*.16;for(let j=-w*.45;j<=w*.45;j++)for(let i=-w*1.25;i<=w*1.25;i++)if((i/(w*1.25))**2+(j/(w*.45))**2<1){const x=Math.round(X+i+dx),y=Math.round(Y+j);if(x<0||x>=W||y>=H)continue;const p=(y*W+x)*4;px[p]*=.46;px[p+1]*=.46;px[p+2]*=.56;}}
      window.Cola(P,g.n,g.q,X,Y,{esp:g.esp,e,cor:g.cor||0,luz:.06,amb:am});};
    const l=this.capa_.r;for(const g of l)if(g.atras)poe(g);window.Cola(P,'lenha',0,60,base+(e>1?1:0),{e,amb:[.66,.54,.56]});for(const g of l)if(!g.atras)poe(g);},
  des_titulo(){const P=this.P,U=this.U,{W,H}=this,s=this.s,nv=this.temNovidade?.(),co=this.temCoop(),base=this.base_(),y=this.yLogo();let b=this.b0_;this.capa(base);P.tinta(this.fT,0,BRASA);P.titulo('ultimate_p',24,y);P.titulo('wizard_p',31,y+20);
    U.novo();{const v=this.versao_(),w=U.larg(v);U.txt(v,5,5+this.topo,U.aperta==='versao'?T_.claro:[226,214,232]);if(this.notasNovas())U.ret(7+w,7+this.topo,3,3,T_.ouro);U.toca('versao',0,this.topo,w+16,18);}
    if(co){/* quem terminou a história escolhe entre os dois mundos */U.botao('historia',16,b,88,20,'História',{pri:1});b+=24;U.botao('online',16,b,88,20,'Cooperativo',{b:[124,170,230],c:[206,228,255],f:[30,40,66]});b+=24;}else{if(s.hist){U.botao('continua',16,b,88,20,'Continuar',{pri:1});b+=24;}U.botao('nova',16,b,88,s.hist?16:20,this.certeza?'Apagar e recomeçar?':s.hist?'Nova história':'Começar',{pri:!s.hist,c:this.certeza?T_.mal:undefined});b+=s.hist?20:24;}
    U.botao('partidas',16,b,43,16,'Partidas');U.botao('ajustes',61,b,43,16,'Ajustes');b+=20;if(nv)U.botao('novidade',16,b,88,16,'Atualizar',{b:T_.alma,c:T_.alma,f:[46,28,66]});},
});
const T_=window.Tema.T;window.Capa={roda};
})();
