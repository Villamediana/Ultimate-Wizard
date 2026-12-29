// CENA — o palquinho onde uma magia ou mistura acontece de verdade: serve para os vídeos da árvore e para medir o que cada uma faz.
(function(raiz){
'use strict';
const N=raiz.Nucleo,FU=raiz.Nucleo.FUSOES,CX=54,CY=44;
const PL={t:3,l:['#############','#...........#','#...........#','#...........#','#...........#','#...........#','#...........#','#...........#','#############']};
const jeito=k=>{const [a,b]=k.s!=null?[k.s,k.s]:[k.a,k.b];if(k.c!=null)return[k.a,k.b,k.c].every(s=>N.NOVAS[s]?N.NOVAS[s].si:s===9||s>10&&s<15)?'defesa':'perto';if(a>19||b>19){const l=[a,b];return l.some(s=>s>10&&s<15)?'defesa':l.some(s=>s>23&&s!==26)?'perto':'longe';}const tem=(...l)=>l.some(q=>q===a||q===b),f=k.s!=null?'':String(FU[N.chaveFusao(a,b)].f||'');if(tem(12,13,14))return'defesa';if(tem(11)&&!/quedas|cai\(/.test(f))return/orbita|aura\(|aliado/.test(f)?'perto':'defesa';if(tem(9))return/perto\(|area\(|giro\(/.test(f)?'perto':'cura';return/orbita|aura\(m|area\(L,m,m\.x|onda\(L,m/.test(f)?'perto':'longe';};
// monta uma luta pequena: ele à esquerda, inimigos à direita (ou em volta, quando a magia sai do corpo)
function arma(L,k,op={}){L.gesto=1;if(k.c!=null)L.tres=1;const jt=jeito(k),m=L.entra({x:CX+(jt==='longe'?-24:jt==='defesa'?-8:0),y:CY+2,time:0,els:[0,1,2,3],mag:op.mag||2,mira:0,modelo:op.modelo??0,fixa:op.fixa,...(op.T?{T:op.T}:{})});m.X=m.x;m.Y=m.y;m.eu_=1;m.el=(k.s??k.a)&3;if(op.fn>1)m.mf={[N.chaveFusao(k.a,k.b)]:op.fn};const al=[],bota=(tipo,x,y,vivo)=>{const b=L.entra({x:CX+x,y:CY+y,time:1,tipo,hp:op.mede?1e6:260,mira:32,dano:N.TIPOS[tipo].d*(vivo?.5:0)});b.viu=1;b.X=b.x;b.Y=b.y;b.ph=L.rnd()*6;b.ia=vivo?N.instinto((L.rnd()*1e9)|0):()=>N.nada();b.parado=!vivo;al.push(b);return b;};
  if(jt==='longe'){bota('sombra',12,0);bota('sombra',23,-9);bota('sombra',24,10);}
  else if(jt==='perto'){bota('sombra',19,1);bota('sombra',-16,-9);bota('sombra',-13,13);}
  else if(jt==='defesa'){bota('arqueira',30,-9,1);bota('sombra',24,9,1);bota('arqueira',-26,6,1);}
  else bota('arqueira',30,2,1);
  if(jt==='cura'||k.a===9||k.b===9||k.s===9)m.hp=m.max*.35;return{L,m,al,jt};}
// o que a mão faz em cada quadro. t conta a partir do primeiro desenho
function gesto(c,k,t){const {m,al,L}=c,q=al.filter(b=>b.hp>0).sort((x,y)=>(x.x-m.x)**2+(x.y-m.y)**2-(y.x-m.x)**2-(y.y-m.y)**2)[0],cmd={...N.nada(),mira:q?N.angulo(q.x-m.x,q.y-m.y):0};m.fol=m.mfol;if(t===0)cmd.des=(k.s??k.a)+1;else if(k.s==null&&t===3)cmd.des=k.b+1;else if(k.c!=null&&t===6)cmd.des=k.c+1;else if(t>8&&m.mao){const F=k.s==null?FU[N.chaveFusao(k.a,k.b)]:null;if(F&&F.seg||k.jato)cmd.seg=1;else if(t%16===9)cmd.lan=1;}
  if(!m.salto&&!(k.a===2&&(k.b===7||k.b===10))){m.x+=(m.X-m.x)*.09;m.y+=(m.Y-m.y)*.09;}
  for(const b of al)if(b.parado&&b.hp>0&&!(b.gelo>0||b.preso>0||b.tonto>0)){b.x+=(b.X+Math.sin(L.t*.05+b.ph)*4-b.x)*.05;b.y+=(b.Y-b.y)*.05;}return cmd;}
const api={PL,arma,gesto,jeito};
if(typeof module!=='undefined')module.exports=api;
if(raiz.Vista){const DESENHO=17;
  class Cena{
    constructor(P,U){this.P=P;this.U=U;this.V=new raiz.Vista(P,U);this.k=null;this.id='';}
    // k: {s} ou {a,b}. nv: níveis de quem joga
    poe(k,op={}){const id=JSON.stringify([k,op.nv||0,op.fn||1]);if(id===this.id)return;this.id=id;this.k=k;this.op=op;this.de_novo();}
    de_novo(){if(!this.M)this.M=new raiz.Mapa('cena',PL,'cena');this.M.marcas_=[];this.V.sala(this.M);const mag={};for(const i of N.SIMBOLOS)mag[i]=this.op.mag?.[i]||1;if(this.op.nv)mag[this.k.s]=this.op.nv;this.c=arma(this.M.luta([]),this.k,{mag,modelo:this.op.modelo,fixa:this.op.fixa,T:this.op.T,fn:this.op.fn});this.t=0;this.V.rodas_=[];this.ini=this.k.s!=null?DESENHO+4:this.k.c!=null?DESENHO*3+8:DESENHO*2+6;this.fim=this.ini+(this.op.dura||110);}
    passo(){if(!this.c)return;const c=this.c,t=this.t++-this.ini,ev=c.L.passo([gesto(c,this.k,t)]);this.V.t+=1/30;for(const v of ev)if(v.t==='aliado'){const g=c.L.entra({x:v.x,y:v.y,time:0,tipo:'golem',hp:200,dano:10,mira:0});g.acesa=v.brasa|0;g.ia=N.instinto(7);}this.V.conta(c.L,ev,c.m);if(this.t>this.fim)this.de_novo();}
    // desenha a cena no alto da tela e devolve só a janela pedida
    pinta(w,h){const P=this.P,V=this.V,{W,H}=P,A=Math.min(H,h+18),E=raiz.Sala.E;V.cx=CX*E-W/2;V.cy=CY*E-A/2-7;V.treme=Math.min(V.treme,3);V.desenha(this.c.L,{alt:H-A,eu:this.c.m});const x0=(W-w)>>1,y0=(A-h)>>1,o=this.im&&this.im.length===w*h*4?this.im:(this.im=new Uint8ClampedArray(w*h*4));for(let y=0;y<h;y++)o.set(P.px.subarray(((y+y0)*W+x0)*4,((y+y0)*W+x0+w)*4),y*w*4);const m=this.c.m;this.pe=[Math.round(m.x*E-P.cam[0]-x0),Math.round(m.y*E-P.cam[1]-y0)];return o;}
    // cola a janela já desenhada e risca os símbolos por cima dele
    cola(x,y,w,h,Z,cor){const P=this.P,W=P.W;for(let j=0;j<h;j++)if(y+j>=0&&y+j<P.H)P.px.set(this.im.subarray(j*w*4,(j+1)*w*4),((y+j)*W+x)*4);const l=this.k.s!=null?[this.k.s]:this.k.c!=null?[this.k.a,this.k.b,this.k.c]:[this.k.a,this.k.b],e=20,X=x+this.pe[0]-e/2,Y=y+Math.max(2,this.pe[1]-46);l.forEach((s,i)=>{const t=this.t-i*(DESENHO+1),dx=(i-(l.length-1)/2)*24;if(t<0||this.t>this.ini+6)return;const q=Math.min(1,t/(DESENHO-3));Z.marca(s,X+dx+1,Y+1,e,cor(s).map(v=>v*.3),{k:q});Z.marca(s,X+dx,Y,e,cor(s).map(v=>Math.min(255,v*1.1+20)),{k:q});});}
  }
  raiz.Cena=Cena;}
raiz.CenaBase=api;
})(typeof globalThis!=='undefined'?globalThis:this);
