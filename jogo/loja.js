// LOJA — as telas da cidade do Cooperativo: a boca das masmorras, o mapa do bonde, a banca de jornal e, mais adiante, bolsa, ferreiro, mercado e clã.
(function(){
'use strict';
const N=window.Nucleo,MG=window.Mago,CI=window.Cidades,I=window.Infinitos,G=window.Progresso,CT=window.Conta,A=window.App.prototype,{T,COR8}=window.Tema,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x;
const le=k=>{try{return JSON.parse(localStorage[k]||'null');}catch{return null;}};
Object.assign(A,{
  // ---------- entrar na cidade ----------
  praCidade(ponto='nasce',cid){const s=this.s;if(cid)s.cid=cid;this.Jn=null;this.pausado=0;this.Jn=new window.Cidade(this,s.cid||'vila',{ponto});this.saiu=0;this.vai('jogo');},
  daCidade(m,Q){if(m.t==='estado'&&!m.on&&Q?.cidade){Q.na=0;Q.outros.clear();}if(/^(cid|grupos$|obra$|fala$)/.test(m.t)){if(Q?.recebe)Q.recebe(m);return true;}return false;},
  clicaCidade(a,b){const Q=this.Jn?.cidade?this.Jn:null,r=this.rede;
    if(a==='bolsa'){this.vai('bolsa',{de:'jogo'});return true;}
    if(Q){if(a==='falar'){Q.roda=0;this.escreve_(t=>{if(r?.manda({t:'fala',x:t}))return;Q.balao('eu',t);});return true;}
      if(a==='roda'){Q.roda=Q.roda?0:1;return true;}if(a==='gesto'){Q.gesto(Q.eu.gesto===b?'':b);return true;}if(a==='mapaC'){this.vai('estrada',{de:'jogo'});return true;}
      if(a==='pessoa'){Q.alvo=b;return true;}if(a==='alvo'){const o=Q.outros.get(Q.alvo);if(b==='convida'&&o)r.manda({t:'convida',id:o.id});if(b==='aceno')Q.gesto('aceno');if(b==='muda'&&o){if(Q.mudos.has(o.id))Q.mudos.delete(o.id);else Q.mudos.add(o.id);}Q.alvo=null;return true;}}
    if(a==='vaiCid'){const c=CI.LISTA[+b];if(c&&(this.s.melhor||0)>=c.abre&&c.id!==(this.s.cid||'vila')){this.som?.toca('porta');this.praCidade('estrada',c.id);this.salva();}return true;}
    if(a==='entraG'){r.manda({t:'ficha',ficha:MG.ficha(this.s)});r.manda({t:'salaEntra',codigo:b});return true;}
    return false;},
  // campo de texto de verdade, por cima do painel: o teclado do celular escreve, e o Enter manda
  escreve_(ok,max=80){const H=this.H,W=this.W;this.escrita=ok;this.poeCampo_(4,H-this.DECK-20,W-8,18,'',max,'Falar');const i=document.querySelector('input[type=text]:last-of-type');if(!i)return;i.style.textAlign='left';i.style.fontSize='16px';i.onkeydown=ev=>{ev.stopPropagation();if(ev.key==='Enter'){const t=i.value.trim();this.tiraCampo_();if(t)ok(t);}if(ev.key==='Escape')this.tiraCampo_();};i.onblur=()=>setTimeout(()=>this.tiraCampo_(),120);i.focus();},
  // ---------- a boca das masmorras ----------
  ini_masmorra(){this.certeza=0;this.aviso_='';},
  passa_masmorra(){},
  des_masmorra(){const U=this.U,{W,H}=this,s=this.s,y0=this.topo+4,g=le('uw_infinito'),on=this.rede?.on,c=CI.CID[s.cid||'vila'],Q=this.Jn;this.fundoO();this.volta_(y0);U.txt('Masmorra',W/2,y0+2,T.claro,{meio:1});this.sinal_(y0);U.txt(c.n,W/2,y0+17,T.ouro,{meio:1});if(c.el>=0)U.icone(['fogo','agua','ar','terra'][c.el],W/2-5,y0+27,COR8[c.el]);let y=y0+42;
    if(g?.ini){U.botao('segueI',8,y,W-16,20,'Continuar na horda '+g.ini.horda,{pri:1});y+=24;U.botao('novaI:1',8,y,W-16,16,this.certeza?'Certeza?':'Começar sozinho',{c:this.certeza?T.mal:undefined});y+=22;}else{U.botao('novaI:1',8,y,W-16,20,'Entrar sozinho',{pri:1});y+=26;}
    U.botao('salaCria',8,y,(W-20)/2,20,'Abrir grupo',{des:!on});U.botao('salaTem',12+(W-20)/2,y,(W-20)/2,20,'Tenho código',{des:!on});y+=27;U.txt('Grupos na porta',8,y,T.fraco);y+=11;const l=Q?.grupos||[];if(!l.length)U.txt(on?'Ninguém esperando':this.rede?.falta||'Conectando',W/2,y+8,T.fraco,{meio:1});l.slice(0,Math.floor((H-y-4)/26)).forEach((q,i)=>{const Y=y+i*26,ap=U.aperta==='entraG:'+q.codigo?1:0;U.painel(6,Y+ap,W-12,24,{b:T.borda,f:ap?[70,44,40]:T.fundo2});U.txt(q.nomes.join(', ').slice(0,20),11,Y+5+ap,T.claro);U.txt('Nível '+q.nivel,11,Y+14+ap,T.ouro);U.txt(q.nomes.length+'/4',W-26,Y+9+ap,T.fraco);U.toca('entraG:'+q.codigo,6,Y,W-12,25);});
    if(this.aviso_)U.txt(this.aviso_,W/2,H-12,T.mal,{meio:1});},
  // ---------- o mapa do bonde ----------
  ini_estrada(){},passa_estrada(){},
  des_estrada(){const U=this.U,P=this.P,{W,H}=this,s=this.s,y0=this.topo+4,rec=s.melhor||0,aq=s.cid||'vila',t=this.t/30,k=Math.min(1.25,(H-y0-30)/170),oy=y0+22;P.Hy=H;P.alt=0;P.cam=[0,0];P.chapado([196,170,126]);U.novo();
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){const v=Math.sin(x*.21+y*.07)*Math.sin(y*.17-x*.05)+Math.sin(x*.9+y*1.3)*.12;if(v>.52)U.ret(x,y,1,1,[182,154,112]);else if(v<-.66)U.ret(x,y,1,1,[208,184,142]);}
    for(let x=0;x<W;x++)for(let q=0;q<26;q++){const y=oy+(150+Math.sin(x*.09)*6+q)*k;if((x+q*3)%(q<2?1:7)===0&&y<H)U.ret(x,y,1,1,[112,140,150],q<2?.9:.5);}
    const pt=c=>[c.x,Math.round(oy+c.y*k)],L=CI.LISTA;for(let i=0;i<L.length;i++){const a=pt(L[i]),b=pt(L[(i+1)%L.length]),n=Math.hypot(b[0]-a[0],b[1]-a[1]);for(let q=0;q<n;q+=2){const u=q/n,cx=Math.sin(u*3.14)*7;U.ret(a[0]+(b[0]-a[0])*u+cx,a[1]+(b[1]-a[1])*u,1,1,[96,66,48],(q&4)?.9:.25);}}
    L.forEach((c,i)=>{const [x,y]=pt(c),ok=rec>=c.abre,on=c.id===aq,ap=U.aperta==='vaiCid:'+i?1:0,co=ok?[92,52,38]:[150,126,96];for(const [dx,h,w] of [[-7,6,6],[0,9,6],[7,5,6]]){U.ret(x+dx-w/2,y-h+ap,w,h,co);for(let j=0;j<4;j++)U.ret(x+dx-w/2-1+j,y-h-4+3-j+ap,w+2-j*2,1,ok?[176,72,48]:[168,146,112]);if(ok)U.ret(x+dx-1,y-4+ap,2,2,[255,214,130]);}if(on){const z=Math.round(Math.sin(t*4)*1.5);for(let j=0;j<4;j++)U.ret(x-3+j,y-24+j+z,7-j*2,1,[190,50,40]);}U.txt(c.n,cl(x,28,W-28),y+3,ok?[70,40,34]:[140,116,88],{meio:1});if(!ok)U.txt('Horda '+c.abre,cl(x,28,W-28),y+12,[150,96,70],{meio:1});U.toca('vaiCid:'+i,x-20,y-18,40,38);});
    this.volta_(y0);U.txt('Para onde?',W/2,y0+2,[70,40,34],{meio:1});},
  // ---------- a banca de jornal: o que aconteceu na cidade ----------
  ini_jornal(){this.rede?.manda({t:'jornal'});},passa_jornal(){},
  des_jornal(){const U=this.U,P=this.P,{W,H}=this,y0=this.topo+4,Q=this.Jn,ob=Q?.obra||0,o=CI.OBRAS,i=o.filter(q=>ob>=q[0]).length,p=o[i];P.Hy=H;P.alt=0;P.cam=[0,0];P.chapado([232,222,196]);U.novo();const c=[58,44,44],f=[134,114,100];this.P.texto('O Avesso',W/2,y0+20,c,{meio:1});U.ret(8,y0+36,W-16,1,c);U.ret(8,y0+38,W-16,1,f);let y=y0+44;
    if(p){U.txt(p[2],W/2,y,c,{meio:1});U.ret(16,y+11,W-32,7,c);U.ret(17,y+12,W-34,5,[214,200,170]);U.ret(17,y+12,Math.round((W-34)*cl((ob-o[i-1][0])/(p[0]-o[i-1][0]))),5,[190,96,60]);U.txt(ob+' de '+p[0]+' chefes',W/2,y+21,f,{meio:1});y+=36;}U.ret(8,y-3,W-16,1,f);const l=this.jornal_||[];l.slice(0,12).forEach(q=>{y+=U.bloco(q,10,y+3,W-20,c)+7;});if(!l.length)U.txt('Sem notícia hoje',W/2,y+8,f,{meio:1});this.volta_(y0);},
});
})();
