// ONLINE — telas do personagem próprio, do Infinito, do grupo, do Duelo e do ranking. O Nico não entra aqui: ele é só da história.
(function(){
'use strict';
const N=window.Nucleo,G=window.Progresso,MG=window.Mago,I=window.Infinitos,D=window.Duelos,CT=window.Conta,{T,COR8}=window.Tema,A=window.App.prototype,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,um=()=>(Math.random()*2147483647)|0;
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
  vai(tela,d){if(campo&&!['criar','grupo'].includes(tela))tiraCampo();return vai0.call(this,tela,d);},
  // ---------- quem está em uso: a história guarda o Nico num lugar, o online guarda o mago em outro ----------
  entraOnline(){if(!this.s.on){this.sH=this.s;const g=le(CH);this.mago=g&&g.on?{...MG.novo(),...g}:null;if(this.mago){this.mago.cfg=this.sH.cfg;this.s=this.mago;}this.JnH=this.Jn;this.Jn=null;}this.rede=this.rede||new window.Rede(m=>this.daRede(m));if(this.s.on)this.rede.liga(()=>MG.ficha(this.s));this.vai(this.s.on?'online':'criar');},
  saiOnline(){this.rede?.desliga();this.grupo=null;if(this.sH){this.sH.cfg=this.s.cfg;this.s=this.sH;this.sH=null;}this.Jn=this.JnH||null;this.JnH=null;this.saiu=1;this.salva();this.vai('titulo');},
  noOnline(){return!!this.s.on;},
  retrato(f,x,y,e=2,vira=0){const mo=1+(f.cara|0),el=f.casa,S=window.Arte.a.s['mago'+mo+'_'+el];if(!S)return;const [k,esp]=window.Arte.lado(vira?N.DX[vira&63]:0,vira?N.DY[vira&63]:1),q=S.f[k*31+23+((this.t/10|0)&3)],V=256+(f.cor?3+f.cor:el)*32-224,P=this.P,U=this.U;for(let j=0;j<q.h;j++)for(let i=0;i<q.w;i++){let a=q.a[j*q.w+i];if(!a)continue;if(a>=224)a+=V;const c=P.cor(a),l=(1+(q.k[j*q.w+i]&7)/9)*1.05,u=esp?S.w-1-(q.x+i):q.x+i;U.ret(x+(u-S.w/2)*e,y+(q.y+j-S.pe)*e,e,e,c.map(v=>Math.min(255,v*255*l)));}},
  chao_(x,y){const U=this.U;for(let j=-6;j<=7;j++)for(let i=-22;i<=22;i++){const d=(i/22)**2+((j>1?j-1:j)/6)**2;if(d<=1)U.ret(x+i,y+j,1,1,j>1&&(i/22)**2+(j/6)**2>1?[36,27,44]:d>.8?[96,78,106]:[72,56,80]);}},
  fundoO(){const P=this.P,{W,H}=this,t=this.t/30;P.Hy=H;P.alt=0;P.cam=[0,0];P.chapado([14,9,21]);for(let i=0;i<46;i++){const x=(i*37+Math.sin(t*.3+i)*4)%W,y=((i*53-t*(3+i%4))%H+H)%H;P.ponto(x|0,y|0,[.34,.24,.44],.5+.4*Math.sin(t*2+i));}this.U.novo();},
  sinal_(y){const r=this.rede,on=r&&r.on;this.U.ret(this.W-9,y+4,5,5,T.esc);this.U.ret(this.W-8,y+5,3,3,on?T.bom:[110,80,96]);},
  // ---------- criar o mago ----------
  ini_criar(){this.nv_=this.nv_||{nome:'',el:0,cara:0,cor:0};this.campo_=0;},
  passa_criar(){},
  des_criar(){const U=this.U,{W,H}=this,n=this.nv_,y0=this.topo+4;this.fundoO();this.volta_(y0);U.txt('Novo mago',W/2,y0+2,T.claro,{meio:1});const bx=H<230?0:12;if(!this.campo_&&this.tt>2){this.campo_=1;poeCampo(this,14,y0+20,W-28,17,n.nome,12,{dica:'Nome',muda:v=>n.nome=v});}const cy=y0+98+bx;this.chao_(W/2,cy);this.retrato({casa:n.el,cara:n.cara,cor:n.cor},W/2,cy+2,2);for(const [d,x] of [[-1,12],[1,W-12]]){U.toca('cara:'+d,x-12,cy-50,26,44);for(let q=0;q<5;q++)U.ret(d<0?x+3-q:x-3+q,cy-32+q,1,11-q*2,T.claro);}
    let y=cy+16;for(let c=0;c<6;c++){const x=W/2-41+c*14,on=n.cor===c,k=ROUPA[c]||COR8[n.el];U.ret(x,y,12,12,on?[255,250,232]:T.esc);U.ret(x+1,y+1,10,10,T.esc);U.ret(x+2,y+2,8,8,k);U.ret(x+2,y+2,8,2,k.map(v=>Math.min(255,v*1.3)));U.toca('cor:'+c,x-1,y-2,14,16);}
    y+=22;for(let e=0;e<4;e++){const x=6+e*27.5|0,on=n.el===e,ap=U.aperta==='elem:'+e;U.painel(x,y+(ap?1:0),25,24,{b:on?COR8[e]:[62,46,70],f:on?COR8[e].map(v=>v*.22+12):[22,15,29]});U.icone(ICO[e],x+7,y+7+(ap?1:0),on?COR8[e]:COR8[e].map(v=>v*.5));U.toca('elem:'+e,x,y,25,24);}
    y+=30+bx;const ok=MG.limpa(n.nome).length>1;U.botao('criaMago',14,Math.min(H-22,y),W-28,19,'Criar',{pri:ok,des:!ok});},
  // ---------- casa ----------
  ini_online(){this.Jn=this.Jn?.online?null:this.Jn;this.saiu=1;this.rede?.on&&this.rede.manda({t:'ficha',ficha:MG.ficha(this.s)});},
  passa_online(){},
  des_online(){const U=this.U,{W,H}=this,s=this.s,y0=this.topo+4,q=MG.talentos(s)[0],o=this.nuvem||{};this.fundoO();this.volta_(y0);U.txt(s.nome,W/2,y0+2,T.claro,{meio:1});this.sinal_(y0);const cy=y0+76;this.chao_(W/2,cy);this.retrato(s,W/2,cy+2,2);
    U.txt('Nível '+s.nivel,6,y0+22,T.ouro);U.icone('alma',W-31,y0+19,s.pts?T.ouro:T.fraco);U.txt(''+s.pts,W-18,y0+20,s.pts?T.ouro:T.fraco);U.barra(6,y0+33,34,cl(s.ped/MG.precisa(s.nivel)),T.alma,{h:5});
    const po=''+Math.round(100*q.dano),vi=''+(100+q.vida);U.txt('Poder',6,cy-18,T.fraco);U.txt(po,6,cy-9,[255,132,84]);U.txt('Vida',W-6-U.larg('Vida'),cy-18,T.fraco);U.txt(vi,W-6-U.larg(vi),cy-9,[140,230,150]);
    let y=cy+16;const g=le(CI);U.botao('infinito',6,y,W-12,20,'');U.txt('Infinito',13,y+6,T.claro);const h=g&&g.ini?'Horda '+g.ini.horda:s.melhor?'Recorde '+s.melhor:'';U.txt(h,W-13-U.larg(h),y+6,g?T.ouro:T.fraco);y+=24;U.botao('duelo',6,y,W-12,20,'');U.txt('Duelo',13,y+6,T.claro);const p=o.pontos!=null?o.pontos+' pts':'';U.txt(p,W-13-U.larg(p),y+6,T.ouro);y+=26;
    const l=[['arvore','Magias'],['corpo','Corpo'],['ranking','Ranking']];l.forEach(([id,n],i)=>{const x=6+i*36.5|0,ap=U.aperta===id?1:0,w=35;U.painel(x,y+ap,w,34,{b:T.borda,f:ap?[70,44,40]:T.fundo2});if(i===0)this.Z().marca(s.casa,x+11,y+4+ap,13,COR8[s.casa]);else U.icone(i===1?'corpo':'caveira',x+12,y+6+ap,i===1?[230,200,176]:T.ouro);U.txt(n,x+w/2,y+22+ap,T.claro,{meio:1});if(i<2&&s.pts>0)U.ret(x+w-6,y+3,3,3,T.ouro);U.toca(id,x,y,w,36);});void H;},
  // corpo sem limite: o que é agora, o que vira e quanto custa
  fichaOn(h,y){const U=this.U,{W,H}=this,s=this.s,r=s.hab[h.id]||0,c=MG.custoHab(r),pode=s.pts>=c;
    U.ret(0,y-1,W,H-y+1,[14,9,21]);U.painel(2,y,W-4,82,{b:r>G.F1?T.ouro:T.borda});U.icone(h.ic,7,y+5,r?T.ouro:[222,198,168]);U.txt(h.n[0],22,y+6,T.claro);U.txt(''+r,W-9-U.larg(''+r),y+6,T.ouro);this.medidas(h.id,y+20);
    const f=r-G.F1,k=cl(f,0,5);if(f>0){U.icone(h.ic,7,y+42,T.ouro);U.txt(h.lv[k-1],21,y+45,[255,214,130]);}else{U.icone('cad',7,y+43,[110,90,122]);U.txt(h.n[1],21,y+45,T.fraco);U.txt(''+(G.F1+1),W-14,y+45,T.fraco);}const by=y+59;U.botao('mais:'+h.id,7,by,W-14,17,'',{pri:pode,des:!pode});const ap=U.aperta==='mais:'+h.id?1:0,tx='Melhorar',lw=U.larg(tx)+18+U.larg(''+c),x=Math.round((W-lw)/2);U.txt(tx,x,by+4+ap,pode?T.claro:T.fraco);U.icone('alma',x+U.larg(tx)+4,by+3+ap,pode?T.ouro:T.fraco);U.txt(''+c,x+U.larg(tx)+17,by+4+ap,pode?T.ouro:T.fraco);},
  // menu no meio da partida: magias, corpo e as bênçãos que ele já tem
  perfilOn(){const U=this.U,{W,H}=this,s=this.s,y0=this.topo+4,Q=this.Jn;this.fundoO();this.volta_(y0);U.txt(s.nome,W/2,y0+2,T.claro,{meio:1});U.txt('Nível '+s.nivel,6,y0+22,T.ouro);U.icone('alma',W-31,y0+19,s.pts?T.ouro:T.fraco);U.txt(''+s.pts,W-18,y0+20,s.pts?T.ouro:T.fraco);U.barra(6,y0+33,W-12,cl(s.ped/MG.precisa(s.nivel)),T.alma,{h:5});let y=y0+44;[['arvore','Magias'],['corpo','Corpo']].forEach(([id,n],i)=>{const x=6+i*55,ap=U.aperta===id?1:0;U.painel(x,y+ap,53,34,{b:T.borda,f:ap?[70,44,40]:T.fundo2});if(!i)this.Z().marca(s.casa,x+20,y+4+ap,13,COR8[s.casa]);else U.icone('corpo',x+21,y+6+ap,[230,200,176]);U.txt(n,x+26,y+22+ap,T.claro,{meio:1});U.toca(id,x,y,53,36);});y+=42;
    const b=Q&&Q.modo==='infinito'?Q.ini.jog[Q.k].bon:{},l=Object.keys(b);if(l.length){U.txt('Bênçãos',6,y,T.fraco);y+=11;const cab=Math.floor((H-y-4)/11);l.sort((p,q)=>MG.BENCAO[q].r-MG.BENCAO[p].r).slice(0,cab).forEach(id=>{const B=MG.BENCAO[id];U.txt(B.n,8,y,CT.CORR[B.r]);if(b[id]>1)U.txt('x'+b[id],W-8-U.larg('x'+b[id]),y,T.ouro);y+=11;});}},
  // ---------- Infinito: sozinho ou em grupo ----------
  ini_infinito(){this.gI=le(CI);},
  passa_infinito(){},
  des_infinito(){const U=this.U,{W}=this,s=this.s,y0=this.topo+4,g=this.gI;this.fundoO();this.volta_(y0);U.txt('Infinito',W/2,y0+2,T.claro,{meio:1});this.sinal_(y0);let y=y0+26;if(s.melhor){U.txt('Recorde',W/2,y,T.fraco,{meio:1});this.P.texto('Horda '+s.melhor,W/2,y+10,[255,226,150],{meio:1});y+=34;}
    U.txt('Sozinho',8,y,T.fraco);y+=11;if(g&&g.ini){U.botao('segueI',8,y,W-16,19,'Continuar na horda '+g.ini.horda,{pri:1});y+=23;}const at=I.atalho(s.melhor);U.botao('novaI:1',8,y,at>1?50:W-16,17,g&&this.certeza===1?'Certeza?':'Horda 1',{pri:!g,c:g&&this.certeza===1?T.mal:undefined});if(at>1)U.botao('novaI:'+at,62,y,50,17,g&&this.certeza===at?'Certeza?':'Horda '+at,{c:g&&this.certeza===at?T.mal:undefined});y+=30;
    const on=this.rede?.on;U.txt('Em grupo',8,y,T.fraco);y+=11;U.botao('salaCria',8,y,50,19,'Criar sala',{des:!on});U.botao('salaTem',62,y,50,19,'Entrar',{des:!on});if(!on)U.txt(this.rede?.falta||'Conectando',W/2,y+25,T.fraco,{meio:1});},
  ini_grupo(){this.campo_=0;},
  passa_grupo(){},
  des_grupo(){const U=this.U,{W,H}=this,y0=this.topo+4,g=this.grupo;this.fundoO();this.volta_(y0);U.txt('Grupo',W/2,y0+2,T.claro,{meio:1});this.sinal_(y0);
    if(!g){if(!this.campo_&&this.tt>2){this.campo_=1;poeCampo(this,24,y0+54,W-48,22,'',4,{maius:1,dica:'ABCD',nome:'Código da sala',muda:v=>{if(v.length===4){this.rede?.manda({t:'salaEntra',codigo:v});campo?.blur();}}});}U.txt('Código',W/2,y0+40,T.fraco,{meio:1});if(this.aviso_)U.txt(this.aviso_,W/2,y0+86,T.mal,{meio:1});return;}
    this.P.texto(g.codigo.split('').join(' '),W/2,y0+24,[255,226,150],{meio:1});let y=y0+46;for(let i=0;i<4;i++){const j=g.jog[i];U.painel(6,y,W-12,30,{b:j?(j.on?COR8[j.casa]:[80,62,90]):[46,34,52],f:[20,14,27]});if(j){this.retrato(j,20,y+27,1);U.txt(j.nome,34,y+6,j.on?T.claro:T.fraco);U.txt('Nível '+j.nivel,34,y+17,T.ouro);if(j.id===g.dono)U.ret(W-13,y+5,3,3,T.ouro);}y+=33;}
    const eu=this.rede.eu.id===g.dono,at=I.atalho(Math.min(...g.jog.map(j=>j.horda)));y=Math.min(y+3,H-24);if(eu){U.botao('comecaG:1',6,y,at>1?52:W-12,19,'Horda 1',{pri:1});if(at>1)U.botao('comecaG:'+at,62,y,52,19,'Horda '+at,{pri:1});}else U.txt('Esperando começar',W/2,y+5,T.fraco,{meio:1});if(this.aviso_)U.txt(this.aviso_,W/2,y0+38,T.mal,{meio:1});},
  // ---------- Duelo ----------
  ini_duelo(){this.busca=0;this.rede?.on&&this.rede.manda({t:'ficha',ficha:MG.ficha(this.s)});},
  passa_duelo(){if(this.busca)this.busca++;},
  des_duelo(){const U=this.U,{W,H}=this,y0=this.topo+4,o=this.nuvem||{},on=this.rede?.on,s=this.s;this.fundoO();this.volta_(y0);U.txt('Duelo',W/2,y0+2,T.claro,{meio:1});this.sinal_(y0);U.txt('Pontos',W/2,y0+26,T.fraco,{meio:1});this.P.texto(o.pontos!=null?''+o.pontos:'-',W/2,y0+36,[255,226,150],{meio:1});if(o.pos)U.txt('Posição '+o.pos,W/2,y0+56,T.claro,{meio:1});const cy=y0+128;this.chao_(W/2,cy);if(this.busca){const t=this.busca/30;for(let i=0;i<24;i++){const a=i/24*6.283+t*3;U.ret(Math.round(W/2+Math.cos(a)*34),Math.round(cy-20+Math.sin(a)*22),i%4?1:2,i%4?1:2,COR8[s.casa],.3+.7*(((i/24+t*.5)%1)));}}this.retrato(s,W/2,cy+2,2);
    const y=Math.min(H-28,cy+22);if(this.busca){U.txt('Procurando '+Math.floor(this.busca/30),W/2,y-8,T.fraco,{meio:1});U.botao('paraBusca',24,y+4,W-48,18,'Cancelar');}else{U.botao('buscar',14,y,W-28,21,'Procurar luta',{pri:on,des:!on});if(!on){U.txt(this.rede?.falta||'Conectando',W/2,y-10,T.fraco,{meio:1});}}},
  // ---------- ranking ----------
  ini_ranking(){this.rk=null;this.abaR=this.abaR||0;this.rolaA=0;this.rede?.manda({t:'ranking'});},
  passa_ranking(){if(!this.rk&&this.tt%60===0)this.rede?.manda({t:'ranking'});},
  des_ranking(){const U=this.U,{W,H}=this,y0=this.topo+4;this.fundoO();const l=this.rk?(this.abaR?this.rk.horda:this.rk.duelo):null,top=y0+38;if(l){this.rolaAM=Math.max(0,l.length*17-(H-top-4));this.rolaA=cl(this.rolaA||0,0,this.rolaAM);l.forEach((r,i)=>{const y=top+i*17-this.rolaA;if(y<top-17||y>H)return;U.ret(4,y,W-8,15,r.eu?[58,40,26]:i%2?[20,14,27]:[25,18,33]);const n=''+(i+1);U.txt(n,17-U.larg(n),y+4,i<3?T.ouro:T.fraco);U.ret(21,y+4,3,7,COR8[r.casa]);U.txt(r.nome,27,y+4,r.eu?T.ouro:T.claro);const v=''+(this.abaR?r.horda:r.pontos);U.txt(v,W-8-U.larg(v),y+4,T.ouro);});if(!l.length)U.txt('Ninguém ainda',W/2,top+30,T.fraco,{meio:1});}else U.txt(this.rede?.on?'...':this.rede?.falta||'Conectando',W/2,top+30,T.fraco,{meio:1});
    U.ret(0,0,W,top-1,[14,9,21]);this.volta_(y0);U.txt('Ranking',W/2,y0+2,T.claro,{meio:1});for(const [i,n] of [[0,'Duelo'],[1,'Infinito']]){const x=6+i*55,on=this.abaR===i;U.txt(n,x+26,y0+22,on?T.ouro:T.fraco,{meio:1});if(on)U.ret(x+8,y0+32,36,1,T.ouro);U.toca('abaR:'+i,x,y0+16,53,20);}},
  // ---------- fim de partida ----------
  passa_fim(){},
  des_fim(){const U=this.U,{W,H}=this,f=this.fim_,s=this.s;this.fundoO();const u=cl(this.tt/16),y=H*.16|0;
    if(f.modo==='infinito'){U.txt(f.novo?'Novo recorde':'Você chegou à',W/2,y,f.novo?T.ouro:T.fraco,{meio:1});this.P.texto('Horda '+f.h,W/2,y+13,[255,226,150],{meio:1});}else{const g=f.r;this.P.texto(!g?'...':g.nulo?'Não contou':g.empate?'Empate':g.ganhou?'Vitória':'Derrota',W/2,y+4,!g||g.empate||g.nulo?[230,214,240]:g.ganhou?[255,226,150]:[230,120,110],{meio:1});if(g){const d=(g.delta>0?'+':'')+g.delta;U.txt(g.empate||g.nulo?'':d,W/2,y+26,g.delta>0?T.bom:T.mal,{meio:1});}}
    const cy=y+92;this.chao_(W/2,cy);this.retrato(s,W/2,cy+2,2);let yy=cy+18;if(f.modo==='infinito'){U.icone('alma',W/2-22,yy-2,T.alma);U.txt('+'+Math.round(f.alma*u),W/2-8,yy,T.alma);yy+=13;U.txt('Nível '+s.nivel,W/2,yy,T.ouro,{meio:1});U.barra(20,yy+11,W-40,cl(s.ped/MG.precisa(s.nivel)),T.alma,{h:6});yy+=24;}else if(f.r){U.txt(f.r.pontos+(f.r.pontos===1?' ponto':' pontos'),W/2,yy,T.ouro,{meio:1});U.txt('Posição '+f.r.pos,W/2,yy+11,T.claro,{meio:1});yy+=26;}
    if(this.tt>14){const y1=Math.min(yy+4,H-46);if(f.modo==='infinito'){if(!f.grupo)U.botao('novaI:'+(I.atalho(s.melhor)),14,y1,W-28,19,'De novo',{pri:1});else if(this.grupo)U.botao('aoGrupo',14,y1,W-28,19,'De novo',{pri:1});}else U.botao('duelo',14,y1,W-28,19,'Outra luta',{pri:1});U.botao('casa',14,y1+23,W-28,17,s.pts>0?'Usar '+s.pts+(s.pts===1?' ponto':' pontos'):'Voltar');}},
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
    if(a==='online'){this.entraOnline();return true;}if(!['criar','online','infinito','grupo','duelo','ranking','fim','arvore','corpo','jogo','perfil','pausa'].includes(this.tela))return false;
    if(this.tela==='criar'){const n=this.nv_;if(a==='cara')n.cara=(n.cara+ +b+MG.CARAS)%MG.CARAS;else if(a==='cor')n.cor=+b;else if(a==='elem')n.el=+b;else if(a==='criaMago'){if(MG.limpa(n.nome).length<2)return true;const cfg=this.s.cfg;this.s=this.mago=MG.novo(n);this.s.cfg=cfg;this.nv_=null;tiraCampo();this.salva();this.som?.toca('nivel');r.liga(()=>MG.ficha(this.s));this.vai('online');}else if(a==='volta'){this.saiOnline();}return true;}
    if(!s.on)return false;if(a==='bencao'){const Q=this.Jn;if(Q&&Q.oferta&&Q.escolhi==null){Q.escolhi=+b;this.som?.toca('ponto');this.vibra(20);}return true;}
    if(a==='aoGrupo'){this.vai(this.grupo?'grupo':'infinito');return true;}if(a==='casa'){if(this.grupo){r.manda({t:'salaSai'});this.grupo=null;}this.vai('online');return true;}if(a==='infinito'){this.certeza=0;this.vai('infinito');return true;}if(a==='duelo'){this.vai('duelo');return true;}if(a==='ranking'){this.vai('ranking');return true;}if(a==='abaR'){this.abaR=+b;this.rolaA=0;return true;}
    if(a==='segueI'){const g=le(CI);if(g&&g.ini){g.ini.jog[0].ficha=MG.ficha(s);this.comecaI(g.ini);}return true;}if(a==='novaI'){const h=+b;if(this.tela==='infinito'&&le(CI)&&this.certeza!==h){this.certeza=h;return true;}this.certeza=0;this.comecaI(I.comeca(um(),[{id:'eu',ficha:MG.ficha(s)}],h));return true;}
    if(a==='salaCria'){r.manda({t:'ficha',ficha:MG.ficha(s)});r.manda({t:'salaCria'});return true;}if(a==='salaTem'){this.grupo=null;r.manda({t:'ficha',ficha:MG.ficha(s)});this.vai('grupo');return true;}if(a==='comecaG'){r.manda({t:'comeca',horda:+b});return true;}
    if(a==='buscar'){if(r.manda({t:'duelo',on:1}))this.busca=1;return true;}if(a==='paraBusca'){r.manda({t:'duelo',on:0});this.busca=0;return true;}
    if(a==='aprende'){if(MG.aprende(s,+b)){this.salva();this.som?.toca('nivel');this.vibra(40);this.brilho={k:+b,n:1,t:26,f:1};this.sel=this.prox_(+b);}return true;}
    if(a==='pausa'&&this.tela==='jogo'){const Q=this.Jn;if(Q.rede&&Q.modo==='infinito'&&!this.pausado)r.manda({t:'pausa',on:1});this.vai('pausa',{de:'jogo'});return true;}
    if(a==='titulo'){this.larga();return true;}
    if(a==='volta'){const t=this.tela,d=this.d.de;if(t==='online')this.saiOnline();else if(t==='grupo'){if(this.grupo)r.manda({t:'salaSai'});this.grupo=null;this.vai('infinito');}else if(t==='duelo'){if(this.busca)r.manda({t:'duelo',on:0});this.vai('online');}else if(t==='infinito'||t==='ranking'||t==='fim')this.vai('online');else if(t==='pausa'){if(this.pausado)r.manda({t:'pausa',on:0});this.vai('jogo');}else if(d==='perfil')this.vai('perfil',{de:'jogo'});else if(d==='jogo')this.vai('jogo');else this.vai('online');return true;}
    if(a==='arvore'||a==='corpo'){this.vai(a,{de:this.tela});return true;}return false;},
  // sair de uma partida no meio: sozinho fica guardada na horda em que está; em grupo não tem volta; no duelo é derrota
  larga(){const Q=this.Jn;this.Jn=null;if(Q&&Q.online&&!Q.acabou){if(Q.rede)this.rede.manda({t:'salaSai'});else if(Q.modo==='duelo')this.rede.manda({t:'desiste'});}this.grupo=null;this.pausado=0;this.vai('online');},
});
})();
