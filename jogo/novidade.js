// VERSÃO NOVA — o jogo se troca por dentro: a pedra enche de luz enquanto a versão baixa, e o Android faz a troca no fim. Só existe no app (Ponte).
(function(){
'use strict';
const {T}=window.Tema,A=window.App.prototype,TAU=Math.PI*2,R=Math.random,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,mix=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k);
const COR=[[255,150,64],[100,176,255],[168,244,214],[222,170,96]],NG=12,VIVA=['available','needs_permission','downloading','installing','failed'];
const FALHA={network:'Sem conexão',storage:'Falta espaço no celular'};
// gema facetada: claro à esquerda, escuro à direita, contorno fechado. nivel = até onde a luz subiu (0 a 1)
function gema(P,cx,cy,w,h,c,nivel=1){const o=-h*.38,larga=j=>j<o?w*(j+h)/(o+h):w*(1-Math.pow((j-o)/(h-o),1.25)),apagada=[62,46,84];
  for(let j=-h;j<=h;j++){const l=Math.round(larga(j)),acesa=nivel>0&&(h-j)/(2*h)<=nivel;for(let i=-l-1;i<=l+1;i++){if(Math.abs(i)>l){P.ponto(cx+i,cy+j,[.04,.02,.06]);continue;}const u=l?i/l:0,f=j<o?(u<-.2?1.12:u<.35?1.34:.86):u<-.38?1:u<.3?(j<o+h*.55?1.22:1.04):.62,b=acesa?c:apagada;P.ponto(cx+i,cy+j,b.map(v=>Math.min(255,v*f)/255));}}
  for(const s of [-1,1])P.ponto(cx,cy+s*(h+1),[.04,.02,.06]);if(nivel>.55)for(let j=0;j<Math.max(1,h>>2);j++)P.ponto(cx-Math.round(w*.42),cy+Math.round(o)+1+j,[1,.97,1],.85);}
Object.assign(A,{
  // o app avisa em que pé está; vale para o texto da Ponte e para o objeto que ele empurra
  chegaNovidade(o){try{o=typeof o==='string'?JSON.parse(o):o;}catch{return;}if(o)this.nv=o;},
  temNovidade(){const n=this.nv;return!!(n&&n.on&&n.v&&VIVA.includes(n.st));},
  // o Android só entra na frente fora da aventura: no título, nos ajustes que saem dele ou na tela da pedra
  passoNovidade(){const n=this.nv,t=this.tela;if(n&&n.confirma&&this.t%10===0&&(t==='titulo'||t==='novidade'&&this.cheia>=1||t==='pausa'&&this.d.de==='titulo'))window.Ponte?.instala?.();},
  clicaNovidade(a){const n=this.nv,B=window.Ponte;if(a==='versao'&&!this.temNovidade()){if(n&&B&&n.st!=='checking')B.procura();this.vai('notas',{de:this.tela,d0:this.d});return;}if(!n||!B)return;if(!this.temNovidade())return;if(this.tela!=='novidade')this.vai('novidade',{de:'titulo'});if(n.st==='needs_permission')B.permite();else if(n.st==='available'||n.st==='failed')B.atualiza();},
  // a linha em Ajustes: a versão de agora, e o toque procura outra
  versao_(){return this.nv?.cur||window.Notas[0].v;},
  linhaVersao(y){const n=this.nv,U=this.U,W=this.W,ap=U.aperta==='versao',nova=this.temNovidade(),d=nova?'Atualizar':n&&n.on?{checking:'Procurando',up_to_date:'Em dia',check_failed:'Sem resposta'}[n.st]||'':'';U.painel(6,y,W-12,22,{b:nova?T.ouro:T.borda,f:ap?[52,34,46]:nova?[74,40,28]:T.fundo2});U.txt('Versão '+this.versao_(),13,y+7,T.claro);if(d)U.txt(d,W-13-U.larg(d),y+7,nova?T.ouro:T.fraco);U.toca('versao',6,y,W-12,22);},
  // ---------- notas: a linha do tempo das versões ----------
  notasNovas(){try{return localStorage.uw_notas!==window.Notas[0].v;}catch{return false;}},
  ini_notas(){this.rolaA=0;try{localStorage.uw_notas=window.Notas[0].v;}catch{}},
  des_notas(){const P=this.P,U=this.U,{W,H}=this,y0=this.topo+4,top=y0+20,atual=this.versao_();P.Hy=H;P.chapado([16,10,22]);U.novo();let y=top+4-(this.rolaA||0);const ini=y;for(const q of window.Notas){const eu=q.v===atual,l=q.n.map(x=>U.quebra(x,W-30)),h=16+l.reduce((a,b)=>a+b.length*9+3,0)+7;if(y<H&&y+h>top){U.ret(9,y+5,1,h,[70,52,84]);for(let j=-3;j<=3;j++)for(let i=-3;i<=3;i++)if(Math.abs(i)+Math.abs(j)<4)U.ret(9+i,y+5+j,1,1,Math.abs(i)+Math.abs(j)>2?T.esc:eu?T.ouro:[130,104,150]);U.txt(q.v,18,y+1,eu?T.ouro:T.claro);U.txt(q.d,W-7-U.larg(q.d),y+1,T.fraco);let Y=y+15;for(const b of l){U.ret(18,Y+3,2,2,eu?T.ouro:T.fraco);for(const x of b){U.txt(x,24,Y,eu?T.claro:[186,168,192]);Y+=9;}Y+=3;}}y+=h;}
    this.rolaAM=Math.max(0,y-ini-(H-top-8));this.rolaA=Math.min(this.rolaA||0,this.rolaAM);U.ret(0,0,W,top-2,[16,10,22]);this.volta_(y0);U.txt('Versões',W/2,y0+2,T.claro,{meio:1});},
  // ---------- a pedra ----------
  ini_novidade(){this.saiu=1;this.cheia=0;this.acesas=0;this.P.part=[];this.estr=this.estr||[...Array(46)].map(()=>[R()*this.W|0,R()*this.H|0,R()*TAU]);},
  centroN(){return[this.W/2|0,this.topo+(this.H-this.topo)*.40|0];},
  passa_novidade(){const n=this.nv,P=this.P;if(!this.temNovidade()){this.vai('titulo');return;}const alvo=n.st==='installing'?1:n.st==='downloading'?n.frac||0:0;
    this.cheia=alvo<this.cheia?Math.max(alvo,this.cheia-.05):Math.min(alvo,this.cheia+.035);const [cx,cy]=this.centroN(),q=Math.floor(this.cheia*NG+1e-6);
    // cada gema que acende solta faíscas para a pedra
    if(q>this.acesas){for(let k=this.acesas;k<q;k++){const a=k/NG*TAU-Math.PI/2,c=COR[k&3];for(let i=0;i<9;i++)P.solta({x:cx+Math.cos(a)*40,y:cy+Math.sin(a)*40,vx:(R()-.5)*50,vy:(R()-.5)*50,v:1.1,r:c[0]/255,gg:c[1]/255,b:c[2]/255,puxa:[cx,cy],fo:260,gi:60,risco:.05});}this.som?.toca(q>=NG?'nivel':'ponto');if(q>=NG)this.vibra(60);}this.acesas=q;},
  des_novidade(){const P=this.P,U=this.U,{W,H}=this,n=this.nv||{},[cx,cy]=this.centroN(),t=this.t/30,k=this.cheia,c=[186,128,255];P.Hy=H;P.alt=0;P.chapado([12,8,20]);
    for(const [x,y,f] of this.estr)P.ponto(x,y,[.72,.66,.95],.25+.3*Math.sin(t*1.3+f)**2);
    const pu=.5+.5*Math.sin(t*2.4),gl=.25+k*.9+pu*.12;for(let y=0;y<P.h;y++)for(let x=0;x<P.w;x++){const d=Math.hypot(x*4-cx,y*4-cy)/(30+k*34),g=Math.exp(-d*d*2.2)*gl,i=y*P.w+x;P.L[0][i]+=g*1.5;P.L[1][i]+=g*.8;P.L[2][i]+=g*2.2;}
    // dois anéis: o de fora marca o caminho, o de dentro gira
    for(let i=0;i<220;i++){const a=i/220*TAU;P.ponto(cx+Math.sin(a)*48,cy-Math.cos(a)*48,i/220<k?[.84,.62,1]:[.24,.17,.33]);}for(let i=0;i<96;i++)if(i%8<5){const a=i/96*TAU+t*.25;P.ponto(cx+Math.cos(a)*30,cy+Math.sin(a)*30,[.42,.30,.58],.5+k*.5);}
    for(let i=0;i<NG;i++){const a=i/NG*TAU-Math.PI/2,on=i<this.acesas;gema(P,Math.round(cx+Math.cos(a)*40),Math.round(cy+Math.sin(a)*40),2,4,COR[i&3],on?1:0);}
    P.particulas(1/30);gema(P,cx,Math.round(cy+Math.sin(t*1.6)*1.5),10,18,mix(c,[226,190,255],k>=1?pu*.6:0),k);
    U.novo();this.volta_(this.topo+4);const y=cy+60;U.txt(n.v||'',cx,y,T.ouro,{meio:1});
    const bt=(id,x)=>U.botao(id,20,y+16,80,19,x,{pri:1});
    if(n.st==='downloading')U.txt(Math.floor(k*100)+'%',cx,y+14,T.claro,{meio:1});
    else if(n.st==='installing')U.txt('Instalando',cx,y+14,T.claro,{meio:1});
    else if(n.st==='needs_permission')bt('novidade','Permitir');
    else if(n.st==='available')bt('novidade','Atualizar');
    else if(n.st==='failed'){U.txt(FALHA[n.falha]||'Não deu certo',cx,y+11,T.mal,{meio:1});U.botao('novidade',20,y+25,80,19,'Tentar de novo',{pri:1});}},
});
window.novidade=o=>window.J?.chegaNovidade(o);
})();
