// ENCONTRO — a Lia aparece no fim da horda 15 e leva a pessoa para a cidade. Quem já tinha passado da 15 encontra com ela no fim da horda em que estiver.
// A mesma cena começa na masmorra (Partida) e termina no portão da vila (Cidade).
(function(){
'use strict';
const N=window.Nucleo,{E}=window.Sala,A=window.App.prototype,P_=window.Partida.prototype,C_=window.Cidade.prototype,R=Math.random,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x;
const ser=o=>({vx:0,vy:0,mira:16,anda:0,conj:0,golpe:0,lanc:0,girou:0,segt:0,esq:0,hp:1,max:1,cai:0,tipo:'mago',z:0,tonto:0,molhado:0,poeira:0,queima:0,gelo:0,arma:0,cego:0,preso:0,casca:0,afe:-1,aura:-1,r:6,time:0,el:0,...o});
// as peças de cena, iguais nos dois lugares
const cena={
  espera(t){let k=Math.round(t*30);return()=>k--<=0;},
  diz(l){let f=0;this.conv=new window.Conversa(l.map(([q,t])=>[this.quem(q),t]),()=>{this.conv=null;f=1;});return()=>!!f;},
  // anda desviando das paredes; se demorar demais, chega mesmo assim
  leva(m,x,y,v=.95,perto=3){let k=0;return()=>{const [a,b]=this.L.rumo(m,x,y),l=Math.hypot(a,b)+.01,d=Math.hypot(x-m.x,y-m.y);if(d<perto||k++>200){m.vx=m.vy=0;m.anda=0;return true;}const s=Math.min(v,d);m.vx=a/l*s;m.vy=b/l*s;this.L.anda(m,m.vx,m.vy);m.anda=(m.anda||0)+1;m.mira=N.angulo(m.vx,m.vy);return false;};},
  olha(a,b){a.mira=N.angulo(b.x-a.x,b.y-a.y);},
  roda_cena(){if(!this.cena_)return false;if(this.fz&&!this.fz())return true;const r=this.cena_.next();if(r.done){this.cena_=null;this.fz=null;return false;}this.fz=r.value;return true;},
};
Object.assign(P_,cena,{
  quem(id){return C_.quem.call(this,id);},
  // na masmorra: abre uma porta de luz, e a Lia sai de dentro
  *lia_(folha){const m=this.eu,L=this.L,h=this.S.h,V=this.V,som=this.app.som;this.C.zera();for(const k of ['queima','gelo','molhado','mao','esc'])m[k]=k==='mao'||k==='esc'?null:0;L.quieto=1;V.num.clear();V.pal=[];yield this.espera(.9);
    let x=L.W/2,y=L.H*.30;for(let k=0;k<40&&!L.livre(x,y+8,m);k++){x=L.W/2+(R()-.5)*60;y=L.H*.3+R()*30;}this.porta_={x,y,k:0};som?.toca('segredo');this.app.vibra(40);this.foco_={x:(x+m.x)/2,y:(y+m.y)/2};yield()=>(this.porta_.k=Math.min(1,this.porta_.k+.03))>=1;
    const g=ser({id:'lia',modelo:'lia',x,y:y+3,some:1});this.gente.push(g);let k=0;yield()=>{g.some=1-cl(++k/18);return k>20;};this.olha(m,g);const lado=m.x>=x?-1:1;yield this.leva(g,m.x+lado*17,m.y+1);this.olha(g,m);this.olha(m,g);yield this.espera(.3);
    yield this.diz([['lia','Ei, '+this.s.nome+'! Achei você!'],['eu','Lia? O que você tá fazendo aqui embaixo?'],['lia','Vim te buscar, ué! Você sabe em que horda você tá?'],['eu',h>1?'Na '+Math.max(h,this.s.melhor||0)+'?':'Nem contei.'],['lia','E sem descansar uma vez! Você deve tá morrendo de sono.'],['eu','E tem onde descansar?']]);
    g.gesto_=29;yield this.espera(.7);g.gesto_=0;yield this.diz([['lia','Agora tem! A gente fez uma cidade.'],['lia','Tem fogueira, tem loja, e um monte de gente que caiu que nem você.'],['eu','Tem comida?'],['lia','Tem o pão do Nico. Às vezes sai queimado.'],['eu','Eu como queimado mesmo.'],['lia','Então vem! É por aqui.']]);
    yield this.leva(g,x,y+5,1.05);this.olha(g,m);let q=0;yield()=>{g.some=cl(++q/16);return q>18;};this.gente=this.gente.filter(z=>z!==g);yield this.leva(m,x,y+6,1.05);m.mira=48;q=0;som?.toca('porta');yield()=>{q++;this.branco=cl(q/26);m.invis=q>12;return q>30;};
    void folha;this.s.mundo=1;this.app.salva();this.app.praCidade('volta');this.app.Jn.chegada_();},
  porta_luz(){const p=this.porta_;if(!p)return;const P=this.P,X=p.x*E,Y=p.y*E,k=p.k,h=34*k,w=11*k,t=this.V.t;P.luz(X,Y-14,2.2*k,1.7*k,3.2*k,2);for(let j=0;j<h;j++)for(let i=-w;i<=w;i++){const u=Math.abs(i)/(w+.1),v=j/h,b=(1-u*u)*(1-Math.max(0,v-.72)/.28*u);if(b<=.04)continue;const o=.5+.5*Math.sin(j*.5-t*7+i*.7);P.pontoD(X+i,Y-j,u>.78?[.78,.60,1]:[.94+.06*o,.86+.12*o,1],Math.min(1,b*1.5),Y+1);}if(R()<.5)P.solta({x:X+(R()-.5)*w*2,y:Y-R()*h,vx:(R()-.5)*8,vy:-10-R()*12,v:.7,r:.86,gg:.72,b:1,f:3});},
});
// o laço da partida para de lutar enquanto a cena corre
const passo0=P_.passo,desenha0=P_.desenha;
P_.passo=function(f){if(!this.cena_)return passo0.call(this,f);this.V.t+=1/30;this.L.t++;if(this.conv)this.conv.passo();this.C.fim=[];this.C.esq=0;this.roda_cena();};
P_.desenha=function(){if(!this.cena_&&!this.porta_)return desenha0.call(this);const {P,U,V,L}=this,m=this.eu;V.camera(70,this.foco_||m,null);V.desenha(L,{alt:0,eu:m,gente:this.gente,pecas:[],aros:0,som:this.app.som,risco:this.risco});this.porta_luz();U.novo();if(this.conv)this.conv.desenha(U);if(this.branco)P.apaga(this.branco,[250,240,255]);};
Object.assign(C_,cena,{
  // no portão da vila: ela mostra a cidade e vai embora terminar o mapa
  chegada_(){this.branco=1;this.trava_=1;const m=this.eu;m.mira=16;this.cena_=this.guia_lia();},
  *guia_lia(){const m=this.eu,p=this.M.p;const g=ser({id:'lia',npc:1,guia:1,modelo:'lia',n:'Lia',x:m.x+15,y:m.y+2});this.gente.push(g);let k=0;yield()=>{this.branco=1-cl(++k/34);return k>34;};this.branco=0;this.olha(g,m);yield this.espera(.4);yield this.diz([['lia','Chegamos! Olha que bonito que ficou.'],['eu','Nossa!']]);
    // a câmera passeia: a praça, o mercado, a forja, e volta
    const vai=(x,y,s)=>{const f=this.foco_||(this.foco_={x:m.x,y:m.y}),x0=f.x,y0=f.y,n=s*30;let i=0;return()=>{const u=cl(++i/n),e=u*u*(3-2*u);f.x=x0+(x-x0)*e;f.y=y0+(y-y0)*e;return i>=n;};};const f=this.M.f;yield vai(f[0],f[1]-10,2.2);yield this.espera(.5);yield this.diz([['lia','O Nico fica ali, do lado do fogo. Vai falar com ele depois, que ele adora.']]);yield vai(p.cristais[0]-10,p.cristais[1],1.5);yield this.espera(.6);yield this.diz([['lia','Aqui é a feira. Tem cajado, roupa, poção. Só não gasta tudo de uma vez!']]);yield vai(p.ferreiro[0]+16,p.ferreiro[1],2);yield this.espera(.6);yield this.diz([['lia','E esse é o Brás. Ele deixa qualquer cajado mais forte. Só não fala muito.']]);yield vai(m.x,m.y,1.9);this.foco_=null;
    yield this.diz([['eu','E as hordas?'],['lia','Continuam aí no portão. Quando quiser ir, é só entrar. E dá pra chamar mais gente!'],['lia','Ah! Toma. É pra você começar.']]);this.app.rede?.manda({t:'boasVindas'});this.app.som?.toca('nivel');yield this.espera(1.4);yield this.diz([['eu','Obrigad'+(this.s.cara>2?'a':'o')+', Lia!'],['lia','De nada! Agora eu vou lá, que o meu mapa tá pela metade. Tchau!']]);
    const e=p.torre_||[m.x+60,m.y+34];yield this.leva(g,e[0],e[1],1.1);let q=0;yield()=>{g.some=cl(++q/16);return q>18;};this.gente=this.gente.filter(z=>z!==g);this.trava_=0;this.s.conhece={...(this.s.conhece||{}),lia:1};this.app.salva();},
});
const passoC=C_.passo;C_.passo=function(f){if(this.cena_){this.roda_cena();passoC.call(this,1);return;}return passoC.call(this,f);};
Object.assign(A,{
  // a partir de que horda ela aparece. o servidor pode mudar o número sem versão nova
  hordaLia_(){return this.conf?.('lia',15)??15;},
  // devolve verdadeiro se a cena começou no lugar da próxima horda
  encontraLia_(Q,folha){const s=this.s;if(s.mundo||!s.on||Q.rede||Q.ini.modo||Math.max(s.melhor||0,Q.S.h)<this.hordaLia_())return false;Q.fitaS=null;Q.cena_=Q.lia_(folha);return true;},
});
})();
