// DUELO — um contra um, melhor de três. As duas pontas usam as mesmas regras, no mesmo campo virado. Só regras, sem tela nem rede.
(function(raiz){
'use strict';
const no=typeof require!=='undefined'&&typeof module!=='undefined',N=raiz.Nucleo||require('./nucleo.js'),CT=no?require('./conta.js'):raiz.Conta,MG=no?require('./mago.js'):raiz.Mago,CP=no?require('./campo.js'):raiz.Campo;
const CONTA=90,FIMR=75,FECHA=1350,ABERTO=780,VENCE=2,VANTAGEM=1.15; // quadros; quem é mais forte leva no máximo 15% de vantagem
const media=l=>l.reduce((a,b)=>a+b,0)/l.length;
class Duelo{
  // ini: {semente, rodada, placar:[a,b], jog:[{id,ficha,bot}]}
  constructor(ini){this.ini=ini;this.fase='conta';this.t=0;this.tl=0;this.placar=ini.placar.slice();const sem=(ini.semente^(ini.rodada*92821))|0;this.plano={l:CP.sorteia(sem,{w:15,h:15,gira:1}),t:CP.TEMAS[((ini.semente>>>3)+ini.rodada)%CP.TEMAS.length]};const c=CP.monta(this.plano.l);
    const fo=ini.jog.map(j=>MG.forca(j.ficha)),q=fo[0]/fo[1],ajuda=[q<1/VANTAGEM?1/(q*VANTAGEM):1,q>VANTAGEM?q/VANTAGEM:1];this.ajuda=ajuda;
    const L=this.L=new N.Luta({W:c.W,H:c.H,parede:c.parede,agua:c.agua,coisas:c.coisas,abrigos:c.abrigos,semente:sem,gesto:1,duelo:1});
    this.jog=ini.jog.map((j,k)=>{const h=this.plano.l.length,[x,y]=CP.lugar(7,k?2:h-3),m=MG.entra(L,j.ficha,{x,y,time:k,mira:k?16:48});m.id=j.id;for(const t of m.T)t.bloco=.35;if(ajuda[k]>1){for(const t of m.T)t.dano*=ajuda[k];m.max=Math.round(m.max*ajuda[k]);m.hp=m.max;}return m;});
    // o freio do duelo: a luta dura o mesmo no nível 1 e no 100
    const forma=media(ini.jog.map(j=>media(j.ficha.sim.map(i=>CT.CRESCE[(j.ficha.mag[i]||1)-1]))));const du=CT.duelo(media(ini.jog.map(j=>j.ficha.nivel)));L.dueloEl=du.el;L.duelo=du.base*media(this.jog.map(m=>m.max))/100/media(this.jog.map(m=>m.t.dano))/Math.sqrt(forma*2.4);
    // robô: a perícia vem na ficha da partida, igual para todos que assistem
    this.ias=ini.jog.map((j,k)=>j.bot?N.mestre((sem^(k*331+17))|0,j.bot.n,{sabe:this.jog[k].sabe,estilo:['equilibrado','feroz','atirador','cauteloso'][(ini.semente>>>(k+2))&3]}):null);this.raio=99;}
  passo(cmds){const L=this.L;this.t++;const es=this.jog.map((m,k)=>this.fase!=='luta'||m.hp<=0?N.nada():this.ias[k]?this.ias[k](L,k):cmds[k]||N.nada());for(const [k,e] of es.entries())if(this.fase!=='luta')e.mira=this.jog[k].mira;const ev=L.passo(es);
    for(const v of ev)if(v.t==='aliado'){const d=L.m[v.i];if(!d)continue;const b=L.entra({x:v.x,y:v.y,tipo:'golem',time:d.time,hp:Math.round(d.max*.22*Math.min(2,v.k)),dano:15*Math.min(2,v.k)*d.t.dano});b.acesa=v.brasa|0;if(!L.livre(b.x,b.y,b)){b.x=d.x;b.y=d.y+(d.time?-6:6);}b.ia=N.instinto(3+v.i);b.viu=1;b.vista=999;L.agenda.push({t:300,f:()=>{if(b.hp>0)L.fere(b,1e9,-1);}});}
    if(this.fase==='conta'){if(this.t>=CONTA)this.fase='luta';}
    else if(this.fase==='luta'){this.tl++;this.aperta_();const viv=this.jog.map(m=>m.hp>0);if(!viv[0]||!viv[1]){this.fase='fimr';this.falta=FIMR;this.ganhou=viv[0]?0:viv[1]?1:-1;if(this.ganhou>=0)this.placar[this.ganhou]++;L.ev('rodada',{g:this.ganhou,x:L.W/2,y:L.H/2});}}
    else if(this.fase==='fimr'&&--this.falta<=0)this.fase=this.placar.some(p=>p>=VENCE)||this.ini.rodada>=7?'fim':'pronto';return ev;}
  // depois de quarenta e cinco segundos a lava fecha o campo, e quem fica de fora queima
  aperta_(){const L=this.L;if(this.tl<FECHA)return;const u=Math.min(1,(this.tl-FECHA)/ABERTO),R=this.raio=88-64*u,cx=L.W/2,cy=L.H/2+6;if(this.tl%10===0)for(let a=0;a<64;a++)for(let q=R+3;q<R+16;q+=3){const x=(cx+N.DX[a]*q)|0,y=(cy+N.DY[a]*q*.86)|0;if(x<2||y<2||x>=L.W-2||y>=L.H-2)continue;for(let i=-1;i<=1;i++){const c=y*L.W+x+i;if(!L.f.sol[c])L.f.lava[c]=1;}L.f.acorda(x,y,2);}
    for(const m of this.jog){if(m.hp<=0||m.bolha>0)continue;const X=m.x-cx,Y=(m.y-cy)/.86;let d=X*X+Y*Y>(R+2)*(R+2)?.0030:0;if(u>=1)d+=.0012+.00001*(this.tl-FECHA-ABERTO);if(d){m.hp-=m.max*d;m.queima=Math.max(m.queima,6);if(m.hp<=0){m.hp=.01;L.fere(m,1e9,-1);if(m.hp>0)m.hp=0;}}}}
  proxima(){return{...this.ini,rodada:this.ini.rodada+1,placar:this.placar.slice()};}
  // quem venceu a partida: 0, 1 ou -1
  get vencedor(){return this.placar[0]===this.placar[1]?-1:this.placar[0]>this.placar[1]?0:1;}
  soma(){return this.L.soma()+':'+this.fase+':'+this.t+':'+this.placar.join('-');}
}
// ---------- robôs do ranking: sobem junto com os pontos de quem joga. primeiro na perícia, depois também no nível ----------
const roboDe=(semente,nivel,pontos)=>{const r=N.sorteio(semente|0),p=Math.max(0,pontos),n=Math.min(4.2,1.05+p*.075+r()*.25),nv=Math.max(1,Math.round(nivel*(1+Math.max(0,p-35)*.012)+(r()*3-1.5)+(p<5?-1:0)));const s=MG.robo((r()*1e9)|0,nv);return{id:'robo',ficha:MG.ficha(s),bot:{n:Math.round(n*100)/100}};};
const comeca=(semente,jog)=>({semente:semente|0,rodada:1,placar:[0,0],jog:jog.map(j=>({id:j.id,ficha:j.ficha,...(j.bot?{bot:j.bot}:{})}))});
const api={CONTA,FIMR,FECHA,ABERTO,VENCE,VANTAGEM,Duelo,roboDe,comeca};if(typeof module!=='undefined')module.exports=api;Object.assign(raiz,{Duelos:api});
})(typeof globalThis!=='undefined'?globalThis:this);
