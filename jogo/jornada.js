// JORNADA — conduz a aventura: salas, portas, encontros, conversas, escolhas e quedas.
(function(){
'use strict';
const N=window.Nucleo,G=window.Progresso,{SALAS,GENTE}=window.Roteiro,{E,TX,TY,alto}=window.Sala,{T,COR,COR8}=window.Tema,R=Math.random;
const OPOSTA={N:'S',S:'N',L:'O',O:'L'},BARRA=['espinho','fogo','nevoa','racha'];
const FORCA=[1,1.3,1.65,2.05,2.4],DOR=[1,1.12,1.25,1.4,1.5],ALMA={sombra:1,brasa:1,lodo:2,armadura:2};
class Jornada{
  constructor(app){this.app=app;this.P=app.P;this.U=app.U;this.C=app.C;this.V=new Vista(app.P,app.U);this.conv=null;this.fio=null;this.tr=null;this.hud=0;this.el=app.s.els[0]||0;this.risco=new Traco(app.U);this.licao=null;}
  get s(){return this.app.s;}
  // ---------- entrar numa sala ----------
  // salas 't:…' são sorteadas; a mesma semente devolve sempre o mesmo trecho
  acha(nome,vem){const s=this.s;if(nome[0]!=='t')return[nome,SALAS[nome],nome];const [,id,k]=nome.split(':');if(s.tre[id]==null)s.tre[id]=(R()*1e9)|0;const q=s.tre[id];if(!this.tc||this.tc.id!==id||this.tc.q!==q){this.tc=Object.assign(Sorteio.trecho(id,q),{q});}const T=this.tc,i=k!=null&&T.salas[k]?+k:vem===T.sai?T.saida:T.entrada,l=T.salas[i];Sorteio.compoe(l.id,l.plano,l.tema);return[l.id,{...l.lig,inim:l.inim,bau:l.papel==='tesouro'?7:null,bilhete:l.papel==='bilhete'?7:null,sorte:i,trecho:T},l.id+':'+q];}
  entra(alvo,vem,op={}){const s=this.s,[nome,d,uid]=this.acha(alvo,vem),M=this.M=new Mapa(nome);this.def=d;this.uid=uid;this.nome=nome;s.sala=nome;if(d.trecho)s.vis[uid]=1;else for(const k in Sorteio.TRECHOS)if(Sorteio.TRECHOS[k].para===nome)s.f['x_'+k]=1;const coisas=[];this.trava=0;this.fio=null;this.esp=null;this.conv=null;this.perto=null;this.lutando=0;this.chefe=null;this.dica=null;this.morto=0;this.amigos=0;this.saindo=[];this.C.zera();
    if(d.barra!=null&&M.x&&!s.f['b_'+nome]){const el=s.els[Math.min(d.barra,s.els.length-1)]??0;coisas.push({id:'barra',tipo:BARRA[el],quer:el,x:M.x.x,y:M.x.y,w:Math.round(M.x.n*TX/2),h:4,r:12,solida:1});}
    for(const p in M.portas){const q=M.portas[p],h=p==='N'||p==='S';coisas.push({id:'p'+p,porta:p,tipo:'porta',quer:-1,x:q.x,y:q.y,w:h?Math.round(q.n*TX/2):4,h:h?3:Math.round(q.n*TY/2),r:9,solida:1});}
    const L=this.L=M.luta(coisas);L.gesto=1;this.licao=null;this.fixa_=null;this.V.sala(M);let x,y;if(op.fogo&&M.p[1]){[x,y]=M.p[5]||M.p[1];}else if(vem&&M.portas[vem])[x,y]=M.dentro(vem);else if(M.p[1])[x,y]=M.p[1];else{const T=d.trecho,q=T&&d.sorte===T.entrada?T.ent:Object.keys(M.portas)[0];[x,y]=M.dentro(q);}
    const cin=!s.els.length;this.eu=L.entra({x,y,time:0,modelo:cin?'cinza':0,fixa:cin?4:undefined,els:cin?[0]:s.els,T:G.talentos(s),mira:vem==='N'?16:vem==='O'?0:vem==='L'?32:48,fica:0});if(!s.els.includes(this.el))this.el=s.els[0]||0;this.eu.el=this.el;this.eu.t=this.eu.T[this.el];this.eu.eu_=1;if(this.mao_&&!cin){this.eu.mao=this.mao_;this.eu.el=this.el=this.mao_.el;this.eu.t=this.eu.T[this.el];}if(this.hp!=null&&!op.fogo)this.eu.hp=Math.max(1,Math.min(this.eu.max,this.hp));
    const and=this.and=d.trecho?d.trecho.and:+nome[1]-1;this.gente=(d.gente?d.gente(s):[]).map(([id,p])=>this.novaGente(id,M.p[p]));this.pecas=[];if(d.bau&&M.p[d.bau])this.pecas.push({n:s.f['u_'+uid]?'bau1':'bau0',x:M.p[d.bau][0],y:M.p[d.bau][1],bau:1});
    if(d.bilhete&&M.p[7])this.pecas.push({n:'altar',x:M.p[7][0],y:M.p[7][1],le:1});if(d.inim&&!s.limpas[uid])for(const [tp,p] of d.inim)this.nasce(tp,M.p[p]);this.portas();
    if(d.cena&&!s.f['c_'+nome])this.fio=this.guia(d.cena(this),nome);this.app.salva();}
  *guia(g,nome){yield*g;this.s.f['c_'+nome]=1;this.trava=0;this.portas();this.app.salva();}
  nasce(tipo,[x,y]){const a=this.and,m=this.L.entra({x:x+(R()-.5)*6,y:y+(R()-.5)*4,tipo,time:1,hp:Math.round(N.TIPOS[tipo].hp*FORCA[a]),dano:N.TIPOS[tipo].d*DOR[a],vel:1+a*.05,mira:16});m.ia=N.instinto((R()*1e9)|0);m.vale=ALMA[tipo]*(a+1);return m;}
  novaGente(id,[x,y]){const g=GENTE[id],el=id==='guardiao'?this.elGuarda():id==='eco'?this.el:g.el;return{id,x,y,vx:0,vy:0,mira:16,anda:0,conj:0,golpe:0,lanc:0,girou:0,esq:0,hp:1,max:1,cai:0,tipo:'mago',z:0,tonto:0,molhado:0,poeira:0,queima:0,gelo:0,arma:0,cego:0,preso:0,r:6,fala_:0,...g,el};}
  elGuarda(){const s=this.s;for(let i=1;i<4;i++){const e=((s.els[0]||0)+i)%4;if(!s.els.includes(e))return e;}return 0;}
  g(id){return this.gente.find(g=>g.id===id);}
  quem(q){if(q==='voz')return{n:'Malaquias',c:T.alma,voz:1};if(q==='nico'){const c=!this.s.els.length;return{n:'Nico',s:'rosto_mago',q:c?0:this.el,cor:c?4:this.el};}const g=this.g(q)||GENTE[q],b=GENTE[q];if(b.rosto)return{n:b.n,s:b.rosto[0],q:b.rosto[1],cor:0,dir:1};const el=q==='guardiao'?(this.g(q)?.el??0):q==='eco'?this.el:b.el,mo=b.modelo==='guarda'?3:b.modelo;return{n:b.n,s:'rosto_mago',q:mo*4+el,cor:g.fixa??el,dir:1,pula:mo===1||mo===4?8:0};}
  // ---------- o que as cenas podem pedir ----------
  espera(t){let k=Math.round(t*30);return()=>k--<=0;}
  fala(l){const c=this.conv=new Conversa(l.map(([q,t])=>[this.quem(q),t]),()=>{if(this.conv===c)this.conv=null;});return()=>this.conv!==c;}
  escolhe(ops){const c=this.conv=new Conversa([[this.quem('nico'),'']],null,{ops});return()=>{if(c.resp==null)return false;this.conv=null;this.ret=c.resp;return true;};}
  viu(k){const v=this.s.f['v_'+k];this.s.f['v_'+k]=1;return v;}
  anda(m,al,v=40,perto=3){const p=typeof al==='string'?(this.M.portas[al]?[this.M.portas[al].x,this.M.portas[al].y]:this.M.p[al]):al,ehEu=m===this.eu;let k=0;if(this.M.portas[al])this.abre(al,1);return()=>{const [dx,dy]=this.L.rumo(m,p[0],p[1]),l=Math.hypot(p[0]-m.x,p[1]-m.y);if(l<perto||k++>260){m.anda=0;m.vx=m.vy=0;return true;}const d=Math.hypot(dx,dy)+.01,q=v/30;m.x+=dx/d*q;m.y+=dy/d*q;m.vx=dx/d*q;m.vy=dy/d*q;m.anda=(m.anda||0)+1;m.mira=N.angulo(dx,dy);return false;};}
  sai_(g){this.gente=this.gente.filter(x=>x!==g);}
  sorteia(){const s=this.s,el=(R()*4)|0;let k=0;this.orbes={t:0,el};return()=>{const o=this.orbes;o.t+=1/30;if(o.t>3&&!k){k=1;s.els=[el];s.sim[el]=1;this.el=el;const m=this.eu;m.els=[el];m.el=el;m.T=G.talentos(s);m.t=m.T[el];m.modelo=0;m.fixa=undefined;const f=this.L.f;for(let i=0;i<64;i+=3)f.sopra(m.x+N.DX[i]*6,m.y-4+N.DY[i]*5,3.4,N.DX[i]*3.6-N.DY[i]*2,N.DY[i]*3.4+N.DX[i]*2,el,.7,.8);this.V.fx.anel(m.x*E,m.y*E-6,40,COR[el],.7);this.V.treme=5;this.app.vibra(40);this.app.som?.toca('nivel');const b=this.L.coisas.find(c=>c.id==='barra');if(b){b.tipo=BARRA[el];b.quer=el;}}if(o.t>4){this.orbes=null;this.app.salva();return true;}return false;};}
  onda(l){for(const [tp,p] of l){const m=this.nasce(tp,this.M.p[p]);m.viu=1;this.V.fx.anel(m.x*E,m.y*E-6,20,[.7,.45,1],.5);}this.portas();return this.limpou();}
  limpou(){return()=>!this.L.m.some(m=>m.time===1&&m.hp>0&&!m.fora);}
  abriu(){return()=>!this.L.coisas.some(c=>c.id==='barra'&&c.vale>0);}
  duelo(g,o){this.gente=this.gente.filter(x=>x!==g);const m=this.L.entra({x:g.x,y:g.y,time:1,modelo:g.modelo,fixa:g.fixa,els:o.els||[g.el],hp:o.hp,chefe:o.chefe||0,forca:G.forca(o.n)*(o.els?1:G.PESO[g.el]),mira:g.mira,fica:1,quem:g});if(g.modelo==='guarda'||g.modelo==='malaquias')m.r=9;m.ia=N.cabeca((R()*1e9)|0,o.n,o.estilo);this.chefe=o.chefe?{m,nome:o.nome}:null;this.lutando=1;this.trava=0;this.amigos=o.amigos?90:0;this.portas();this.app.som?.cena('luta');let k=0;
    return()=>{if(m.hp>0)return false;if(k++===0){this.L.proj=[];this.L.vort=[];}if(k<38)return false;m.fora=1;Object.assign(g,{x:m.x,y:m.y,rende:g.modelo!=='elias'&&g.modelo!=='malaquias'&&g.modelo!=='guarda'?1:0,hp:g.modelo==='guarda'||g.modelo==='malaquias'?0:1,cai:g.modelo==='malaquias'?40:8,fica:1,ajoelha:g.modelo==='elias'?1:0,el:g.el,anda:0,vx:0,vy:0,mira:N.angulo(this.eu.x-m.x,this.eu.y-m.y)});this.gente.push(g);this.chefe=null;this.lutando=0;this.amigos=0;this.trava=1;this.app.som?.cena('jogo');this.portas();return true;};}
  alma(n,de){if(!n)return;const p=de||this.eu,cada=Math.min(12,n);let f=n;this.V.soltaAlmas(n,p.x,p.y,this.eu,()=>{});for(let i=0;i<cada;i++){const q=i===cada-1?f:Math.floor(n/cada);f-=q;this.fila=(this.fila||[]);this.fila.push({t:22+i*3,n:q});}}
  // alguém se desfaz e o poder passa para Nico
  // a partir daqui a cena não se repete, mesmo que o aplicativo feche no meio da despedida
  feito(){this.s.f['c_'+this.nome]=1;this.app.salva();}
  // a pessoa vai embora sozinha; a cena não espera por ela
  parte(g,p){this.feito();const f=this.anda(g,p);this.saindo.push(()=>{if(!f())return false;this.sai_(g);return true;});}
  absorve(g,leve,fecha){let k=0;const s=this.s;return()=>{k++;g.some=Math.min(1,k/40);if(k<34&&k%2===0)this.V.P.solta({x:g.x*E+(R()-.5)*14,y:g.y*E-R()*26,vx:(R()-.5)*20,vy:-10,v:.9,r:.75,gg:.55,b:1,f:3,s:2,puxa:[this.eu.x*E,this.eu.y*E-10],fo:300,gi:60});if(k<48)return false;this.sai_(g);if(!leve){const mu=[8,16,26][['f1_portao','f2_portao','f3_portao'].indexOf(this.nome)]||12;this.alma(mu,g);if(g.id==='guardiao'&&!s.els.includes(g.el)){s.els.push(g.el);s.sim[g.el]=1;this.el=g.el;const m=this.eu;m.els=s.els.slice();m.mao=null;m.el=g.el;m.t=m.T[g.el];this.V.fx.anel(m.x*E,m.y*E-6,40,COR[g.el],.7);this.app.som?.toca('nivel');this.app.vibra(40);}}if(fecha){fecha();this.feito();}this.app.salva();return true;};}
  solta(){let k=0;const s=this.s;return()=>{k++;if(k%3===0&&k<70){const a=R()*6.28;this.V.P.solta({x:this.eu.x*E,y:this.eu.y*E-10,vx:Math.cos(a)*60,vy:Math.sin(a)*60,v:1.6,r:.8,gg:.6,b:1,f:3,s:2,puxa:[this.g('malaquias').x*E,this.g('malaquias').y*E-14],fo:260,gi:80});}if(k===70){this.V.treme=8;this.app.vibra(80);}return k>84;};}
  cura(){const m=this.eu;m.T=G.talentos(this.s);m.t=m.T[m.el];const v=100+m.t.vida;m.max=v;m.hp=v;m.mfol=100+m.t.fol;m.fol=m.mfol;this.V.fx.anel(m.x*E,m.y*E-6,24,[.6,1,.7],.6);this.app.som?.toca('ponto');}
  sonho(n){let ok=0;this.app.assiste(n,()=>{ok=1;});return()=>ok;}
  fim(tipo){this.s.fim=tipo;this.app.salva();this.app.assiste(tipo,()=>this.app.vai('titulo'));return()=>false;}
  // ---------- portas ----------
  portas(){const s=this.s,d=this.def,viva=this.L.m.some(m=>m.time===1&&m.hp>0&&!m.fora),cena=this.fio||d.cena&&!s.f['c_'+this.nome];let mudou=false;for(const c of this.L.coisas)if(c.porta){const q=d.porta&&d.porta[c.porta],fr=c.porta===this.frente();const fecha=!d[c.porta]||viva||(cena&&(fr||!d.livre||this.lutando||this.trava))||(q&&s.nivel<q)?1:0;if(c.vale!==fecha){c.vale=fecha;mudou=true;}}if(mudou)this.L.marca();}
  frente(){return this.M.portas.N&&this.def.N?'N':null;}
  abre(p){const c=this.L.coisas.find(c=>c.porta===p);if(c&&c.vale){c.vale=0;this.L.marca();}}
  // ---------- cada instante ----------
  comandos(){this.C.canto();const D=this.L,m=this.eu,C=this.C,K=this.app.teclas,e=N.nada();let x=(K.d||K.arrowright?1:0)-(K.a||K.arrowleft?1:0),y=(K.s||K.arrowdown?1:0)-(K.w||K.arrowup?1:0);const p=C.pad;if(p){x=p.x-p.x0;y=p.y-p.y0;const l=Math.hypot(x,y);if(l<3.2)x=y=0;else e.dev=l<8?1:0;}if(x||y)e.mov=(((N.angulo(x,y)+2)>>2)%16)+1;e.el=this.el;
    // quem não aponta acerta o inimigo mais perto; quem desliza ou arrasta manda
    let alvo=null,b=1e9;for(const q of D.m)if(q.time===1&&q.hp>0&&!q.fora){const d=(q.x-m.x)**2+(q.y-m.y)**2;if(d<b){b=d;alvo=q;}}const h=m.mao;if(!alvo)for(const c of D.coisas)if(c.vale>0&&(h?c.quer===h.el||c.quer===h.b:c.quer>=0)){const d=(c.x-m.x)**2+(c.y-m.y)**2;if(d<b&&d<4900){b=d;alvo=c;}}
    let mira=e.mov?((e.mov-1)*4)&63:m.mira,al=null;if(alvo){const d=Math.sqrt(b),t=d/(N.RAJ[m.el].v*1.05);al=N.angulo(alvo.x+(alvo.vx||0)*t*.8-m.x,alvo.y+(alvo.vy||0)*t*.8-m.y-(alvo.quer!=null?2:0));mira=al;}
    const gruda=k=>al!=null&&Math.abs(((k-al+96)%64)-32)<=4?al:k,ate=(x,y)=>N.angulo((x+this.P.cam[0])/E-m.x,(y+this.P.cam[1])/E-(m.y-6)),agora=performance.now(),puro=h&&!h.tipo&&h.b<0;this.mirando=0;if(this.fixa_&&--this.fixa_.t>0)mira=this.fixa_.k;
    const tr=C.tr;if(tr&&!tr.bot){const parado=agora-tr.uq;
      if(!tr.modo){if(h&&tr.mx<5&&agora-tr.q>130){tr.modo='mira';tr.x0=tr.x;tr.y0=tr.y;}else if(tr.len>12){this.ve(tr);if(tr.vivo!=null&&parado>260&&!e.des){e.des=this.pega(tr.p,tr.vivo,tr.nota);tr.modo='mira';tr.x0=tr.x;tr.y0=tr.y;}}}
      if(tr.modo==='mira'){const dx=tr.x-tr.x0,dy=tr.y-tr.y0;if(tr.mouse)mira=gruda(ate(tr.x,tr.y));else if(Math.hypot(dx,dy)>4)mira=gruda(N.angulo(dx,dy));if(h){this.mirando=puro?2:1;if(puro)e.seg=1;}}}
    for(const o of C.fim){const u=o.p[0],w=[o.x,o.y];
      if(o.modo==='mira'){if(h&&!puro){const dx=o.x-o.x0,dy=o.y-o.y0;if(o.mouse)mira=gruda(ate(o.x,o.y));else if(Math.hypot(dx,dy)>4)mira=gruda(N.angulo(dx,dy));e.lan=1;}}
      else if(o.len<7){if(this.perto){this.usa();break;}if(h){if(o.mouse)mira=gruda(ate(o.x,o.y));e.lan=1;}}
      else if(h&&Simbolos.reta(o.p)>.9){mira=gruda(N.angulo(w[0]-u[0],w[1]-u[1]));e.lan=1;}
      else{this.ve(o,1);if(o.vivo!=null)e.des=this.pega(o.p,o.vivo,o.nota);else{this.risco.falha(o.p);this.app.som?.toca('apaga');}}}
    C.fim=[];if(K[' ']&&h&&!this.perto){this.kb=(this.kb||0)+1;if(this.kb>5){if(puro)e.seg=1;else if(this.kb===6)e.lan=1;}}else{if(this.kb&&this.kb<=5)e.lan=1;this.kb=0;}
    if(e.lan)this.fixa_={k:mira,t:12};e.esq=C.esq;C.esq=0;e.mira=mira;if(!this.s.els.length)e.lan=e.seg=e.esq=e.des=0;return e;}
  // lê o risco enquanto ele nasce: assim que fica claro, a linha já pega a cor do elemento
  sabe(i){return!!this.s.sim[i]&&this.s.els.includes(i&3);}
  ve(o,fim){if(!fim&&o.p.length===o.lido)return;if(!fim&&(o.vz=(o.vz||0)+1)%3)return;o.lido=o.p.length;const L=this.licao,g=Simbolos.reconhece(o.p,L?i=>i===L.s:i=>this.sabe(i)),corte=L?[.5,.42,.2][Math.min(2,L.err)]:fim?Simbolos.PASSA:.74,antes=o.vivo;
    if(g&&g.nota>=corte){o.vivo=g.s;o.nota=g.nota;o.onde=o.len;}else if(!(o.vivo!=null&&o.len-o.onde<o.len*.16))o.vivo=null;if(o.vivo!=null&&antes==null)this.app.som?.toca('risco');}
  mao(){const m=this.eu;return[m.x*E-this.P.cam[0]+N.DX[m.mira]*7,m.y*E-this.P.cam[1]-9+N.DY[m.mira]*4];}
  pega(p,s,nota){const f=this.s.f,bom=nota>=Simbolos.PERFEITO;this.risco.pega(p,s&3,()=>this.mao(),{perfeito:bom});f['d_'+s]=(f['d_'+s]||0)+1;if(f['d_'+s]<6)this.V.diz(this.eu,Simbolos.S[s].n,COR8[s&3]);this.app.vibra(bom?26:14);return s+1;}
  // aprender é fazer: o risco aparece no ar e só passa quem desenha
  aprende(s){let k=0;return()=>{if(!k){k=1;this.s.sim[s]=1;this.licao={s,t:0,err:0,ok:0};this.C.zera();return false;}return!this.licao;};}
  ensina(s){if(this.s.els.includes(s&3))return this.aprende(s);this.s.sim[s]=1;return()=>true;}
  *aprendeTudo(el){yield this.aprende(el);for(const s in this.s.sim)if(+s>3&&(s&3)===el&&!this.s.f['d_'+s])yield this.aprende(+s);}
  estuda(){const L=this.licao,C=this.C;L.t++;if(L.ok){if(++L.ok>24){this.licao=null;this.app.salva();C.zera();}return;}const tr=C.tr;if(tr&&tr.len>12)this.ve(tr);
    for(const o of C.fim){if(o.len<9)continue;this.ve(o,1);if(o.vivo!=null){L.ok=1;this.pega(o.p,L.s,o.nota);this.app.som?.toca('nivel');}else{L.err++;this.risco.falha(o.p);this.app.som?.toca('apaga');}}C.fim=[];}
  passo(){const V=this.V,L=this.L,m=this.eu,s=this.s;V.t+=1/30;this.risco.passo();if(this.tr){this.passagem();return;}if(V.pausa>0){V.pausa--;return;}
    if(this.conv)this.conv.passo();else if(!this.licao&&this.falta){this.aprende(this.falta-1)();this.falta=0;}const pode=!this.conv&&!this.trava&&!this.licao&&m.hp>0;if(this.licao&&!this.conv)this.estuda();const e=pode?this.comandos():N.nada();if(!pode){e.mira=m.mira;this.C.esq=0;if(!this.licao)this.C.fim=[];this.mirando=0;}
    L.quieto=this.conv||this.licao||this.trava?1:0;const ant=L.m.filter(q=>q.time===1&&q.hp>0).length,ev=L.passo([e]);V.conta(L,ev,m,this.app.som,ms=>this.app.vibra(ms));this.app.som?.fluido(L);
    for(const v of ev){if(v.t==='cai'){const q=L.m[v.i];if(q.time===1&&!q.quem){this.alma(q.vale||1,q);}if(q===m)this.morto=1;}if(v.t==='abre'&&v.id==='barra'){s.f['b_'+this.nome]=1;this.dica=null;this.app.salva();}if(v.t==='reacao'&&v.i!==0&&!s.f['r_'+v.k])s.f['r_'+v.k]=1;}
    this.el=m.el;if(this.dica==='lanca'&&ev.some(v=>v.t==='lanca'&&v.i===0)&&(this.nl=(this.nl||0)+1)>1)this.dica='segura';if(this.dica==='segura'&&m.segt>22)this.dica=null;
    if(ant&&!L.m.some(q=>q.time===1&&q.hp>0&&!q.fora)){if(this.def.inim)s.limpas[this.uid]=1;this.portas();this.app.salva();this.app.som?.toca('porta');}
    if(this.fila)this.fila=this.fila.filter(f=>{if(--f.t>0)return true;const n=G.ganha(s,f.n);this.hud=90;m.hp=Math.min(m.max,m.hp+1.5*Math.min(6,f.n));if(n){this.sobe=50;const d=m.max-m.hp;m.T=G.talentos(s);m.t=m.T[m.el];m.max=100+m.t.vida;m.hp=Math.min(m.max,m.max-d*.5);m.mfol=100+m.t.fol;V.fx.anel(m.x*E,m.y*E-6,34,[1,.85,.45],.7);this.app.som?.toca('nivel');this.app.vibra(40);this.portas();}return false;});
    if(this.hud>0&&!this.fila?.length)this.hud--;if(this.sobe>0)this.sobe--;
    if(m.hp<=0&&!this.morto)this.morto=1;if(this.morto){this.morto++;if(this.morto===70)this.cai();return;}
    this.hp=m.hp;this.mao_=m.mao;if(this.amigos)this.ajuda();
    if(this.saindo.length)this.saindo=this.saindo.filter(f=>!f());
    // cenas
    if(this.fio&&(!this.esp||this.esp())){const r=this.fio.next(this.ret);this.ret=undefined;if(r.done){this.fio=null;this.esp=null;}else this.esp=r.value;}
    if(!this.lutando&&this.fio&&!this.conv)for(const g of this.gente)if(!g.anda&&!g.rende&&!g.ajoelha&&g.hp>0)g.mira=N.angulo(m.x-g.x,m.y-g.y);
    // o que está por perto
    this.perto=null;if(pode&&!L.m.some(q=>q.time===1&&q.hp>0&&!q.fora)){let b=330;for(const g of this.gente){const d=(g.x-m.x)**2+(g.y-m.y)**2;if(this.def.papo?.[g.id]&&!this.fio&&d<b){b=d;this.perto={t:'fala',g};}}if(this.M.f){const d=(this.M.f[0]-m.x)**2+(this.M.f[1]-m.y)**2;if(d<b*.8)this.perto={t:'fogo'};}
      for(const p of this.pecas)if(p.le&&(p.x-m.x)**2+(p.y-m.y)**2<300)this.perto={t:'le',p};
      for(const p of this.pecas)if(p.bau&&!s.f['u_'+this.uid]&&(p.x-m.x)**2+(p.y-m.y)**2<260){s.f['u_'+this.uid]=1;p.n='bau1';const n=[3,6,6,9,12,12][this.and]||6;this.alma(n,p);const sb=['f1_deposito','f2_poco','f3_arsenal','f4_tumbas'].indexOf(this.nome);if(sb>=0&&s.els[sb]!=null){const q=s.els[sb]+4;s.sim[q]=1;this.falta=q+1;}V.fx.anel(p.x*E,p.y*E-6,20,[1,.86,.4],.5);this.app.som?.toca('porta');this.app.salva();}}
    // passar pela porta
    if(pode){const c=this.M.char(m.x,m.y);if('NSLO'.includes(c)&&this.def[c]&&!L.coisas.some(k=>k.porta===c&&k.vale>0)){this.tr={t:0,vai:this.def[c],de:OPOSTA[c]};return;}
      const q=this.def.porta;if(q&&!this.fio)for(const d in q)if(s.nivel<q[d]&&this.M.portas[d]&&Math.hypot(this.M.portas[d].x-m.x,this.M.portas[d].y-m.y)<24&&!this.viu('n_'+this.nome))this.fala([['voz','Ela ainda não abre. Sente que falta alma em você.']]);}
    if((this.kt=(this.kt||0)+1)%10===0)this.portas();if(this.kt%60===0)this.alcanca();}
  // inimigo que ficou onde ninguém chega volta para perto, senão a porta não abriria nunca
  alcanca(){const L=this.L,m=this.eu,l=L.m.filter(q=>q.time===1&&q.hp>0&&!q.fora);if(!l.length||m.hp<=0)return;const {d,w,h}=L.rota(m.x,m.y,0);for(const q of l){let ok=q.tipo==='brasa'||q.tipo==='lodo';const X=q.x/4|0,Y=q.y/4|0;for(let j=-3;j<=3&&!ok;j++)for(let i=-3;i<=3;i++)if(X+i>=0&&X+i<w&&Y+j>=0&&Y+j<h&&d[(Y+j)*w+X+i]>=0)ok=true;q.longe=ok?0:(q.longe||0)+1;if(q.longe<6)continue;let b=1e9,x=0,y=0;for(let c=0;c<w*h;c++){if(d[c]<0)continue;const px=(c%w)*4+2.5,py=(c/w|0)*4+2.5,a=Math.hypot(px-m.x,py-m.y);if(a<30)continue;const p=Math.hypot(px-q.x,py-q.y);if(p<b&&L.livre(px,py,q)){b=p;x=px;y=py;}}if(b<1e9){q.x=q.sx=x;q.y=q.sy=y;q.longe=0;this.V.fx.anel(x*E,y*E-6,20,[.7,.45,1],.5);}}}
  usa(){const p=this.perto;if(!p)return false;if(p.t==='le'){const s=this.s,k='bl'+this.and;if(s.f['l_'+this.uid]==null){s.f['l_'+this.uid]=(s.f[k]||0)%4;s.f[k]=(s.f[k]||0)+1;}const c=this.conv=new Conversa([[{n:'Bilhete',c:[214,190,150]},Sorteio.BILHETES[this.and][s.f['l_'+this.uid]]]],()=>{if(this.conv===c)this.conv=null;});return true;}if(p.t==='fala'){const f=this.def.papo[p.g.id];p.g.mira=N.angulo(this.eu.x-p.g.x,this.eu.y-p.g.y);this.fala([[p.g.id,f(this.s)]]);}else{this.s.fog=this.nome;this.s.limpas={};for(const k in this.s.tre)if(k[2]==='b')delete this.s.tre[k];this.tc=null;this.cura();this.app.salva();this.app.vai('fogueira');}return true;}
  // na luta final, quem você poupou aparece
  ajuda(){if(--this.amigos>0)return;this.amigos=210;const s=this.s,m=this.chefe?.m;if(!m||m.hp<=0)return;const l=[];if(s.f.bianca==='poupada')l.push(['bianca',2,'Bianca']);if(s.f.tome==='poupado')l.push(['tome',3,'Tomé']);if(s.f.corvo2==='poupado')l.push(['corvo',0,'Corvo']);l.push(['ysolda',1,'Ysolda']);const [id,el,nm]=l[(this.vez=(this.vez||0)+1)%l.length],eu=this.eu;
    if(id==='ysolda'){const v=Math.min(eu.max,eu.hp+22);eu.hp=v;this.V.fx.anel(eu.x*E,eu.y*E-6,24,[.6,1,.8],.6);this.V.diz(eu,nm,COR8[1]);this.app.som?.toca('ponto');return;}
    const lado=eu.x<m.x?-1:1;const q=this.L.entra({x:Math.max(12,Math.min(this.M.W-12,eu.x+lado*14)),y:eu.y+6,time:0,modelo:GENTE[id].modelo,fixa:GENTE[id].fixa,els:[el],hp:999});q.livre=1;q.salvo=1;q.calmo=1;let k=0;this.V.diz(q,nm,COR8[el]);this.V.fx.anel(q.x*E,q.y*E-6,18,COR[el],.4);q.ia=(L,i)=>{k++;const e=N.nada(),b=L.m[i];e.el=el;e.mira=N.angulo(m.x-b.x,m.y-b.y);if(k>12&&k<74){e.lan=k%14===0?1:0;}if(k===76)e.gir=1;if(k>104)b.fora=1;return e;};}
  cai(){const s=this.s,n=G.queda(s);G.perde(s,n);s.limpas={};this.tc=null;for(const k in s.tre)if(k[2]==='b'||!s.f['x_'+k])delete s.tre[k];this.hp=null;this.fila=null;this.hud=120;this.tr={t:0,vai:s.fog||'f1_cela',fogo:s.fog?1:0,caiu:1};}
  passagem(){const t=this.tr;t.t++;if(t.t===9){const v=t.vai;if(t.caiu&&!this.s.fog)this.entra('f1_cela',null,{});else this.entra(v,t.de,{fogo:t.fogo});this.tr=t;}if(t.t>18)this.tr=null;}
  // ---------- desenho ----------
  desenha(){const P=this.P,U=this.U,V=this.V,L=this.L,app=this.app,{W,H}=P,alt=this.conv?0:app.DECK,s=this.s;let outro=null,b=1e9;for(const q of L.m)if(q.time===1&&q.hp>0&&!q.fora&&(q.viu||q.quem)){const d=(q.x-this.eu.x)**2+(q.y-this.eu.y)**2;if(d<b){b=d;outro=q;}}V.camera(this.conv?70:alt,this.eu,outro);
    const selos={};for(const c of L.coisas)if(c.porta&&c.vale>0&&this.def[c.porta]){const q=this.def.porta&&this.def.porta[c.porta];selos[c.porta]=q&&!L.m.some(m=>m.time===1&&m.hp>0&&!m.fora)?[Math.min(q,s.nivel),q]:null;}
    V.desenha(L,{alt,eu:this.eu,gente:this.gente,pecas:this.pecas,selos,aros:!this.conv&&s.els.length>0,mira:this.mirando,som:app.som,risco:this.risco});
    if(this.orbes){const o=this.orbes,x=this.eu.x*E-P.cam[0],y=this.eu.y*E-P.cam[1]-8,g=o.t<2?o.t*o.t*2.4:9.6+(1-Math.pow(1-Math.min(1,(o.t-2)/1),2))*2.6,v=Math.min(1,o.t*1.6);for(let i=0;i<4;i++){if(o.t>2.9&&i!==o.el)continue;const r=o.t>3?Math.max(0,1-(o.t-3)*3):1;if(r<=0)continue;const a=g+i*Math.PI/2;P.carimbo('pedras',i,x+Math.cos(a)*26*v*r,y+Math.sin(a)*17*v*r,{cor:COR[i],e:1.2,m:1.1});}}
    if(this.eu.hp>0&&this.eu.hp/this.eu.max<.3&&!this.conv)this.perigo();
    U.novo();if(this.conv){this.conv.desenha(U);}else{app.deck(this.eu,this);U.botao('pausa',W-17,3+app.topo,14,14,'',{f:T.fundo,ic:'eng',icc:T.fraco});this.placas();}
    if(!this.conv)this.riscos();
    if(this.tr){const t=this.tr.t;P.apaga(t<9?t/8:(18-t)/9);}}
  riscos(){const {P,U,C,risco:Z}=this,{W,H}=P,L=this.licao;if(L){const S=Simbolos.S[L.s],a=Math.min(1,L.t/8)*(L.ok?Math.max(0,1-L.ok/14):1);U.ret(0,0,W,H,[9,5,15],.74*a);if(a>.5&&!L.ok){const cy=H*.42;U.txt(S.n,W/2,cy-46,COR8[S.el],{meio:1});if(!C.tr||C.tr.len<4)Z.guia(L.s,W/2,cy,52,Math.max(0,L.t-8)/30);else Z.marca(L.s,W/2-26,cy-26,53,COR8[S.el].map(v=>v*.35),{n:1.1});}}
    const t=C.tr;if(t&&!t.modo&&t.len>2){const el=t.vivo!=null?t.vivo&3:-1;Z.linha(t.p,el);Z.ponta(t.x,t.y,el);}Z.desenha();}
  placas(){const U=this.U,P=this.P,{W}=P,s=this.s,y=4+this.app.topo;if(this.chefe){const c=this.chefe.m,v=Math.max(0,c.hp/c.max);c.vv=c.vv==null?v:Math.max(v,c.vv-.006);U.txt(this.chefe.nome,8,y,T.claro,{liso:0});U.barra(8,y+10,W-32,c.vv,[250,226,190],{h:5});U.ret(9,y+11,Math.round((W-34)*v),3,T.mal);}
    else if(this.hud>0){const mx=G.precisa(s.nivel);U.icone('alma',6,y-2,T.alma);const b=this.sobe>0&&this.sobe%6<3;U.txt(''+s.nivel,20,y+1,b?[255,255,255]:T.ouro,{liso:0});U.barra(32,y+1,50,s.ped/mx,T.alma,{h:6});}
    const mp=this.def.trecho;if(mp&&!this.chefe){const xs=mp.salas.map(q=>q.x),ys=mp.salas.map(q=>q.y),x0=Math.min(...xs),y0=Math.min(...ys),X=6,Y=y+(this.hud>0?13:0);mp.salas.forEach((q,i)=>{const x=X+(q.x-x0)*7,w=Y+(q.y-y0)*6,v=s.vis[q.id+':'+mp.q];for(const d in q.portas){if(v&&d==='L')U.ret(x+5,w+1,2,1,[150,120,160]);if(v&&d==='S')U.ret(x+2,w+4,1,2,[150,120,160]);}if(!v&&!Object.values(q.portas).some(j=>s.vis[mp.salas[j].id+':'+mp.q]))return;U.ret(x-1,w-1,7,6,T.esc,.7);U.ret(x,w,5,4,i===this.def.sorte?T.claro:v?[128,100,140]:[60,46,70]);if(i===mp.saida&&v)U.ret(x+2,w+1,1,2,T.ouro);});}
    if(this.perto){const x=this.eu.x*E-P.cam[0],yy=this.eu.y*E-P.cam[1]-38;U.icone({fala:'balao',fogo:'fogo',le:'livro'}[this.perto.t],x-5,yy+Math.sin(this.V.t*4)*1.5,this.perto.t==='fogo'?COR8[0]:T.claro);}}
  perigo(){const {px,W,Hy}=this.P,k=.5+.5*Math.sin(this.V.t*6);for(let y=0;y<Hy;y++)for(let x=0;x<W;x++){const d=Math.min(x,W-1-x,y,Hy-1-y);if(d>7||((x+y)&1&&d>3))continue;const p=(y*W+x)*4,a=(1-d/8)*.5*k;px[p]+=(190-px[p])*a;px[p+1]*=1-a;px[p+2]*=1-a;}}
}
window.Jornada=Jornada;
})();
