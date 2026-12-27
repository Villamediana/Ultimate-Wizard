// ONLINE — telas do personagem próprio, do Infinito, do grupo, do Duelo e do ranking. O Nico não entra aqui: ele é só da história.
(function(){
'use strict';
const N=window.Nucleo,G=window.Progresso,MG=window.Mago,I=window.Infinitos,D=window.Duelos,CT=window.Conta,{T,COR8}=window.Tema,A=window.App.prototype,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,um=()=>(Math.random()*2147483647)|0;
const DUELO=0,QUA=6;/* o duelo volta depois, com o mesmo personagem */
const CH='uw_mago',CI='uw_infinito',ICO=['fogo','agua','ar','terra'],EL=['Fogo','Água','Vento','Pedra'];
const ROUPA=[null,[150,150,166],[150,96,190],[150,40,52],[70,70,86],[236,226,200]];
const b64=l=>{let t='';const u=new Uint8Array(l);for(let i=0;i<u.length;i+=8192)t+=String.fromCharCode(...u.subarray(i,i+8192));return btoa(t);},CR='uw_recorde';
const guarda=(k,v)=>{try{if(v==null)delete localStorage[k];else localStorage[k]=typeof v==='string'?v:JSON.stringify(v);}catch{}},le=k=>{try{return JSON.parse(localStorage[k]||'null');}catch{return null;}};
// campo de texto de verdade por cima do desenho: é o teclado do celular que escreve
let campo=null;const tiraCampo=()=>{if(campo){campo.remove();campo=null;}};
function poeCampo(app,x,y,w,h,val,max,op={}){tiraCampo();const cv=app.cv,r=cv.getBoundingClientRect(),e=r.width/app.W,i=campo=document.createElement('input');i.type='text';i.maxLength=max;i.value=val||'';i.autocomplete='off';i.spellcheck=false;i.setAttribute('autocapitalize',op.maius?'characters':'words');i.enterKeyHint='done';i.placeholder=op.dica||'';i.setAttribute('aria-label',op.nome||'Nome');
  i.style.cssText=`position:fixed;left:${r.left+x*e}px;top:${r.top+y*e}px;width:${w*e}px;height:${h*e}px;font:600 ${Math.max(16,h*e*.52)}px system-ui,sans-serif;letter-spacing:${op.maius?'.28em':'0'};text-align:center;color:#fff4dc;background:#1c1424;border:${Math.max(2,e*.7)}px solid #6e5078;border-radius:${e*1.5}px;outline:0;padding:0 4px;z-index:5;touch-action:auto;user-select:text;-webkit-user-select:text;box-sizing:border-box;text-transform:${op.maius?'uppercase':'none'}`;
  i.oninput=()=>{const v=op.maius?i.value.replace(/[^a-zA-Z]/g,'').toUpperCase():i.value.replace(/[^\p{L}\p{N} _.\-]/gu,'');if(v!==i.value)i.value=v;app.texto_=v;op.muda?.(v);};i.onkeydown=ev=>{ev.stopPropagation();if(ev.key==='Enter')i.blur();};i.onpointerdown=ev=>ev.stopPropagation();app.texto_=i.value;document.body.appendChild(i);return i;}
const vai0=A.vai;
Object.assign(A,{
  vai(tela,d){if(campo&&tela!=='grupo')tiraCampo();return vai0.call(this,tela,d);},
  // ---------- quem está em uso: a história guarda o Nico num lugar, o online guarda o mago em outro ----------
  entraOnline(){if(!this.s.on){this.sH=this.s;const g=le(CH);this.mago=g&&g.on?{...MG.novo(),...g}:null;if(this.mago){if(!N.TRES&&this.mago.qua)this.mago.qua=this.mago.qua.map(r=>r&&r.length>2?r.slice(0,2):r);this.mago.cfg=this.sH.cfg;this.s=this.mago;}this.JnH=this.Jn;this.Jn=null;}this.rede=this.rede||new window.Rede(m=>this.daRede(m));if(this.s.on)this.rede.liga(()=>MG.ficha(this.s));this.vai(this.s.on?'online':'chegada');},
  saiOnline(){this.rede?.desliga();this.grupo=null;if(this.sH){this.sH.cfg=this.s.cfg;this.s=this.sH;this.sH=null;}this.Jn=this.JnH||null;this.JnH=null;this.saiu=1;this.salva();this.vai('titulo');},
  noOnline(){return!!this.s.on;},
  poeCampo_(x,y,w,h,val,max,dica,muda){poeCampo(this,x,y,w,h,val,max,{dica,muda});},
  tiraCampo_(){tiraCampo();},
  // símbolo novo entra sozinho no quadro se ainda tiver lugar
  noQuadro(i){const q=this.s.qua=this.s.qua||[];if(q.some(r=>r&&r.length===1&&r[0]===i))return;for(let k=0;k<QUA;k++)if(!q[k]){q[k]=[i];return;}},
  retrato(f,x,y,e=2,vira=0){const mo=8+(f.cara|0),el=f.casa,S=window.Arte.a.s['mago'+mo+'_'+el];if(!S)return;const [k,esp]=window.Arte.lado(vira?N.DX[vira&63]:0,vira?N.DY[vira&63]:1),q=S.f[k*31+23+((this.t/10|0)&3)],V=256+(f.cor?3+f.cor:el)*32-224,P=this.P,U=this.U;for(let j=0;j<q.h;j++)for(let i=0;i<q.w;i++){let a=q.a[j*q.w+i];if(!a)continue;if(a>=224)a+=V;const c=P.cor(a),l=(1+(q.k[j*q.w+i]&7)/9)*1.05,u=esp?S.w-1-(q.x+i):q.x+i;U.ret(x+(u-S.w/2)*e,y+(q.y+j-S.pe)*e,e,e,c.map(v=>Math.min(255,v*255*l)));}},
  chao_(x,y){const U=this.U;for(let j=-6;j<=7;j++)for(let i=-22;i<=22;i++){const d=(i/22)**2+((j>1?j-1:j)/6)**2;if(d<=1)U.ret(x+i,y+j,1,1,j>1&&(i/22)**2+(j/6)**2>1?[36,27,44]:d>.8?[96,78,106]:[72,56,80]);}},
  fundoO(){const P=this.P,{W,H}=this,t=this.t/30;P.Hy=H;P.alt=0;P.cam=[0,0];P.chapado([14,9,21]);for(let i=0;i<46;i++){const x=(i*37+Math.sin(t*.3+i)*4)%W,y=((i*53-t*(3+i%4))%H+H)%H;P.ponto(x|0,y|0,[.34,.24,.44],.5+.4*Math.sin(t*2+i));}this.U.novo();},
  sinal_(y){const r=this.rede,on=r&&r.on;this.U.ret(this.W-9,y+4,5,5,T.esc);this.U.ret(this.W-8,y+5,3,3,on?T.bom:[110,80,96]);},
  // ---------- casa ----------
  ini_online(){this.Jn=this.Jn?.online?null:this.Jn;this.saiu=1;this.rede?.on&&this.rede.manda({t:'ficha',ficha:MG.ficha(this.s)});},
  passa_online(){},
  des_online(){const U=this.U,{W,H}=this,s=this.s,y0=this.topo+4,q=MG.talentos(s)[0],o=this.nuvem||{};this.fundoO();this.volta_(y0);U.txt(s.nome,W/2,y0+2,T.claro,{meio:1});this.sinal_(y0);const cy=y0+76;this.chao_(W/2,cy);this.retrato(s,W/2,cy+2,2);
    U.txt('Nível '+s.nivel,6,y0+22,T.ouro);U.icone('alma',W-31,y0+19,s.pts?T.ouro:T.fraco);U.txt(''+s.pts,W-18,y0+20,s.pts?T.ouro:T.fraco);U.barra(6,y0+33,34,cl(s.ped/MG.precisa(s.nivel)),T.alma,{h:5});
    const po=''+Math.round(100*q.dano),vi=''+(100+q.vida);U.txt('Poder',6,cy-18,T.fraco);U.txt(po,6,cy-9,[255,132,84]);U.txt('Vida',W-6-U.larg('Vida'),cy-18,T.fraco);U.txt(vi,W-6-U.larg(vi),cy-9,[140,230,150]);
    let y=cy+15;const g=le(CI),linha=(id,n,h,c)=>{U.botao(id,6,y,W-12,20,'');U.txt(n,13,y+6,T.claro);U.txt(h,W-13-U.larg(h),y+6,c);y+=23;};linha('sozinho','Sozinho',g&&g.ini?'Horda '+g.ini.horda:s.melhor?'Recorde '+s.melhor:'',g?T.ouro:T.fraco);linha('amigos','Com amigos','',T.ouro);if(DUELO)linha('duelo','Duelo',o.pontos!=null?o.pontos+' pts':'',T.ouro);y+=2;
    const l=[['arvore','Magias'],['corpo','Corpo'],['quadro','Quadro'],['ranking','Ranking']];l.forEach(([id,n],i)=>{const x=6+(i&1)*55,Y=y+(i>>1)*25,ap=U.aperta===id?1:0,w=53;U.painel(x,Y+ap,w,22,{b:T.borda,f:ap?[70,44,40]:T.fundo2});if(i===0)this.Z().marca(s.casa,x+4,Y+5+ap,11,COR8[s.casa]);else if(i===2)this.Z().marca(4+s.casa,x+4,Y+5+ap,11,[230,200,176]);else U.icone(i===1?'corpo':'caveira',x+4,Y+5+ap,i===1?[230,200,176]:T.ouro);U.txt(n,x+18,Y+7+ap,T.claro);if(i<2&&s.pts>0)U.ret(x+w-6,Y+3,3,3,T.ouro);U.toca(id,x,Y,w,24);});void H;},
  // ---------- quadro: o que a pessoa quer lembrar enquanto luta. seis lugares, com um ou dois símbolos cada (três, se N.TRES). os dois de baixo desviam do botão de esquiva ----------
  lugar_(i){const can=this.s.cfg.canhoto;return i<4?[2+(i&1)*31,2+(i>>1)*14]:[can?33:2,2+(i-2)*14];},
  quadro_(x,y,l,vivo,m,k,sel=-1){const Z=this.Z(),na=m&&m.mao?[m.mao.s,m.mao.s2,m.mao.s3].filter(v=>v!=null):[];for(let i=0;i<QUA;i++){const [dx,dy]=this.lugar_(i),X=x+dx,Y=y+dy,r=l[i],on=r&&na.length>0&&na.length===r.length&&na.every(v=>r.includes(v))||r&&r.length===1&&r[0]===vivo;if(sel>=0||on)this.U.ret(X,Y,30,12,on?[70,52,40]:i===sel?[74,52,92]:[26,19,34]);if(!r)continue;r.forEach((c,q)=>{const el=c&3,a=on?1:sel>=0?.95:k;Z.marca(c,X+1+q*9.5,Y+2,8,COR8[el].map((v,z)=>v*a+[34,26,44][z]*(1-a)),{sulco:on?null:[14,9,20]});});}},
  ini_quadro(){const s=this.s;s.qua=s.qua||[];this.qs=this.qs??0;this.rolaA=0;},
  passa_quadro(){},
  des_quadro(){const U=this.U,{W,H}=this,s=this.s,y0=this.topo+4,Z=this.Z(),r=s.qua[this.qs]||[];this.fundoO();this.volta_(y0);U.txt('Quadro',W/2,y0+2,T.claro,{meio:1});const px=W/2-32,py=y0+20;U.painel(px-3,py-3,70,62,{b:T.borda,f:[34,26,44]});this.quadro_(px,py,s.qua,-1,null,1,this.qs);for(let i=0;i<QUA;i++){const [dx,dy]=this.lugar_(i);U.toca('lugar:'+i,px+dx,py+dy-1,30,14);}
    // o que está no lugar escolhido
    let y=py+64;const nome=r.length>2?N.trioNome(...r):r.length>1?N.FUSOES[N.chaveFusao(r[0],r[1])].n:r.length?window.Simbolos.S[r[0]].n:'';U.painel(4,y,W-8,43,{b:r.length?T.ouro:T.borda});if(r.length){r.forEach((c,q)=>Z.marca(c,8+q*13,y+4,11,COR8[c&3]));U.txt(nome,8,y+17,T.claro);const tx=r.length>2?(N.especial(...r)||{x:N.TERCEIRO[r[2]][0]}).x:r.length>1?N.FUSOES[N.chaveFusao(r[0],r[1])].x:window.Magias.MAG[r[0]][0].x;U.quebra(tx+'.',W-18).slice(0,2).forEach((l,q)=>U.txt(l,8,y+26+q*8,T.fraco));U.botao('limpaQ',W-21,y+3,14,12,'x',{c:T.mal});}
    // os símbolos que ele sabe
    y+=47;const sabe=Object.keys(s.sim).map(Number).filter(i=>i<16).sort((a,b)=>(a&3)-(b&3)||a-b),cw=(W-10)/6|0;sabe.forEach((i,q)=>{const x=5+(q%6)*cw,Y=y+(q/6|0)*19,on=r.includes(i),ap=U.aperta==='poeQ:'+i?1:0;if(Y>H-16)return;if(Y>H-17)return;U.painel(x,Y+ap,cw-2,17,{b:on?COR8[i&3]:[56,42,64],f:on?COR8[i&3].map(v=>v*.25+12):[22,15,29]});Z.marca(i,x+(cw-13)/2,Y+4+ap,11,on||r.length<(N.TRES?3:2)?COR8[i&3]:COR8[i&3].map(v=>v*.45));U.toca('poeQ:'+i,x,Y,cw-2,19);});},
  // corpo sem limite: o que é agora, o que vira e quanto custa
  fichaOn(h,y){const U=this.U,{W,H}=this,s=this.s,r=s.hab[h.id]||0,c=MG.custoHab(r),pode=s.pts>=c;
    U.ret(0,y-1,W,H-y+1,[14,9,21]);U.painel(2,y,W-4,82,{b:r>G.F1?T.ouro:T.borda});U.icone(h.ic,7,y+5,r?T.ouro:[222,198,168]);U.txt(h.n[0],22,y+6,T.claro);U.txt(''+r,W-9-U.larg(''+r),y+6,T.ouro);this.medidas(h.id,y+20);
    const f=r-G.F1,k=cl(f,0,5);if(f>0){U.icone(h.ic,7,y+42,T.ouro);U.txt(h.lv[k-1],21,y+45,[255,214,130]);}else{U.icone('cad',7,y+43,[110,90,122]);U.txt(h.n[1],21,y+45,T.fraco);U.txt(''+(G.F1+1),W-14,y+45,T.fraco);}const by=y+59;U.botao('mais:'+h.id,7,by,W-14,17,'',{pri:pode,des:!pode});const ap=U.aperta==='mais:'+h.id?1:0,tx='Melhorar',lw=U.larg(tx)+18+U.larg(''+c),x=Math.round((W-lw)/2);U.txt(tx,x,by+4+ap,pode?T.claro:T.fraco);U.icone('alma',x+U.larg(tx)+4,by+3+ap,pode?T.ouro:T.fraco);U.txt(''+c,x+U.larg(tx)+17,by+4+ap,pode?T.ouro:T.fraco);},
  // menu no meio da partida: magias, corpo e as bênçãos que ele já tem
  perfilOn(){const U=this.U,{W,H}=this,s=this.s,y0=this.topo+4,Q=this.Jn;this.fundoO();this.volta_(y0);U.txt(s.nome,W/2,y0+2,T.claro,{meio:1});U.txt('Nível '+s.nivel,6,y0+22,T.ouro);U.icone('alma',W-31,y0+19,s.pts?T.ouro:T.fraco);U.txt(''+s.pts,W-18,y0+20,s.pts?T.ouro:T.fraco);U.barra(6,y0+33,W-12,cl(s.ped/MG.precisa(s.nivel)),T.alma,{h:5});let y=y0+44;[['arvore','Magias'],['corpo','Corpo'],['quadro','Quadro']].forEach(([id,n],i)=>{const x=6+i*36.5|0,ap=U.aperta===id?1:0;U.painel(x,y+ap,35,34,{b:T.borda,f:ap?[70,44,40]:T.fundo2});if(i!==1)this.Z().marca(i?4+s.casa:s.casa,x+11,y+4+ap,13,i?[230,200,176]:COR8[s.casa]);else U.icone('corpo',x+12,y+6+ap,[230,200,176]);U.txt(n,x+18,y+22+ap,T.claro,{meio:1});U.toca(id,x,y,35,36);});y+=42;
    const b=Q&&Q.modo==='infinito'?Q.ini.jog[Q.k].bon:{},l=Object.keys(b);if(l.length){U.txt('Bênçãos',6,y,T.fraco);y+=11;const cab=Math.floor((H-y-4)/11);l.sort((p,q)=>MG.BENCAO[q].r-MG.BENCAO[p].r).slice(0,cab).forEach(id=>{const B=MG.BENCAO[id];U.txt(B.n,8,y,CT.CORR[B.r]);if(b[id]>1)U.txt('x'+b[id],W-8-U.larg('x'+b[id]),y,T.ouro);y+=11;});}},
  // ---------- Infinito: sozinho ou em grupo ----------
  ini_infinito(){this.gI=le(CI);},
  passa_infinito(){},
  des_infinito(){const U=this.U,{W}=this,s=this.s,y0=this.topo+4,g=this.gI,on=this.rede?.on;this.fundoO();this.volta_(y0);U.txt(this.modoI?'Com amigos':'Sozinho',W/2,y0+2,T.claro,{meio:1});let y=y0+34;if(!this.modoI){if(s.melhor){U.txt('Recorde',W/2,y,T.fraco,{meio:1});this.P.texto('Horda '+s.melhor,W/2,y+10,[255,226,150],{meio:1});y+=38;}U.botao('segueI',10,y,W-20,21,'Continuar na horda '+g?.ini?.horda,{pri:1});U.botao('novaI:1',10,y+27,W-20,18,this.certeza?'Certeza?':'Começar de novo',{c:this.certeza?T.mal:undefined});return;}
    this.sinal_(y0);U.botao('salaCria',10,y,W-20,21,'Criar sala',{pri:on,des:!on});U.botao('salaTem',10,y+27,W-20,21,'Entrar numa sala',{des:!on});if(!on)U.txt(this.rede?.falta||'Conectando',W/2,y+58,T.fraco,{meio:1});},
  ini_grupo(){this.campo_=0;},
  passa_grupo(){},
  des_grupo(){const U=this.U,{W,H}=this,y0=this.topo+4,g=this.grupo;this.fundoO();this.volta_(y0);U.txt('Grupo',W/2,y0+2,T.claro,{meio:1});this.sinal_(y0);
    if(!g){if(!this.campo_&&this.tt>2){this.campo_=1;poeCampo(this,24,y0+54,W-48,22,'',4,{maius:1,dica:'ABCD',nome:'Código da sala',muda:v=>{if(v.length===4){this.rede?.manda({t:'salaEntra',codigo:v});campo?.blur();}}});}U.txt('Código',W/2,y0+40,T.fraco,{meio:1});if(this.aviso_)U.txt(this.aviso_,W/2,y0+86,T.mal,{meio:1});return;}
    this.P.texto(g.codigo.split('').join(' '),W/2,y0+24,[255,226,150],{meio:1});let y=y0+46;for(let i=0;i<4;i++){const j=g.jog[i];U.painel(6,y,W-12,30,{b:j?(j.on?COR8[j.casa]:[80,62,90]):[46,34,52],f:[20,14,27]});if(j){this.retrato(j,20,y+27,1);U.txt(j.nome,34,y+6,j.on?T.claro:T.fraco);U.txt('Nível '+j.nivel,34,y+17,T.ouro);if(j.id===g.dono)U.ret(W-13,y+5,3,3,T.ouro);}y+=33;}
    const eu=this.rede.eu.id===g.dono;y=Math.min(y+3,H-24);if(eu)U.botao('comecaG:1',6,y,W-12,19,'Começar',{pri:1});else U.txt('Esperando começar',W/2,y+5,T.fraco,{meio:1});if(this.aviso_)U.txt(this.aviso_,W/2,y0+38,T.mal,{meio:1});},
  // ---------- Duelo ----------
  ini_duelo(){this.busca=0;this.rede?.on&&this.rede.manda({t:'ficha',ficha:MG.ficha(this.s)});},
  passa_duelo(){if(this.busca)this.busca++;},
  des_duelo(){const U=this.U,{W,H}=this,y0=this.topo+4,o=this.nuvem||{},on=this.rede?.on,s=this.s;this.fundoO();this.volta_(y0);U.txt('Duelo',W/2,y0+2,T.claro,{meio:1});this.sinal_(y0);U.txt('Pontos',W/2,y0+26,T.fraco,{meio:1});this.P.texto(o.pontos!=null?''+o.pontos:'-',W/2,y0+36,[255,226,150],{meio:1});if(o.pos)U.txt('Posição '+o.pos,W/2,y0+56,T.claro,{meio:1});const cy=y0+128;this.chao_(W/2,cy);if(this.busca){const t=this.busca/30;for(let i=0;i<24;i++){const a=i/24*6.283+t*3;U.ret(Math.round(W/2+Math.cos(a)*34),Math.round(cy-20+Math.sin(a)*22),i%4?1:2,i%4?1:2,COR8[s.casa],.3+.7*(((i/24+t*.5)%1)));}}this.retrato(s,W/2,cy+2,2);
    const y=Math.min(H-28,cy+22);if(this.busca){U.txt('Procurando '+Math.floor(this.busca/30),W/2,y-8,T.fraco,{meio:1});U.botao('paraBusca',24,y+4,W-48,18,'Cancelar');}else{U.botao('buscar',14,y,W-28,21,'Procurar luta',{pri:on,des:!on});if(!on){U.txt(this.rede?.falta||'Conectando',W/2,y-10,T.fraco,{meio:1});}}},
  // ---------- ranking ----------
  ini_ranking(){this.rk=null;this.abaR=DUELO?this.abaR||0:1;this.rolaA=0;this.rede?.manda({t:'ranking'});},
  passa_ranking(){if(!this.rk&&this.tt%60===0)this.rede?.manda({t:'ranking'});},
  des_ranking(){const U=this.U,{W,H}=this,y0=this.topo+4;this.fundoO();const l=this.rk?(this.abaR?this.rk.horda:this.rk.duelo):null,top=y0+(DUELO?38:22);if(l){this.rolaAM=Math.max(0,l.length*17-(H-top-4));this.rolaA=cl(this.rolaA||0,0,this.rolaAM);l.forEach((r,i)=>{const y=top+i*17-this.rolaA;if(y<top-17||y>H)return;U.ret(4,y,W-8,15,r.eu?[58,40,26]:i%2?[20,14,27]:[25,18,33]);const n=''+(i+1);U.txt(n,17-U.larg(n),y+4,i<3?T.ouro:T.fraco);U.ret(21,y+4,3,7,COR8[r.casa]);U.txt(r.nome,27,y+4,r.eu?T.ouro:T.claro);const v=''+(this.abaR?r.horda:r.pontos);U.txt(v,W-8-U.larg(v),y+4,T.ouro);});if(!l.length)U.txt('Ninguém ainda',W/2,top+30,T.fraco,{meio:1});}else U.txt(this.rede?.on?'...':this.rede?.falta||'Conectando',W/2,top+30,T.fraco,{meio:1});
    U.ret(0,0,W,top-1,[14,9,21]);this.volta_(y0);U.txt('Ranking',W/2,y0+2,T.claro,{meio:1});if(DUELO)for(const [i,n] of [[0,'Duelo'],[1,'Cooperativo']]){const x=6+i*55,on=this.abaR===i;U.txt(n,x+26,y0+22,on?T.ouro:T.fraco,{meio:1});if(on)U.ret(x+8,y0+32,36,1,T.ouro);U.toca('abaR:'+i,x,y0+16,53,20);}},
  // ---------- fim de partida ----------
  passa_fim(){},
  des_fim(){const U=this.U,{W,H}=this,f=this.fim_,s=this.s;this.fundoO();const u=cl(this.tt/16),y=H*.16|0;
    if(f.modo==='infinito'){U.txt(f.novo?'Novo recorde':'Você chegou à',W/2,y,f.novo?T.ouro:T.fraco,{meio:1});this.P.texto('Horda '+f.h,W/2,y+13,[255,226,150],{meio:1});}else{const g=f.r;this.P.texto(!g?'...':g.nulo?'Não contou':g.empate?'Empate':g.ganhou?'Vitória':'Derrota',W/2,y+4,!g||g.empate||g.nulo?[230,214,240]:g.ganhou?[255,226,150]:[230,120,110],{meio:1});if(g){const d=(g.delta>0?'+':'')+g.delta;U.txt(g.empate||g.nulo?'':d,W/2,y+26,g.delta>0?T.bom:T.mal,{meio:1});}}
    const cy=y+92;this.chao_(W/2,cy);this.retrato(s,W/2,cy+2,2);let yy=cy+18;if(f.modo==='infinito'){U.icone('alma',W/2-22,yy-2,T.alma);U.txt('+'+Math.round(f.alma*u),W/2-8,yy,T.alma);yy+=13;U.txt('Nível '+s.nivel,W/2,yy,T.ouro,{meio:1});U.barra(20,yy+11,W-40,cl(s.ped/MG.precisa(s.nivel)),T.alma,{h:6});yy+=24;}else if(f.r){U.txt(f.r.pontos+(f.r.pontos===1?' ponto':' pontos'),W/2,yy,T.ouro,{meio:1});U.txt('Posição '+f.r.pos,W/2,yy+11,T.claro,{meio:1});yy+=26;}
    if(this.tt>14){const y1=Math.min(yy+4,H-46);if(f.modo==='infinito'){if(!f.grupo)U.botao('novaI:1',14,y1,W-28,19,'De novo',{pri:1});else if(this.grupo)U.botao('aoGrupo',14,y1,W-28,19,'De novo',{pri:1});}else U.botao('duelo',14,y1,W-28,19,'Outra luta',{pri:1});U.botao('casa',14,y1+23,W-28,17,s.pts>0?'Usar '+s.pts+(s.pts===1?' ponto':' pontos'):'Voltar');}},
  // ---------- começar, passar de horda, acabar ----------
  comecaI(ini){guarda(CI,{ini});this.abrePartida('infinito',ini,0,null);},
  abrePartida(modo,ini,eu,rede){this.Jn=new window.Partida(this,modo,ini,eu,rede);this.saiu=0;this.vai('jogo');},
  // acabou a horda: sozinho segue na hora; em grupo manda a folha e espera a do servidor
  proximaHorda(Q){const f=Q.S.proxima({[Q.ini.jog[Q.k].id]:MG.ficha(this.s)});if(!Q.rede){this.recorde_(Q);guarda(CI,{ini:f});Q.abre(f);return;}this.rede.manda({t:'ficha',ficha:MG.ficha(this.s)});const g=JSON.parse(JSON.stringify(f));for(const j of g.jog)j.ficha=null;this.rede.manda({t:'folha',trecho:Q.trecho,soma:Q.S.soma(),folha:g});},
  // horda vencida sozinho que passa do recorde no servidor: guarda a fita e manda quando der
  recorde_(Q){const h=Q.S.h,g=le(CR);if(h<=(this.nuvem?.horda||0)||g&&g.h>=h)return;guarda(CR,{h,m:{t:'solo',ini:Q.ini,fita:b64(Q.fitaS)}});this.mandaRecorde();},
  mandaRecorde(){const g=le(CR);if(!g)return;if(g.h<=(this.nuvem?.horda||0))guarda(CR,null);else this.rede?.on&&this.rede.manda(g.m);},
  fimInfinito(Q){const s=this.s,h=Q.S.h;this.fim_={modo:'infinito',h,alma:Q.ganho,novo:h-1>Q.antes_,grupo:!!Q.rede};if(!Q.rede)guarda(CI,null);else this.rede.manda({t:'folha',trecho:Q.trecho,soma:Q.S.soma(),fim:1});this.salva();Q.acabou=1;setTimeout(()=>{if(this.Jn===Q){this.Jn=null;this.vai('fim');}},900);this.som?.toca('apaga');},
  proximaRodada(Q){const f=Q.S.proxima();if(!Q.rede){Q.fitas.push(Q.fita_);Q.fita_=[];Q.abre(f);return;}this.rede.manda({t:'rodada',trecho:Q.trecho,soma:Q.S.soma(),ini:{placar:f.placar}});},
  fimDuelo(Q){Q.acabou=1;this.fim_={modo:'duelo',r:null};if(!Q.rede){Q.fitas.push(Q.fita_);this.devo={t:'roboFim',fitas:Q.fitas.map(b64)};if(this.rede.manda(this.devo))this.devo=null;}else this.rede.manda({t:'rodada',trecho:Q.trecho,soma:Q.S.soma(),fim:1,venc:Q.S.vencedor,ini:{placar:Q.S.placar}});setTimeout(()=>{if(this.Jn===Q){this.Jn=null;this.vai('fim');}},700);},
  // ---------- o que chega do servidor ----------
  daRede(m){const Q=this.Jn&&this.Jn.online?this.Jn:null;
    if(m.t==='estado'){if(!m.on){if(this.tela==='grupo')this.grupo=null;this.busca=0;}else if(this.devo&&this.rede.manda(this.devo))this.devo=null;return;}
    if(m.t==='oi'){this.nuvem={pontos:m.pontos,pos:m.pos,horda:m.horda|0};this.mandaRecorde();if(m.horda>(this.s.melhor||0))this.s.melhor=m.horda;if(Q&&Q.rede&&!m.naSala){this.Jn=null;this.vai('online');}return;}
    if(m.t==='erro'){this.aviso_=m.m;setTimeout(()=>{if(this.aviso_===m.m)this.aviso_='';},2600);return;}
    if(m.t==='sala'){this.grupo=m;this.aviso_='';if(['infinito','grupo'].includes(this.tela)){tiraCampo();if(this.tela!=='grupo')this.vai('grupo');}return;}
    if(m.t==='partida'){tiraCampo();this.busca=0;this.pausado=0;if(Q&&Q.rede&&Q.modo===m.modo&&Q.ini.semente===m.ini.semente&&!m.volta){Q.trecho=m.trecho;Q.abre(m.ini);}else{this.abrePartida(m.modo,m.ini,m.eu,this.rede);this.Jn.trecho=m.trecho;if(m.volta)this.Jn.versus=0;}this.rede.manda({t:'pronto',trecho:m.trecho});return;}
    if(m.t==='robo'){this.busca=0;this.abrePartida('duelo',m.ini,0,null);const K=this.Jn;K.fitas=[];K.fita_=[];return;}
    if(m.t==='pausa'){this.pausado=m.on;if(Q)Q.faixa=m.on?{t:1e9,n:'Pausa',c:[230,214,240]}:null;return;}
    if((m.t==='caiu'||m.t==='voltou'||m.t==='saiu')&&Q){Q.faixa={t:50,n:m.nome+(m.t==='voltou'?' voltou':m.t==='caiu'?' caiu':' saiu'),c:T.claro};return;}
    if(m.t==='solo'){const g=le(CR);this.nuvem={...this.nuvem,horda:m.horda|0};if(g&&g.h<=Math.max(m.h|0,m.horda|0))guarda(CR,null);return;}
    if(m.t==='fechou'){this.grupo=null;this.pausado=0;if(Q&&Q.rede){this.Jn=null;this.vai('online');}else if(this.tela==='grupo')this.vai('infinito');return;}
    if(m.t==='dueloFim'){this.nuvem={...this.nuvem,pontos:m.pontos,pos:m.pos};this.som?.toca(m.ganhou?'nivel':'apaga');if(Q&&Q.modo==='duelo'){Q.acabou=1;this.Jn=null;this.fim_={modo:'duelo',r:m};this.vai('fim');}else if(this.fim_&&this.fim_.modo==='duelo')this.fim_.r=m;return;}
    if(m.t==='ranking'){this.rk=m;this.nuvem={...this.nuvem,pontos:m.pontos,pos:m.pos};return;}
    if(m.t==='fimSala')return;},
  // ---------- toques ----------
  clicaOnline(a,b){const s=this.s,r=this.rede;
    if(this.tela==='chegada'){this.clicaChegada(a,b);return true;}if(a==='online'){this.entraOnline();return true;}if(!['online','infinito','grupo','duelo','ranking','fim','quadro','arvore','corpo','jogo','perfil','pausa'].includes(this.tela))return false;
    if(!s.on)return false;if(a==='bencao'){const Q=this.Jn;if(Q&&Q.oferta&&Q.escolhi==null){Q.escolhi=+b;this.som?.toca('ponto');this.vibra(20);}return true;}
    if(a==='aoGrupo'){this.vai(this.grupo?'grupo':'infinito');return true;}if(a==='casa'){if(this.grupo){r.manda({t:'salaSai'});this.grupo=null;}this.vai('online');return true;}if(a==='sozinho'){this.certeza=0;this.modoI=0;if(le(CI)?.ini)this.vai('infinito');else this.comecaI(I.comeca(um(),[{id:'eu',ficha:MG.ficha(s)}],1));return true;}if(a==='amigos'){this.modoI=1;this.vai('infinito');return true;}if(a==='quadro'){this.vai('quadro',{de:this.tela});return true;}if(a==='lugar'){this.qs=+b;return true;}if(a==='limpaQ'){s.qua[this.qs]=null;this.salva();return true;}if(a==='poeQ'){const r=(s.qua[this.qs]||[]).slice(),i=r.indexOf(+b);if(i>=0)r.splice(i,1);else if(r.length<(N.TRES?3:2))r.push(+b);else return true;for(let q=0;q<this.qs;q++)s.qua[q]=s.qua[q]||null;s.qua[this.qs]=r.length?r:null;this.som?.toca('ponto');this.salva();return true;}if(a==='duelo'){this.vai('duelo');return true;}if(a==='ranking'){this.vai('ranking');return true;}if(a==='abaR'){this.abaR=+b;this.rolaA=0;return true;}
    if(a==='segueI'){const g=le(CI);if(g&&g.ini){g.ini.jog[0].ficha=MG.ficha(s);this.comecaI(g.ini);}return true;}if(a==='novaI'){const h=+b;if(this.tela==='infinito'&&!this.modoI&&le(CI)&&this.certeza!==h){this.certeza=h;return true;}this.certeza=0;this.comecaI(I.comeca(um(),[{id:'eu',ficha:MG.ficha(s)}],h));return true;}
    if(a==='salaCria'){r.manda({t:'ficha',ficha:MG.ficha(s)});r.manda({t:'salaCria'});return true;}if(a==='salaTem'){this.grupo=null;r.manda({t:'ficha',ficha:MG.ficha(s)});this.vai('grupo');return true;}if(a==='comecaG'){r.manda({t:'comeca',horda:+b});return true;}
    if(a==='buscar'){if(r.manda({t:'duelo',on:1}))this.busca=1;return true;}if(a==='paraBusca'){r.manda({t:'duelo',on:0});this.busca=0;return true;}
    if(a==='aprende'){if(MG.aprende(s,+b)){this.noQuadro(+b);this.salva();this.som?.toca('nivel');this.vibra(40);this.brilho={k:+b,n:1,t:26,f:1};this.sel=this.prox_(+b);}return true;}
    if(a==='pausa'&&this.tela==='jogo'){const Q=this.Jn;if(Q.rede&&Q.modo==='infinito'&&!this.pausado)r.manda({t:'pausa',on:1});this.vai('pausa',{de:'jogo'});return true;}
    if(a==='titulo'){this.larga();return true;}
    if(a==='volta'){const t=this.tela,d=this.d.de;if(t==='online')this.saiOnline();else if(t==='grupo'){if(this.grupo)r.manda({t:'salaSai'});this.grupo=null;this.vai('infinito');}else if(t==='duelo'){if(this.busca)r.manda({t:'duelo',on:0});this.vai('online');}else if(t==='infinito'||t==='ranking'||t==='fim')this.vai('online');else if(t==='pausa'){if(this.pausado)r.manda({t:'pausa',on:0});this.vai('jogo');}else if(d==='perfil')this.vai('perfil',{de:'jogo'});else if(d==='jogo')this.vai('jogo');else this.vai('online');return true;}
    if(a==='arvore'||a==='corpo'){this.vai(a,{de:this.tela});return true;}return false;},
  // sair de uma partida no meio: sozinho fica guardada na horda em que está; em grupo não tem volta; no duelo é derrota
  larga(){const Q=this.Jn;this.Jn=null;if(Q&&Q.online&&!Q.acabou){if(Q.rede)this.rede.manda({t:'salaSai'});else if(Q.modo==='duelo')this.rede.manda({t:'desiste'});}this.grupo=null;this.pausado=0;this.vai('online');},
});
})();
