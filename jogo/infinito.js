// INFINITO — hordas sem fim, sozinho ou em grupo de até quatro. Cada seção tem quatro hordas e um chefe; vencido o chefe, cada um escolhe uma bênção.
// Só regras: nada de tela nem de rede. O mesmo começo com os mesmos comandos dá a mesma partida em todo aparelho.
// Cada horda nasce de uma folha pequena (ini). Quem caiu da rede volta recebendo a folha da horda seguinte.
(function(raiz){
'use strict';
const no=typeof require!=='undefined'&&typeof module!=='undefined',N=raiz.Nucleo||require('./nucleo.js'),CT=no?require('./conta.js'):raiz.Conta,G=no?require('./progresso.js'):raiz.Progresso,MG=no?require('./mago.js'):raiz.Mago,CP=no?require('./campo.js'):raiz.Campo;
const HORDAS=5,RESPIRO=180,ESCOLHA=900,LEVANTA=75; // quadros
const secaoDe=h=>Math.floor((h-1)/HORDAS)+1,ehChefe=h=>h%HORDAS===0;
// nível do grupo: a média, puxada para o mais forte. assim ninguém carrega e ninguém fica de fora
const nivelG=l=>{const m=l.reduce((a,b)=>a+b,0)/l.length,x=Math.max(...l);return Math.ceil(m+(x-m)*.35-1e-9);};
// de onde os inimigos partem para um grupo de nível n: um pouco abaixo dele, e a cada horda sobem mais
const parte=n=>Math.max(1,n<=50?.80*n-.8:39.2+.45*(n-50));
const nivelIn=(h,n=1)=>parte(n)+.62*(h-1)+.0026*(h-1)*(h-1);
// cada horda pode vir com um jeito próprio, e cada jeito pede outra resposta. a força sozinha não resolve
const JEITO=['Blindados','Velozes','Brutamontes','Explosivos','Sanguessugas','Gêmeos','Impostor'],LIMITE=5400;
const ALMA={sombra:1,brasa:1,morcego:1,arqueira:2,lodo:2,armadura:3,golem:5,invocador:4,cavaleiro:4,lobo:2,bruto:6,assassino:4,xama:4};
// a partir de que horda cada tipo aparece e quanto ele pesa
const TIPO=[['sombra',1,1],['brasa',1,1],['morcego',2,.6],['lodo',2,1.4],['arqueira',3,1.6],['lobo',4,1.5],['armadura',6,2.2],['invocador',8,3],['cavaleiro',9,2.8],['xama',11,2.6],['golem',12,3.6],['assassino',14,2.8],['bruto',16,4.2]];
const GA=[['leque','pancada','chuva'],['onda','pancada','leque'],['investida','leque','corte'],['pancada','raiz','investida']],GB=[['chuva','jato','leque','investida'],['onda','jato','leque','raiz'],['corte','salto','sumir','leque'],['raiz','salto','pancada','investida']];
const NOMEG=['Guardião do Fogo','Guardião das Águas','Guardião do Vento','Guardião de Pedra'];
const GIG=[{forma:'colosso',nome:'Colosso',afe:0,els:[0,3,0],golpes:['soco','palmas'],vira:['soco','sopro','palmas','dois'],hp:390,mao:66,forca:2.1},{forma:'leviata',nome:'Leviatã',afe:1,els:[1,2,1],golpes:['soco','cuspe','sopro'],vira:['mergulha','dois','sopro','chuva','palmas'],hp:430,mao:68,forca:1.9},{forma:'rei',nome:'Rei Oco',afe:0,els:[0,1,3],golpes:['soco','sopro','palmas','cuspe'],vira:['varre','dois','chuva','sopro','raiz','palmas'],hp:570,mao:90,forca:2.2}];
// quem espera no fim de cada seção: guardião, gigante, guardião com ajudante, rival que joga como mago
// luta de chefe passa de três minutos: vida por tipo, medida por testes/robos/infinito.js chefes
const IMPV=260,IMPF=.64; // vida e força do impostor, medidas por testes/robos/impostor.js
const VIDAC=[5.0,4.0,1.65],FORCAC=[.68,.40,.26];
const chefeDe=(sec,sem)=>{const r=N.sorteio(sem^(sec*7919)),t=(sec-1)%4;return t===1?{t:'gigante',g:GIG[((sec-2)/4|0)%3]}:t===3?{t:'rival',els:[0,1,2,3].filter(()=>r()<.75)}:{t:'guardiao',el:(r()*4)|0,b:(r()*4)|0,aj:t===2?1:0};};
const DURA=['esc','efs','cmk','casca','cascat','cesp','cfim','cel','espelho','colosso','cok','tita','vela','velax','voo','barato','bracos','brk','rastro','veloz','mao','furias'];
const copia=v=>v==null||typeof v!=='object'?v:JSON.parse(JSON.stringify(v));
class Infinito{
  // ini: {semente, horda, jog:[{id,ficha,bon,est}]}. est nulo = começou agora
  constructor(ini){this.ini=ini;const h=this.h=ini.horda,sec=this.sec=secaoDe(h);this.chefe_=ehChefe(h);this.fase='luta';this.t=0;this.ng=nivelG(ini.jog.map(j=>j.ficha.nivel));this.nv=nivelIn(h,this.ng);this.r=N.sorteio((ini.semente^(h*104729))|0);this.gig=this.chefe_&&chefeDe(sec,ini.semente).t==='gigante';
    this.plano=Infinito.plano(ini.semente,sec);this.tema=this.plano.t;const c=CP.monta(this.plano.l),p=ini.jog.length;this.P=p;const nd=CT.vidaIn(this.nv);this.kv=nd*(1+.20*(p-1));this.kd=CT.golpeIn(this.nv)*(1+.05*(p-1));
    const L=this.L=new N.Luta({W:c.W,H:c.H,parede:c.parede,agua:c.agua,coisas:c.coisas,abrigos:c.abrigos,semente:(ini.semente^(h*31337))|0,gesto:1,amb:[this.kd,1]});L.juntos=Math.min(6,2+(sec>>1)+(p-1));L.equipe=p>1?1:0;
    const w=this.plano.l[0].length,H=this.plano.l.length;this.jog=ini.jog.map((j,k)=>{const [x,y]=CP.lugar((w-1)/2+(p>1?(k-(p-1)/2)*1.4:0),H-3),m=MG.entra(L,j.ficha,{x,y,bon:j.bon});m.id=j.id;m.vez=k;const e=j.est;if(e){if(L.livre(e.x,e.y,m)&&!e.novo){m.x=m.sx=e.x;m.y=m.sy=e.y;}m.hp=Math.max(1,Math.round(m.max*e.hp));m.fol=m.mfol*e.fol;m.mira=e.mira??48;if(e.el!=null&&m.els.includes(e.el)){m.el=e.el;m.t=m.T[e.el];}for(const q in e.dura||{})m[q]=copia(e.dura[q]);}if(e&&e.reserva!=null)m.reserva=e.reserva;else m.reserva=(j.bon.chama||0);if(m.mao&&!m.els.includes(m.mao.el))m.mao=null;m.furias=0;return m;});this.ajeita_();
    L.amb[1]=this.jog.reduce((s,m)=>s+m.t.dano,0)/p;this.so_=new Set(ini.jog.flatMap(j=>j.ficha.els)).size===1?ini.jog[0].ficha.els[0]:-1;this.fila=[];this.xp=0;this.mortos=0;this.caidos=0;this.ofertas=null;this.escolhas={};this.monta_();}
  // quem está abaixo do grupo ganha um empurrão na vida e no dano, até a metade do caminho
  ajeita_(){for(const [k,m] of this.jog.entries()){const n=this.ini.jog[k].ficha.nivel;if(n>=this.ng)continue;const v=Math.sqrt((100+8*this.ng)/(100+8*n)),d=Math.sqrt((1+CT.PODERN*this.ng)/(1+CT.PODERN*n))*Math.sqrt(1+.012*(this.ng-n)),q=m.hp/m.max;m.max=Math.round(m.max*v);m.hp=Math.max(1,Math.round(m.max*q));for(const t of m.T)t.dano*=d;}}
  static plano(sem,sec){const g=chefeDe(sec,sem).t==='gigante';return{l:CP.sorteia((sem^(sec*65537))|0,{limpo:g,seco:g}),t:CP.TEMAS[(sec-1)%CP.TEMAS.length]};}
  // sorteia quem vem e quando
  monta_(){const {h,P,r}=this,f=this.fila;if(this.chefe_){const c=this.quem=chefeDe(this.sec,this.ini.semente);f.push({t:40,chefe:c});return;}
    /* o impostor só vem em grupo: primeiro na horda 9, depois uma vez a cada dez, sempre logo antes de um chefe. a semente diz em qual das duas */const im=P>1&&(h===9||h>9&&h%HORDAS===HORDAS-1&&N.sorteio((this.ini.semente^((h/10|0)*7331))|0)()<.5===(h%10===HORDAS-1));if(im)this.imp={f:'espera',t:0,m:null,quem:-1,ja:[],vit:-1};const je=this.jeito=im?6:h>2&&r()<.72?(r()*6)|0:-1;if(je===0)this.jel=this.elBlinda_();let peso=(4.2+1.15*Math.min(h,40)*.60+(h>40?(h-40)*.12:0))*(1+.85*(P-1))*(je===2?.62:je===6?.42:1);const l=TIPO.filter(q=>q[1]<=h);let t=20,n=0;while(peso>.5&&n<46){const novos=l.slice(-6),q=(r()<.6?novos:l)[(r()*(r()<.6?novos:l).length)|0]||l[0];const el=h>5&&r()<.06+.005*Math.min(h,40);f.push({t,tipo:q[0],af:r()<Math.min(.55,.12+h*.012)?(r()*4)|0:-1,elite:el?1:0});peso-=q[2]*(el?2:1);n++;t+=n%(3+(P>>1)+(h>>3))===0?70:4;}}
  // a blindagem cede ao elemento oposto, então precisa ser de um que o grupo tenha
  elBlinda_(){const tem=new Set(this.ini.jog.flatMap(j=>j.ficha.els)),l=[0,1,2,3].filter(e=>tem.has([1,0,3,2][e]));return l[(this.r()*l.length)|0]??-1;}
  veste_(m,vale){const je=this.jeito;if(je==null||je<0||m.chefe)return;if(je===0&&this.jel>=0){m.blinda=this.jel;}else if(je===1){m.vel*=1.38;m.max=m.hp=Math.max(1,Math.round(m.hp*.72));}else if(je===2){m.max=m.hp=Math.round(m.hp*2.3);m.dano=(m.dano||0)*1.25;m.forca*=1.2;m.r+=1;m.grande=1;}else if(je===3)m.bomba=1;else if(je===4)m.suga=1;else if(je===5&&vale){if(this.par_&&this.par_.hp>0&&!this.par_.gemeo){m.gemeo=this.par_;this.par_.gemeo=m;this.par_=null;}else this.par_=m;}}
  canto_(k){const {L,r}=this;for(let q=0;q<60;q++){const x=14+r()*(L.W-28),y=20+r()*(L.H-32),m={z:0,tipo:'sombra'};if(!L.livre(x,y,m)||L.agua&&L.agua[(y|0)*L.W+(x|0)])continue;let perto=0;for(const j of this.jog)if(j.hp>0&&(j.x-x)*(j.x-x)+(j.y-y)*(j.y-y)<(q<40?1900:700))perto=1;if(!perto)return[x,y];}return[L.W/2,L.H*.3];}
  nasce(tipo,x,y,af=-1,elite=0,vale=1){const {L}=this,T=N.TIPOS[tipo],na=T.afe??-1;/* grupo de um elemento só: ninguém pode se curar com ele, senão a horda não acaba */const cura=this.so_>=0&&(na>=0?na:af)===this.so_;const m=L.entra({x,y,tipo,time:1,hp:Math.max(1,Math.round(T.hp*this.kv*(elite?1.9:1))),dano:T.d*this.kd*(elite?1.25:1),vel:1+Math.min(.30,.006*this.nv),mira:16,...(cura?{afe:-1}:af>=0&&na<0?{afe:af}:{})});if(!L.livre(m.x,m.y,m)){const c=this.canto_();m.x=m.sx=c[0];m.y=m.sy=c[1];}m.pt=this.kd;m.ia=N.instinto((this.r()*1e9)|0);m.viu=1;m.vista=999;m.vale=vale?ALMA[tipo]*(elite?3:1):0;if(elite){m.elite=1;m.r+=1;}if(this.h>6&&!['morcego','golem','xama'].includes(tipo)&&this.r()<(elite?.8:.05+Math.min(.25,.006*this.h)))m.bruxo=1;this.veste_(m,vale);return m;}
  chega_(c){this.jeito=-1;const {L,sec,P}=this,kv=this.kv*(1+.85*(P-1))*VIDAC[c.t==='guardiao'?0:c.t==='gigante'?1:2]*(c.aj?.78:1),x=L.W/2,y=26,F=this.kd*(1+.13*(P-1))*FORCAC[c.t==='guardiao'?0:c.t==='gigante'?1:2],no=o=>{const m=L.entra({time:1,x,y,chefe:1,...o});m.pt=F;m.viu=1;m.vale=0;return m;};L.amb[0]=F*1.15;/* o fogo e a lava que o chefe espalha seguem a força dele */let m;
    if(c.t==='gigante'){let g=c.g;if(this.so_>=0)g={...g,afe:g.afe===this.so_?(g.afe+2)&3:g.afe,els:g.els.map(e=>e===this.so_?(e+2)&3:e)};m=no({y:(24+27)/1.625,tipo:'gigante',forma:g.forma,afe:g.afe,enorme_:1,hp:Math.round(g.hp*kv)});m.r=21;m.sx=m.x;m.sy=m.y;m.ia=N.gigante((this.r()*1e9)|0,{...g,mao:Math.round(g.mao*kv),forca:F*g.forca*.52,chama:[0,1,2]});this.nome=g.nome;for(const j of this.jog)if(j.y<56)j.y=j.sy=70;}
    else if(c.t==='rival'){const els=c.els.length?c.els:[0,1];m=no({tipo:'mago',modelo:'malaquias',els,mag:Math.min(5,2+(sec>>2)),hp:Math.round(760*kv),forca:F*.55,fixa:undefined});m.r=9;m.ia=N.mestre((this.r()*1e9)|0,Math.min(4,2.2+sec*.09),{sabe:[0,1,2,3,4,5,6,7,8,10,12,13,14,15].filter(i=>els.includes(i&3)),mist:.3});this.nome='Mago Perdido';}
    else{const e=c.el===this.so_?(c.el+2)&3:c.el;let b=c.b===e?(e+1)&3:c.b;if(b===this.so_)b=e;m=no({tipo:'mago',modelo:'guarda',els:[e],mag:Math.min(5,2+(sec>>2)),hp:Math.round(620*kv),forca:F*.55});m.r=9;m.ia=N.chefe((this.r()*1e9)|0,Math.min(4,2+sec*.10),{golpes:GA[e],auras:[e,e,sec>4?b:e],forca:F*1.25,vira:{em:.5,golpes:GB[e],vel:1.25,forca:1.12,aura:e},chama:sec>1?[0,1,2]:[0,0,1]});this.nome=NOMEG[e];if(c.aj){const a=this.nasce('cavaleiro',x-26,y+12,b,0,0);a.ajuda=1;}}
    this.boss=m;return m;}
  vivos(){return this.jog.filter(m=>m.hp>0&&!m.fora);}
  get inimigos(){return this.L.m.filter(m=>m.time===1&&m.hp>0&&!m.fora&&m.tipo!=='mao').length;}
  // um quadro. cmds[i] é o comando do jogador i. devolve o que aconteceu, para a tela e o som
  passo(cmds){const L=this.L;this.t++;const luta=this.fase==='luta';if(luta){while(this.fila.length&&this.fila[0].t<=0&&this.inimigos<Math.min(16,7+this.P*3)){const q=this.fila.shift();if(q.chefe)this.chega_(q.chefe);else{const [x,y]=this.canto_();this.nasce(q.tipo,x,y,q.af,q.elite);L.ev('chega',{x,y});}}if(this.fila.length){this.fila[0].t--;for(let i=1;i<this.fila.length;i++)this.fila[i].t--;if(!this.inimigos&&this.fila[0].t>8)for(const q of this.fila)q.t-=6;}}
    const antes=L.eventos.slice(),es=this.jog.map((m,i)=>this.fase==='escolha'?this.escolhe_(m,i,cmds[i]||N.nada()):cmds[i]||N.nada()),ev=antes.concat(L.passo(es));for(const v of ev)this.evento_(v);this.socorre_();
    // horda que não acaba: uma hora ninguém mais se cura com o próprio elemento, e depois todos batem cada vez mais forte. gêmeo sozinho traz o outro de volta
    if(luta&&this.jeito===5&&this.t%6===0)this.gemeos_();if(luta&&this.imp)this.impostor_();
    const lim=this.chefe_?LIMITE*3:LIMITE;if(luta&&this.t===(lim*.6|0))L.semcura=1;if(luta&&this.t>=lim&&this.t%300===0){this.brava=(this.brava||0)+1;for(const m of L.m)if(m.time===1){m.forca*=1.18;m.pt=(m.pt||1)*1.18;}L.ev('brava',{x:L.W/2,y:30});}
    if(luta){if(!this.fila.length&&!this.inimigos&&!(this.imp&&this.imp.f!=='luta'&&this.imp.f!=='fim'))this.vence_();else if(!this.vivos().length)this.acaba_();}
    else if(this.fase==='escolha'){if(--this.falta<=0||this.jog.every((m,i)=>this.escolhas[i]!=null)){this.jog.forEach((m,i)=>{if(this.escolhas[i]==null)this.escolhas[i]=0;});this.fase='respiro';this.falta=RESPIRO;}}
    else if(this.fase==='respiro'){if(--this.falta<=0)this.fase='pronto';}
    return ev;}
  escolhe_(m,i,c){if(c.des>=24&&c.des<27&&this.escolhas[i]==null)this.escolhas[i]=c.des-24;return{...c,des:0,lan:0,seg:0};}
  evento_(v){const L=this.L;if(v.t==='cai'){const q=L.m[v.i];if(q.time===1){if(q.bomba){const x=q.x,y=q.y;L.avisa({tipo:'circulo',x,y,r:21,t:20,d:17*this.kd,k:7,el:0,de:q.de_||null,ceu:1});}this.xp+=q.vale||0;if(q.vale)this.mortos++;for(const m of this.vivos()){if(m.don.sangue)m.hp=Math.min(m.max,m.hp+m.max*.01);const f=this.ini.jog[m.vez].bon.furia;if(f&&m.furias<20){m.furias++;m.bn.furia=.02*f*m.furias;}}if(q===this.boss){for(const o of L.m)if(o.time===1&&o!==q&&o.hp>0)L.fere(o,1e9,-1);this.fila=[];}}else if(q.eu_){this.caidos++;if(q.reserva>0){q.reserva--;q.renasce=36;}}}
    else if(v.t==='invoca'){const q=L.m[v.i];for(let i=0;i<2;i++)this.nasce('morcego',q.x+(i?9:-9),q.y+4,-1,0,0);}
    else if(v.t==='chama_'){const ja=L.m.filter(q=>q.time===1&&q.hp>0&&!q.chefe&&q.tipo!=='mao').length,l=TIPO.filter(q=>q[1]<=this.h&&q[2]<2.5);for(let i=0;i<Math.min(v.n+this.P-1,3+this.P-ja);i++){const a=(i*21+7)&63;this.nasce(l[(this.r()*l.length)|0][0],v.x+N.DX[a]*22,v.y+N.DY[a]*18,-1,0,0);}}
    else if(v.t==='aliado'){const d=L.m[v.i];if(!d||d.time!==0)return;const b=L.entra({x:v.x,y:v.y,tipo:'golem',time:0,hp:Math.round(d.max*.35*v.k),dano:18*v.k*d.t.dano});b.acesa=v.brasa|0;if(!L.livre(b.x,b.y,b)){b.x=d.x;b.y=d.y+6;}b.ia=N.instinto(3+v.i);b.viu=1;b.vista=999;L.agenda.push({t:480,f:()=>{if(b.hp>0)L.fere(b,1e9,-1);}});}}
  // os dois têm de cair quase juntos: se um fica de pé por quatro segundos, o outro levanta com metade da vida
  gemeos_(){const L=this.L;for(const m of L.m){const g=m.gemeo;if(!g||m.hp<=0||g.hp>0)continue;if((g.volta_=(g.volta_||0)+6)<120)continue;g.volta_=0;g.hp=Math.round(g.max*.5);g.cai=0;g.fora=0;g.queima=g.gelo=g.preso=g.tonto=g.cipo=0;g.vale=0;g.x=Math.max(10,Math.min(L.W-11,m.x+(g.x<m.x?-9:9)));g.y=m.y;if(!L.livre(g.x,g.y,g)){g.x=m.x;g.y=m.y;}L.ev('chega',{x:g.x,y:g.y});}}
  // IMPOSTOR: a luz apaga e, quando volta, tem um amigo a mais. mesmo nome, mesma cara, mesma vida em cima da cabeça. só não tem sombra.
  // enquanto ninguém descobre, ele bebe a vida de quem está perto e atira pelas costas. a magia que erra o alvo também machuca o amigo de verdade,
  // e quem apanha não sabe de quem foi. o primeiro acerto rasga o disfarce; na metade da vida a luz apaga de novo, e ele volta com a cara de outro
  impostor_(){const I=this.imp,L=this.L,m=I.m,vai=f=>{I.f=f;I.t=0;};I.t++;
    if(I.f==='espera'){if(this.t>150){vai('breu');L.ev('breu',{x:L.W/2,y:L.H/2});}}
    else if(I.f==='breu'){if(m)m.salvo=1;/* no escuro some tudo: bicho, fogo, tiro. quando a luz volta, a sala está quieta e só tem amigo */if(I.t===8){this.fila=[];for(const q of L.m)if(q.time===1&&q!==m){q.hp=0;q.fora=1;}L.f.zera();L.proj=[];L.avisos=[];L.quedas=[];L.vort=[];L.zonas=[];L.agenda=[];for(const q of this.jog){q.queima=q.gelo=q.molhado=q.mexido=0;q.mx_=0;q.mao=null;q.esc=null;}}if(I.t===24)this.veste_imp_();if(I.t>=46)vai('finge');}
    else if(I.f==='finge'){const v=this.vivos(),eu=q=>L.ev('soueu',{i:L.m.indexOf(q),x:q.x,y:q.y});
      if(I.t>60&&I.t%24===0)for(const q of v)if((q.x-m.x)*(q.x-m.x)+(q.y-m.y)*(q.y-m.y)<1300){L.fere(q,q.max*.009,-1,1);L.ev('bebeu',{x:q.x,y:q.y,X:m.x,Y:m.y});}
      // magia de amigo que pega em amigo
      for(const p of L.proj)if(p.de.time===0&&p.de.eu_&&!p.err_)for(const q of v)if(q!==p.de&&(q.x-p.x)*(q.x-p.x)+(q.y-p.y)*(q.y-p.y)<70){p.err_=1;p.vida=0;L.fere(q,q.max*.05,-1);eu(q);break;}
      if(I.t%15===0)for(const o of v)if(o.fios&&o.segt>4)for(const q of v)if(q!==o&&o.fios.some(f=>{const X=q.x-o.x,Y=q.y-o.y,u=X*f.dx+Y*f.dy,w=X*f.dy-Y*f.dx;return u>8&&u<f.l&&w*w<50;})){L.fere(q,q.max*.03,-1);eu(q);}
      // e a dele também: quem leva pensa que foi o outro
      for(const q of this.jog){if(q.hp>0&&q.mexido>(q.mx_||0))eu(q);q.mx_=q.mexido||0;if(q.hp<=0&&!q.bebido){q.bebido=1;I.hp0=Math.min(m.max,I.hp0+m.max*.10);}else if(q.hp>0)q.bebido=0;}
      const cansou=I.t>(I.troca?750:1350);if(I.t>45&&m.mexido>=88||cansou){m.hp=I.hp0;m.disfarce=0;m.rasgado=1;m.salvo=0;m.forca=I.forca;m.tonto=cansou?0:40;m.ia=N.mestre((this.r()*1e9)|0,3.1,{sabe:m.sabe});if(cansou)L.avisa({tipo:'onda',x:m.x,y:m.y,r:8,v:3,max:70,t:1,d:16*this.kd,k:9,el:-1,de:m});for(let k=0;k<this.P;k++){const [x,y]=this.canto_();this.nasce('sombra',x,y,-1,0,0);L.ev('chega',{x,y});}L.ev('rasga',{i:L.m.indexOf(m),x:m.x,y:m.y});vai('luta');}else m.hp=I.hp0;}
    else if(I.f==='luta'){if(m.hp<=0||m.fora)vai('fim');else if(!I.troca&&m.hp<m.max*.55){I.troca=1;vai('breu');L.ev('breu',{x:m.x,y:m.y});}}}
  // escolhe quem copiar e aparece do lado dele
  veste_imp_(){const I=this.imp,L=this.L,v=this.vivos(),l=v.filter(q=>!I.ja.includes(q.vez)),c=l.length?l:v.length?v:this.jog,q=c[(this.r()*c.length)|0],k=I.m?I.m.hp/I.m.max:1;I.ja.push(q.vez);I.quem=q.vez;if(I.m){I.m.hp=0;I.m.fora=1;}
    const m=I.m=MG.entra(L,this.ini.jog[q.vez].ficha,{x:q.x,y:q.y,time:1});m.eu_=0;m.cp=null;m.vale=0;m.max=Math.round(IMPV*this.kv*(1+.95*(this.P-2)));I.hp0=m.hp=Math.round(m.max*k);I.forca=this.kd*IMPF;m.forca=this.kd*IMPF*1.15;m.mexido=0;m.disfarce=1;m.semsombra=1;m.salvo=1;m.viu=1;m.el=q.el;m.t=m.T[m.el];m.mira=q.mira;
    for(let a=0;a<16;a++){const b=(a*4+((this.r()*64)|0))&63,x=q.x+N.DX[b]*17,y=q.y+N.DY[b]*13;if(L.livre(x,y,m)){m.x=m.sx=x;m.y=m.sy=y;break;}}
    // anda com o grupo e, de vez em quando, escolhe alguém e atira
    let t=0,mov=0,ata=150+((this.r()*60)|0),al=null;const r=N.sorteio((this.r()*1e9)|0);m.ia=(L,i)=>{const e=N.nada(),o=this.jog[q.vez],v=this.vivos();e.el=m.el;if(--t<=0){t=14+r()*22|0;const X=o.x-m.x,Y=o.y-m.y,z=X*X+Y*Y;mov=z>1500?((N.angulo(X,Y)+2)>>2)%16+1:r()<.45?0:1+(r()*16|0);}e.mov=mov;e.dev=r()<.3?1:0;e.mira=m.mira;
      if(--ata<=46&&!al){let b=9;for(const w of v){const z=w.hp/w.max+(L.linha(m.x,m.y,w.x,w.y)?0:1)+((w.x-m.x)*(w.x-m.x)+(w.y-m.y)*(w.y-m.y)>12000?1:0);if(z<b){b=z;al=w;}}if(b>=1.99)al=null;if(!al)ata=60;}
      if(al&&L.vivo(al)){e.mira=N.angulo(al.x-m.x,al.y-m.y);if(!m.mao){if(ata<=44&&ata%14===0)e.des=m.el+1;}else if(ata<=8){e.lan=1;ata=95+r()*70|0;al=null;}}else if(al){al=null;ata=60;}if(ata<-20){ata=70;al=null;}return e;};}
  // quem caiu levanta se um amigo ficar do lado; a chama reserva levanta sozinha
  socorre_(){for(const m of this.jog){if(m.hp>0||m.fora)continue;if(m.renasce>0){if(--m.renasce===0){this.ergue_(m,.5);this.L.avisa({tipo:'onda',x:m.x,y:m.y,r:8,v:3,max:66,t:1,d:26*m.t.dano,k:9,el:0,de:m});}continue;}let a=0;for(const o of this.jog)if(o!==m&&o.hp>0&&!o.fora&&(o.x-m.x)*(o.x-m.x)+(o.y-m.y)*(o.y-m.y)<260)a=1;m.ajuda_=a?(m.ajuda_||0)+1:Math.max(0,(m.ajuda_||0)-2);if(m.ajuda_>=LEVANTA)this.ergue_(m,.35);}}
  ergue_(m,q){m.hp=Math.round(m.max*q);m.cai=0;m.ajuda_=0;m.queima=m.gelo=m.preso=m.tonto=m.molhado=0;m.esq=0;m.bolha=45;this.L.ev('folego',{i:this.L.m.indexOf(m),x:m.x,y:m.y});}
  vence_(){const L=this.L;this.venceu=1;L.quieto=0;for(const m of this.jog){if(m.fora)continue;if(m.hp<=0)this.ergue_(m,.4);else m.hp=Math.min(m.max,m.hp+m.max*(this.chefe_?1:.18));}L.avisos=[];L.quedas=[];L.proj=L.proj.filter(p=>p.de.time===0);L.ev('horda',{h:this.h,x:L.W/2,y:L.H/2});
    if(this.chefe_){this.fase='escolha';this.falta=ESCOLHA;this.ofertas=this.jog.map((m,i)=>MG.oferta((this.ini.semente^(this.h*911)^(i*65599))|0,this.ini.jog[i].ficha,this.ini.jog[i].bon,this.sec));}else{this.fase='respiro';this.falta=RESPIRO;}}
  acaba_(){this.fase='fim';this.venceu=0;}
  // alma da horda, para cada um. em grupo cada um ganha um pouco menos por inimigo, mas vêm muito mais inimigos: cresce com o nível dos inimigos, e o chefe vale por meia horda a mais
  alma(){return Math.round((this.xp+(this.venceu?4+(this.chefe_?18+this.sec*2:0):0))*(1+.085*this.nv)/(1+.30*(this.P-1)));}
  // a folha da horda seguinte. fichas novas (quem subiu de nível) entram por cima
  proxima(fichas={}){const h=this.h+1,nova=secaoDe(h)!==this.sec;return{semente:this.ini.semente,horda:h,jog:this.ini.jog.map((j,i)=>{const m=this.jog[i],bon={...j.bon};if(this.ofertas&&this.escolhas[i]!=null){const b=this.ofertas[i][this.escolhas[i]];if(b)bon[b]=(bon[b]||0)+1;}const dura={};for(const q of DURA)if(m[q]&&q!=='furias')dura[q]=copia(m[q]);if(dura.esc)dura.esc.cdr=0;return{id:j.id,ficha:fichas[j.id]||j.ficha,bon,est:{x:Math.round(m.x*100)/100,y:Math.round(m.y*100)/100,novo:nova?1:0,hp:Math.max(.05,Math.min(1,m.hp/m.max)),fol:Math.max(0,Math.min(1,m.fol/m.mfol)),mira:m.mira,el:m.el,dura,reserva:nova?(bon.chama||0):m.reserva}};})};}
  soma(){return this.L.soma()+':'+this.fase+':'+this.t;}
}
// toda partida nova sai da primeira horda: a dificuldade já parte do nível do grupo
const atalho=()=>1;
const comeca=(semente,jog,horda=1)=>({semente:semente|0,horda,jog:jog.map((j,i)=>{const bon={...(j.bon||{})};for(let s=1;s<secaoDe(horda);s++){const b=MG.oferta((semente^(s*7717)^(i*65599))|0,j.ficha,bon,s)[0];if(b)bon[b]=(bon[b]||0)+1;}return{id:j.id,ficha:j.ficha,bon,est:null};})});
const api={HORDAS,RESPIRO,ESCOLHA,Infinito,comeca,atalho,secaoDe,ehChefe,nivelIn,nivelG,parte,JEITO,VIDAC,FORCAC,chefeDe,NOMEG};if(typeof module!=='undefined')module.exports=api;Object.assign(raiz,{Infinitos:api});
})(typeof globalThis!=='undefined'?globalThis:this);
