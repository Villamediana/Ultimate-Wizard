// ÁRVORE — todas as magias numa árvore só. Cada galho é um elemento, o aro mostra o nível, e a ficha mostra a magia acontecendo.
(function(){
'use strict';
const N=window.Nucleo,G=window.Progresso,M_=window.Magias,{T,COR8}=window.Tema,{FORMA,muda}=window.Arvore,S=window.Simbolos.S,FI=window.Fichas,A=window.App.prototype,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,L=(a,b,t)=>a+(b-a)*t,sua=t=>t*t*(3-2*t);
const COL=[15,45,75,105],FH=120,VW=112;
const CASCA=[[38,24,34],[64,45,54],[88,63,66]],mix=(a,b,k=.5)=>a.map((v,i)=>v+(b[i]-v)*k),chave=(a,b)=>N.chaveFusao(a,b);
// quem combina com quem, na ordem da árvore
const ORDEM=[...Array(16)].map((_,i)=>i);
Object.assign(A,{
  ini_arvore(){this.saiu=1;this.nosA=[];if(this.avs!==this.s){this.avs=this.s;this.sel=null;this.abA=0;}this.cena=this.cena||new window.Cena(this.P,this.U);this.cena.id='';this.cenaK='';this.volA=0;},
  fichaA(){return this.sel?Math.round(FH*sua(this.abA||0)):0;},
  // tocar num nó: escolhe a magia. com a aba de misturas aberta, escolhe com quem misturar
  toca_(n){if(!n){this.sel=null;return;}const s=this.sel;if(s&&s.m){if(n.i===s.i)this.sel={i:n.i,m:0};else s.b=n.i;}else this.sel=s&&s.i===n.i?null:{i:n.i,m:0};},
  achou_(a,b){return!!this.s.fus[chave(a,b)];},
  par1_(i){return ORDEM.find(q=>q!==i&&this.achou_(i,q))??ORDEM.find(q=>q!==i&&this.sabeA(q))??(i?0:1);},
  // anda pelas misturas já descobertas desta magia
  anda_(d){const s=this.sel;if(!s||!s.m)return;const l=ORDEM.filter(q=>q!==s.i&&this.achou_(s.i,q));if(!l.length)return;const k=l.indexOf(s.b);s.b=l[(k<0?0:k+d+l.length)%l.length];this.som?.toca('clique');},
  lugar_(i,ab){const H=this.H,c=i&3,t=i>>2,fora=c===0||c===3,lado=c<2?-1:1,y0=this.topo+22,alto=H-y0,fu=y0+16+(3-t)*Math.min(40,(alto-80)/3.3)+(fora?[4,13,16,17][t]:[8,2,0,0][t]),co=y0+13+(3-t)*27+(fora?3:-1),xf=60+lado*(fora?[41,46,43,33][t]:[19,14,17,12][t]);return[Math.round(L(xf,COL[c],ab)),Math.round(L(fu,co,ab)-(this.sobeA||0))];},
  passa_arvore(){const alvo=this.sel?1:0;this.abA=cl((this.abA||0)+(alvo?.12:-.14));const s=this.sel;if(s){const vis=this.H-FH,ys=[s.i,...(s.m&&s.b!=null?[s.b]:[])].map(i=>this.lugar_(i,1)[1]+(this.sobeA||0)),q=Math.max(0,Math.max(...ys)+15-vis);this.sobeA=(this.sobeA||0)+(q-(this.sobeA||0))*.25;}else this.sobeA=(this.sobeA||0)*.7;
    if(!s)return;const k=s.m?s.b!=null&&this.achou_(s.i,s.b)?'f'+chave(s.i,s.b):'':this.sabeA(s.i)?'s'+s.i:'';if(k!==this.cenaK){this.cenaK=k;this.volA=0;this.cena.id='';}if(!k)return;this.filma_();this.cena.passo();if(this.cena.t===0)this.volA++;},
  // o que o vídeo mostra agora: a forma de hoje, segurando o dedo, e a próxima forma
  filma_(){const s=this.s,q=this.sel,op={mag:s.mag,modelo:s.adulto?6:0};if(q.m){const a=Math.min(q.i,q.b),b=Math.max(q.i,q.b),f=FI.f[chave(a,b)]||{};this.fase='f';this.cena.poe({a,b},{...op,dura:cl((f.t||0)*30+20,96,210)|0});return;}
    const i=q.i,nv=s.mag[i]||1,l=['agora',...(i<4?['jato']:[]),...(nv<5?['depois']:[])];this.fase=l[this.volA%l.length];const f=FI.s[i]||{};this.cena.poe({s:i,...(this.fase==='jato'?{jato:1}:{})},{...op,nv:this.fase==='depois'?nv+1:nv,dura:this.fase==='jato'?96:cl((f.t||0)*30,84,170)|0});},
  // ---------- desenho: pouco traço. galho fino, um aro por magia, e fio só quando há uma mistura escolhida ----------
  tronco_(ab){const P=this.P,H=this.H,q0=[0,1,2,3].map(c=>this.lugar_(c,ab)),yt=Math.max(...q0.map(q=>q[1]))+17,k=1-ab*.45;
    const ramo=(x0,y0,cx,cy,x1,y1,w0,w1)=>{const n=Math.ceil(Math.hypot(x1-x0,y1-y0)*1.6)+4;for(let i=0;i<=n;i++){const u=i/n,v=1-u,x=v*v*x0+2*u*v*cx+u*u*x1,y=v*v*y0+2*u*v*cy+u*u*y1,w=L(w0,w1,u);for(let j=-w;j<=w;j+=.8){const c=CASCA[j<-w*.25?2:1];P.ponto(x+j,y,c.map(z=>z/255),k);}}};
    if(ab<.95){for(const [dx,h] of [[-30,9],[-14,14],[14,14],[31,9]])ramo(60+dx*.1,H-34,60+dx*.4,H-25,60+dx,H-29+h,3.4,.6);ramo(60,H-26,61,(H+yt)/2,60,yt,6,4.4);}else ramo(60,H-this.fichaA()+2,60,yt+4,60,yt,4,3.6);
    for(let c=0;c<4;c++){const p=[0,1,2,3].map(z=>this.lugar_(c+z*4,ab)),d=c<2?-1:1,fora=c===0||c===3;ramo(60+d*2,yt+1,fora?60+d*30:60+d*3,yt+(fora?1:-8),p[0][0],p[0][1],3,2);for(let z=0;z<3;z++)ramo(p[z][0],p[z][1],(p[z][0]+p[z+1][0])/2+d*(z&1?-3:3)*(1-ab),(p[z][1]+p[z+1][1])/2,p[z+1][0],p[z+1][1],2-z*.45,1.55-z*.45);}},
  fio_(a,b,ab){const P=this.P,t=this.t/30,[x0,y0]=this.lugar_(a,ab),[x1,y1]=this.lugar_(b,ab),ca=COR8[a&3],cb=COR8[b&3],mesma=(a&3)===(b&3),cx=(x0+x1)/2+(mesma?((a&3)<2?1:-1)*15:0),cy=(y0+y1)/2-(mesma?0:6),n=Math.ceil(Math.hypot(x1-x0,y1-y0)*1.6);for(let i=0;i<=n;i++){const u=i/n,v=1-u,x=v*v*x0+2*u*v*cx+u*u*x1,y=v*v*y0+2*u*v*cy+u*u*y1,c=mix(ca,cb,u).map(z=>z/255),p=((u*2-t*1.1)%1+1)%1;P.ponto(x,y,p<.14?[1,1,.94]:c,1);P.ponto(x,y+1,c.map(z=>z*.5),.9);}},
  // o aro mostra o nível: cinco pedaços, acesos os que já se tem
  no_(i,ab,o={}){const U=this.U,s=this.s,t=this.t/30,[x,y]=this.lugar_(i,ab),r=Math.round(L(11,9.4,ab)),k=this.sabeA(i),nv=s.mag[i]||1,c=COR8[i&3],q=this.sel,on=q&&(q.i===i||q.m&&q.b===i),apaga=q&&q.m&&!on&&!this.achou_(q.i,i),f=apaga?.26:1;for(let j=-r;j<=r;j++)for(let z=-r;z<=r;z++)if(z*z+j*j<=r*r)U.ret(x+z,y+j,1,1,on?c.map((v,b)=>v*(k?.20:.08)+[14,9,22][b]):[17,12,26]);
    if(!k){U.ret(x-1,y-1,3,3,apaga?[44,34,54]:[86,68,98]);return[x,y];}
    const n=r*12;for(let a=0;a<n;a++){const u=a/n,p=u*5%1;if(p<.07||p>.93)continue;const g=-1.5708+u*6.2832,cheio=Math.floor(u*5)<nv,co=on?[255,250,232]:c;U.ret(Math.round(x+Math.cos(g)*r),Math.round(y+Math.sin(g)*r),1,1,(cheio?co:[62,48,74]).map(v=>v*(cheio?f:Math.max(f,.5))));}
    const e=Math.round(r*1.2);this.Z().marca(i,Math.round(x-e/2),Math.round(y-e/2),e,c.map(v=>v*f+(1-f)*20));if(!o.cres&&!(q&&q.m)&&nv<5&&s.pts>0&&!G.pedeMag(s,i)){U.ret(x+r-3,y-r,3,3,T.esc);U.ret(x+r-2,y-r+1,2,2,T.ouro);}
    if(this.brilho&&this.brilho.k===i){const z=this.brilho.t/26;for(let a=0;a<34;a++){const g=a/34*6.283,h=r+1+(1-z)*(this.brilho.f?40:14);U.ret(x+Math.cos(g)*h,y+Math.sin(g)*h,1,1,c,z);}if(--this.brilho.t<=0)this.brilho=null;}return[x,y];},
  fundo_(){const P=this.P;P.Hy=this.H;P.alt=0;P.cam=[0,0];P.chapado([12,8,19]);},
  des_arvore(){const U=this.U,{W,H}=this,s=this.s,q=this.sel,ab=sua(this.abA||0);let im=0;if(q&&this.cenaK&&this.cena.c&&this.cena.id){this.cena.pinta(VW,56);im=1;}this.fundo_();U.novo();const nos=this.nosA=[];this.tronco_(ab);if(q&&q.m&&q.b!=null&&this.achou_(q.i,q.b))this.fio_(q.i,q.b,ab);
    for(const i of ORDEM){const [x,y]=this.no_(i,ab);nos.push({x,y,n:{i}});}
    if(ab<.4){U.txt(Object.keys(s.fus).length+' de 120 misturas',W/2,H-12,T.fraco,{meio:1});}
    if(q)this.ficha(q,H-this.fichaA(),im);this.cabecalho('Magias');},
  // ---------- a ficha ----------
  ficha(q,y,im){const U=this.U,{W,H}=this,s=this.s,i=q.i,c=COR8[i&3],k=this.sabeA(i),Z=this.Z(),t=this.t/30;U.ret(0,y-1,W,H-y+1,[12,8,19]);const n=ORDEM.filter(b=>b!==i&&this.achou_(i,b)).length;
    // duas abas: a magia e as misturas dela
    for(const [m,nome,x,w] of [[0,S[i].n,2,64],[1,n+'/15',68,50]]){const on=(q.m||0)===m;if(on)U.ret(x+4,y+11,w-8,2,c);if(m){const cx=x+6;Z.marca(i,cx,y+3,7,on?c:T.fraco);U.txt('+',cx+10,y+2,T.fraco);U.txt(nome,cx+17,y+2,on?T.claro:T.fraco);}else{let g=S[i].n;while(U.larg(g)>w-8)g=g.slice(0,-1);U.txt(s.sim[i]?g:'?',x+w/2,y+2,on?c:T.fraco,{meio:1});}if(!on)U.toca('aba:'+m,x,y-3,w,17);}
    U.ret(0,y+12,W,FH-12,[20,13,27]);U.ret(0,y+12,W,1,[58,40,60]);if(q.m)return this.fichaM(q,y,im);
    if(!k){U.icone('cad',W/2-11,y+36,[110,88,120],{e:2});U.bloco(s.sim[i]?'Falta o elemento.':'Ainda não aprendeu.',8,y+72,W-16,T.fraco,{meio:1});return;}
    const nv=s.mag[i]||1,V=M_.MAG[i][nv-1],px=M_.MAG[i][nv],dep=this.fase==='depois'&&px,np=G.passos(nv),q0=s.mp[i]||0;this.tela_(y,im);const nome=dep?FORMA[i][nv]:FORMA[i][nv-1];this.etiqueta(nome,y+14+56-11,dep?T.ouro:T.claro,dep);
    const pro=['Segura fogo. Queima quem encosta.','Segura fogo e água.','Segura vento e tudo que voa.'][i-12];const tx=dep?muda(i,V,px).join('. ')+'.':this.fase==='jato'?'Segurando o dedo, vira jato.':(i>11&&i<15&&this.volA%2===0?pro+' Soco corta quase metade.':V.x+'.');U.quebra(tx,W-14).slice(0,2).forEach((l,z)=>U.txt(l,7,y+73+z*9,dep?T.ouro:T.claro));
    if(!px){U.txt('No máximo',W/2,y+103,T.ouro,{meio:1});return;}
    const lg=(W-14-(np-1))/np;for(let z=0;z<np;z++){const x0=Math.round(7+z*(lg+1)),x1=Math.round(7+z*(lg+1)+lg);U.ret(x0,y+94,x1-x0,2,z<q0?T.ouro:z===q0&&s.pts>0&&Math.sin(t*5)>0?[150,108,58]:[62,44,64]);}
    const pede=G.pedeMag(s,i),pode=s.pts>0&&!pede,vira=q0+1>=np;U.botao('sobe:'+i,7,y+99,W-14,16,'',{pri:pode,des:!pode});if(pede){this.pedeNv(pede,y+102);return;}const nm=vira?FORMA[i][nv]:(i===9?'Cura':i>10&&i<15?'Duração':'Dano')+' +8%',lw=U.larg(nm)+24,x0=Math.round((W-lw)/2),ap=U.aperta==='sobe:'+i?1:0;U.txt(nm,x0,y+102+ap,pode?vira?T.ouro:T.claro:T.fraco);U.icone('alma',x0+U.larg(nm)+4,y+101+ap,pode?T.ouro:T.fraco);U.txt('1',x0+U.larg(nm)+17,y+102+ap,pode?T.ouro:T.fraco);},
  // a janela do vídeo
  tela_(y,im){const U=this.U,W=this.W;U.ret(3,y+13,VW+2,58,T.esc);if(im&&this.cena.im)this.cena.cola(4,y+14,VW,56,this.Z(),s=>COR8[s>15?4:s&3]);else U.ret(4,y+14,VW,56,[16,11,24]);void W;},
  etiqueta(n,y,c,d){const U=this.U,w=U.larg(n)+(d?13:6);U.ret(4,y,w,11,T.esc,.82);if(d)for(let q=0;q<4;q++)U.ret(7+q,y+2+q,1,7-q*2,T.ouro);U.txt(n,d?14:7,y+1,c);},
  // mistura: o vídeo, as duas magias que a formam, o que ela faz e os números medidos
  fichaM(q,y,im){const U=this.U,W=this.W,s=this.s,Z=this.Z(),a=q.i,b=q.b,k=chave(a,b),F=N.FUSOES[k],d=s.fus[k],ca=COR8[a&3],cb=COR8[b&3];if(b==null)return;
    if(!d){this.tela_(y,0);const kb=this.sabeA(b)&&this.sabeA(a);[[a,30,ca],[b,64,cb]].forEach(([i,x,c])=>s.sim[i]?Z.marca(i,x,y+28,26,c.map(v=>v*.55)):U.icone('cad',x+2,y+30,[88,70,96],{e:2}));U.txt('+',W/2,y+36,T.fraco,{meio:1});U.bloco(kb?'Desenhe um e, logo depois, o outro.':'Ainda falta aprender.',7,y+76,W-14,T.fraco,{meio:1});return;}
    this.tela_(y,im);const n=ORDEM.filter(i=>i!==a&&this.achou_(a,i)).length;if(n>1)for(const [v,x] of [[-1,5],[1,W-14]]){for(let z=0;z<4;z++)U.ret(v<0?x+3-z:x+z+3,y+38+z,1,8-z*2,[0,0,0],.6);for(let z=0;z<4;z++)U.ret(v<0?x+4-z:x+z+2,y+37+z-0,1,8-z*2,T.claro,.9);U.toca('par:'+v,v<0?2:W-24,y+16,22,52);}
    Z.marca(a,7,y+73,9,ca);U.txt('+',18,y+73,T.fraco);Z.marca(b,24,y+73,9,cb);U.toca('sel:'+a,4,y+70,14,14);U.toca('sel:'+b,21,y+70,15,14);U.txt(F.n,37,y+74,mix(ca,cb).map(v=>Math.min(255,v*.7+80)));
    const ls=U.quebra(F.x+'.',W-14).slice(0,2);ls.forEach((l,z)=>U.txt(l,7,y+84+z*8,T.claro));this.numeros(FI.f[k]||{},F,7,y+86+ls.length*8,W-12,ls.length>1?1:2);},
  // força, tempo, cura, o que segura e o que faz com os outros. passa sozinho para o resto quando não cabe
  numeros(f,F,x,y,w,linhas){const U=this.U,s1=v=>String(v).replace('.',',')+' s',l=[],EL=['fogo','água','vento','pedra'];if(f.d)l.push(['forca',f.d]);if(f.t)l.push(['Dura '+s1(Math.round(f.t)),T.ouro]);if(f.m)l.push(['Gasta mana',[130,190,255]]);if(F.c)l.push([F.c+' cargas',T.ouro]);if(f.c)l.push(['Cura '+f.c+'%',T.bom]);if(f.e)l.push(['Segura '+[...new Set(f.e)].map(e=>EL[e]).join(' e '),[170,210,255]]);if(f.k)l.push(['Aguenta '+f.k,[214,178,130]]);else if(f.n&&!f.m)l.push([f.n+' golpes',[170,210,255]]);
    for(const [k,n,c] of [['gelo','Congela',[160,220,255]],['preso','Prende',[214,178,130]],['cego','Cega',[190,170,210]],['tonto','Atordoa',[255,226,130]]])if(f[k])l.push([n+' '+s1(f[k]),c]);if(f.lento)l.push(['Deixa lento',[150,180,230]]);if(f.puxa)l.push(['Puxa',[130,190,255]]);if(f.lan)l.push(['Empurra',[190,255,230]]);if(f.ref||f.espelho)l.push(['Devolve tiro',[190,255,230]]);if(f.veloz)l.push(['Corre mais',[190,255,230]]);if(f.voo)l.push(['Pisa em tudo',[190,255,230]]);if(f.barato)l.push(['Magia pela metade',[130,190,255]]);if(f.vela)l.push(['Não morre',[255,200,120]]);if(f.bolha)l.push(['Nada acerta',[170,210,255]]);if(f.golem)l.push(['Golem ajuda',[214,178,130]]);
    // junta em linhas; se sobrar, alterna
    const pg=[[]];let X=0,Ln=0;for(const c of l){const g=c[0]==='forca'?U.larg('Força')+24:U.larg(c[0])+3;if(X&&X+g>w){Ln++;X=0;if(Ln>=linhas){pg.push([]);Ln=0;}}pg[pg.length-1].push([c,X,Ln]);X+=g+4;}const p=pg[Math.floor(this.t/75)%pg.length];for(const [c,cx,n] of p){const xx=x+cx,yy=y+n*9+1;if(c[0]==='forca'){U.txt('Força',xx,yy,T.fraco);const z=xx+U.larg('Força')+3;for(let i=0;i<5;i++)U.ret(z+i*4,yy+3,3,4,i<c[1]?[255,132,84]:[70,48,62]);}else U.txt(c[0],xx,yy,c[1]);}if(pg.length>1)for(let i=0;i<pg.length;i++)U.ret(this.W-9-(pg.length-1-i)*4,y+linhas*9+1,2,1,i===Math.floor(this.t/75)%pg.length?T.ouro:[80,60,86]);},
  // ---------- doze anos: a árvore cresce na frente dele, uma magia por vez ----------
  ini_cresce(){this.saiu=1;this.sel=null;this.abA=0;this.sobeA=0;const s=this.s;this.antesC={...s.mag};this.cresC=G.cresce(s).sort((a,b)=>a[0]-b[0]);this.kC=-1;this.fimC=0;this.salva();if(this.Jn?.eu)this.Jn.eu.mag=s.mag;if(!this.cresC.length)this.fimC=1;},
  passa_cresce(){const n=this.cresC.length;if(this.tt<36||this.fimC)return;const p=n>9?13:18,k=Math.floor((this.tt-36)/p);if(k!==this.kC&&k<n){this.kC=k;const [i]=this.cresC[k];this.antesC[i]=this.cresC[k][2];this.brilho={k:i,t:26,f:1};this.som?.toca('nivel');this.vibra(22);}if(k>=n+1)this.fimC=1;},
  pulaC(){if(!this.fimC){for(const [i,,b] of this.cresC)this.antesC[i]=b;this.fimC=1;this.kC=this.cresC.length-1;return;}this.vai('jogo');},
  des_cresce(){const U=this.U,{W,H}=this;const mg=this.s.mag;this.s.mag=this.antesC;this.fundo_();U.novo();this.tronco_(0);for(const i of ORDEM)this.no_(i,0,{cres:1});this.s.mag=mg;const c=this.cresC[Math.min(this.kC,this.cresC.length-1)];U.txt('Doze anos treinando',W/2,this.topo+8,T.ouro,{meio:1});
    if(c&&!this.fimC){const [i,,b]=c,n=FORMA[i][b-1],w=U.larg(n)+30;U.painel((W-w)>>1,H-24,w,18,{b:COR8[i&3]});this.Z().marca(i,((W-w)>>1)+6,H-20,10,COR8[i&3]);U.txt(n,W/2+7,H-19,T.claro,{meio:1});}if(this.fimC)U.botao('cres',30,H-25,W-60,18,'Continuar',{pri:1});},
});
})();
