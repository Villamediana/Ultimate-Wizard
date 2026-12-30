// VERSÃO NOVA — o jogo se troca por dentro: a pedra enche de luz enquanto a versão baixa, e o Android faz a troca no fim. Só existe no app (Ponte).
(function(){
'use strict';
const {T}=window.Tema,A=window.App.prototype,TAU=Math.PI*2,R=Math.random,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,mix=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k);
const COR=[[255,150,64],[100,176,255],[168,244,214],[222,170,96]],NG=12,VIVA=['available','needs_permission','downloading','installing','failed'];
const FALHA={network:'Sem conexão',storage:'Falta espaço no celular'};
const {gema,pedra,estrelas,acende,semente}=window.Abre; // a pedra é a mesma de quando o jogo abre
Object.assign(A,{
  // o app avisa em que pé está; vale para o texto da Ponte e para o objeto que ele empurra
  chegaNovidade(o){try{o=typeof o==='string'?JSON.parse(o):o;}catch{return;}if(o)this.nv=o;},
  temNovidade(){const n=this.nv;return!!(n&&n.on&&n.v&&VIVA.includes(n.st));},
  // o Android só entra na frente fora da aventura: no título, nos ajustes que saem dele ou na tela da pedra
  passoNovidade(){const n=this.nv,t=this.tela;if(n&&n.confirma&&this.t%10===0&&(t==='titulo'||t==='novidade'&&this.cheia>=1||t==='pausa'&&this.d.de==='titulo'))window.Ponte?.instala?.();},
  clicaNovidade(a){const n=this.nv,B=window.Ponte;if(a==='versao'){/* tocar na versão sempre abre as notas, mesmo com outra esperando: quem atualiza é o botão. de passagem, procura versão, e nos Ajustes deixa tudo em dia com o servidor */if(n&&B&&n.st!=='checking'&&!this.temNovidade())B.procura();if(this.tela==='pausa')this.sincroniza_?.();this.vai('notas',{de:this.tela,d0:this.d});return;}if(!n||!B)return;if(!this.temNovidade())return;if(this.tela!=='novidade')this.vai('novidade',{de:'titulo'});if(n.st==='needs_permission')B.permite();else if(n.st==='available'||n.st==='failed')B.atualiza();},
  // a linha em Ajustes: a versão de agora, e o toque abre as notas. se tem outra esperando, o botão dela fica do lado
  versao_(){return this.nv?.cur||window.Notas[0].v;},
  linhaVersao(y){const n=this.nv,U=this.U,W=this.W,ap=U.aperta==='versao',nova=this.temNovidade(),d=nova?'':n?.st==='checking'||this.sinc?.st==='indo'?'Atualizando':this.sinc?.st==='falhou'||n?.st==='check_failed'?'Sem conexão':this.sinc?.st==='ok'?'Tudo em dia':'';U.painel(6,y,W-12,22,{b:T.borda,f:ap?[52,34,46]:T.fundo2});U.txt('Versão '+this.versao_(),13,y+7,T.claro);if(d)U.txt(d,W-13-U.larg(d),y+7,T.fraco);U.toca('versao',6,y,W-12,22);if(nova)U.botao('novidade',W-59,y+3,50,15,'Atualizar',{pri:1});},
  // ---------- notas: a linha do tempo das versões ----------
  notasNovas(){try{return localStorage.uw_notas!==window.Notas[0].v;}catch{return false;}},
  ini_notas(){this.rolaA=0;try{localStorage.uw_notas=window.Notas[0].v;}catch{}},
  des_notas(){const P=this.P,U=this.U,{W,H}=this,y0=this.topo+4,top=y0+20,atual=this.versao_();P.Hy=H;P.chapado([16,10,22]);U.novo();let y=top+4-(this.rolaA||0);const ini=y;for(const q of window.Notas){const eu=q.v===atual,l=q.n.map(x=>U.quebra(x,W-30)),h=16+l.reduce((a,b)=>a+b.length*9+3,0)+7;if(y<H&&y+h>top){U.ret(9,y+5,1,h,[70,52,84]);for(let j=-3;j<=3;j++)for(let i=-3;i<=3;i++)if(Math.abs(i)+Math.abs(j)<4)U.ret(9+i,y+5+j,1,1,Math.abs(i)+Math.abs(j)>2?T.esc:eu?T.ouro:[130,104,150]);U.txt(q.v,18,y+1,eu?T.ouro:T.claro);let Y=y+15;for(const b of l){U.ret(18,Y+3,2,2,eu?T.ouro:T.fraco);for(const x of b){U.txt(x,24,Y,eu?T.claro:[186,168,192]);Y+=9;}Y+=3;}}y+=h;}
    this.rolaAM=Math.max(0,y-ini-(H-top-8));this.rolaA=Math.min(this.rolaA||0,this.rolaAM);U.ret(0,0,W,top-2,[16,10,22]);this.volta_(y0);U.txt('Versões',W/2,y0+2,T.claro,{meio:1});},
  // ---------- a pedra ----------
  ini_novidade(){this.saiu=1;this.cheia=0;this.acesas=0;this.P.part=[];this.estr=this.estr||semente(this.W,this.H);},
  centroN(){return[this.W/2|0,this.topo+(this.H-this.topo)*.40|0];},
  passa_novidade(){const n=this.nv,P=this.P;if(!this.temNovidade()){this.vai('titulo');return;}const alvo=n.st==='installing'?1:n.st==='downloading'?n.frac||0:0;
    this.cheia=alvo<this.cheia?Math.max(alvo,this.cheia-.05):Math.min(alvo,this.cheia+.035);const [cx,cy]=this.centroN(),q=Math.floor(this.cheia*NG+1e-6);
    // cada gema que acende solta faíscas para a pedra
    if(q>this.acesas){for(let k=this.acesas;k<q;k++)acende(P,cx,cy,k);this.som?.toca(q>=NG?'nivel':'ponto');if(q>=NG)this.vibra(60);}this.acesas=q;},
  des_novidade(){const P=this.P,U=this.U,{W,H}=this,n=this.nv||{},[cx,cy]=this.centroN(),t=this.t/30,k=this.cheia,c=[186,128,255];P.Hy=H;P.alt=0;P.chapado([12,8,20]);
    const pu=.5+.5*Math.sin(t*2.4);estrelas(P,this.estr,t);pedra(P,cx,cy,t,k,this.acesas);gema(P,cx,Math.round(cy+Math.sin(t*1.6)*1.5),10,18,mix(c,[226,190,255],k>=1?pu*.6:0),k);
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
