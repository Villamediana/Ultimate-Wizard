// MINIMAPA — onde está cada um. Um pedaço do lugar no canto da tela, na cidade e na horda; tocar abre ele grande.
// Na cidade o grande mostra quem é quem, e tocar num morador põe uma seta até ele. Quem está no grupo e saiu da tela ganha uma seta na beira.
(function(){
'use strict';
const E=1.625,{T,COR8}=window.Tema,CI=window.Cidades,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,A=window.App.prototype,PP=window.Partida.prototype,CP=window.Cidade.prototype;
// ---------- a foto do lugar, bem pequena, tirada do próprio desenho dele ----------
const FOTO=new Map();
function foto(P,M,z){const id=M.uid+':'+z,S=window.Arte.a.s[M.nome];if(!S)return null;const k=S.montada||'';let o=FOTO.get(id);if(o&&o.k===k)return o;const f=S.f[0],w=Math.ceil(f.w/z),h=Math.ceil(f.h/z),px=new Uint8Array(w*h*3),n=Math.max(1,z>>1);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){let r=0,g=0,b=0,q=0;for(let j=0;j<z;j+=n)for(let i=0;i<z;i+=n){const X=x*z+i,Y=y*z+j;if(X>=f.w||Y>=f.h)continue;const a=f.a[Y*f.w+X];if(!a||a>223&&a<256)continue;const c=P.cor(a);r+=c[0];g+=c[1];b+=c[2];q++;}const p=(y*w+x)*3;if(q){const l=q*1.0;px[p]=Math.min(255,r/l*300);px[p+1]=Math.min(255,g/l*300);px[p+2]=Math.min(255,b/l*300);}}
  o={k,w,h,px,z,W:f.w,H:f.h};FOTO.set(id,o);if(FOTO.size>8)FOTO.delete(FOTO.keys().next().value);return o;}
const ponto=(U,x,y,c,r=1)=>{U.ret(x-r-1,y-r,r*2+3,r*2+1,T.esc);U.ret(x-r,y-r-1,r*2+1,r*2+3,T.esc);U.ret(x-r,y-r,r*2+1,r*2+1,c);};
// seta na beira da tela, com a cor de quem ela procura
function beira(P,U,x,y,c,t,o={}){const {W}=P,y0=o.y0||20,y1=P.Hy-10;if(x>4&&x<W-4&&y>y0-4&&y<P.Hy+8)return false;const cy=(y0+y1)/2,dx=x-W/2,dy=y-cy,k=Math.min((W/2-9)/Math.abs(dx||.01),((y1-y0)/2-4)/Math.abs(dy||.01)),X=Math.round(W/2+dx*k),Y=Math.round(cy+dy*k),l=Math.hypot(dx,dy)||1,ux=dx/l,uy=dy/l,pu=Math.round(1.2*Math.sin(t*5));
  for(const [e,cor] of [[1,T.esc],[0,c]])for(let j=-e;j<7+e;j++)for(let i=-(j>>1)-e-1;i<=(j>>1)+e+1;i++)U.ret(Math.round(X+ux*(5+pu-j)-uy*i),Math.round(Y+uy*(5+pu-j)+ux*i),1,1,cor);
  if(o.n){const w=U.larg(o.n),nx=cl(X-ux*9-w/2,2,W-w-2),ny=cl(Y-uy*12-3,y0,y1-6);U.txt(o.n,nx,ny,c,{liso:0});}return true;}
// ---------- o pequeno ----------
const R=15;
function pequeno(Q,l){const {P,U}=Q,app=Q.app,X=P.W-R-4,Y=app.topo+22+R,F=foto(P,Q.M||Q.V.M,8);if(!F||Y+R>P.Hy-8)return;const px=P.px,W=P.W,ex=Q.eu.x*E/8,ey=Q.eu.y*E/8,ar=Q.arena_,cx=ar?F.w/2:ex,cy=ar?F.h/2:ey,z=ar?Math.max(F.w,F.h*1.05)/(R*2-3):1;
  for(let j=-R;j<=R;j++)for(let i=-R;i<=R;i++){const d=i*i+j*j;if(d>R*R+8)continue;const p=((Y+j)*W+X+i)*4;if(d>R*R-22){const c=d>R*R-3?[10,6,14]:[150,118,96];px[p]=c[0];px[p+1]=c[1];px[p+2]=c[2];continue;}const x=(cx+i*z)|0,y=(cy+j*z)|0;let r=14,g=10,b=22;if(x>=0&&y>=0&&x<F.w&&y<F.h){const q=(y*F.w+x)*3;r=F.px[q];g=F.px[q+1];b=F.px[q+2];}px[p]=r*.86;px[p+1]=g*.86;px[p+2]=b*.86;}
  for(const o of l){let x=(o.x*E/8-cx)/z,y=(o.y*E/8-cy)/z;const d=Math.hypot(x,y),lim=R-4;if(d>lim){if(!o.sempre)continue;x*=lim/d;y*=lim/d;}if(o.pisca&&(Q.V.t*4|0)%2)continue;if(o.r)ponto(U,Math.round(X+x),Math.round(Y+y),o.c,o.r-1);else{U.ret(Math.round(X+x),Math.round(Y+y),1,1,o.c);}}
  if(!ar)ponto(U,X,Y,[255,255,255],0);U.toca('miniM',X-R,Y-R,R*2,R*2);}
// ---------- na cidade ----------
const PAPEL={cajados:'Cajados',cristais:'Cristais',pocoes:'Poções',ferreiro:'Ferreiro',costura:'Costura',roupas:'Roupas',barracas:'Feira',cla:'Clãs',portao:'Hordas',estrada:'Estrada',livros:'Jornal'};
const COP={cajados:[230,176,96],cristais:[120,210,255],pocoes:[255,120,140],ferreiro:[255,150,70],costura:[210,150,255],roupas:[255,170,210],barracas:[255,214,90],cla:[230,110,90],portao:[188,140,255],estrada:[170,210,140],livros:[240,226,190]};
CP.pontos_=function(){const l=[],p=this.M.p.portao,G=this.app.grupo?.jog.map(j=>j.id)||[],am=new Set((this.app.amigos||[]).map(a=>a.id));for(const g of this.gente)if(!g.pedra)l.push({x:g.x,y:g.y,c:COP[g.papel]||[236,214,170],g});if(p)l.push({x:p[0],y:p[1],c:COP.portao,r:1,sempre:1,porta:1});
  for(const o of this.outros.values())if(!(o.some>.6)){const gr=G.includes(o.id),a=am.has(o.id);l.push({x:o.x,y:o.y,c:gr?COR8[o.casa]:a?[120,240,140]:[150,200,240],r:gr||a?1:0,sempre:gr,o,gr,a});}if(this.guia)l.push({x:this.guia.x,y:this.guia.y,c:T.ouro,r:1,sempre:1,pisca:1});return l;};
const placasC=CP.placas;CP.placas=function(){const {P,U}=this,l=this.pontos_(),[cx,cy]=P.cam;if(this.guia){const g=this.guia,v=g.g?this.gente.find(q=>q.id===g.g):null;if(v){g.x=v.x;g.y=v.y;}if(Math.hypot(g.x-this.eu.x,g.y-this.eu.y)<17||--g.t<=0)this.guia=null;else{const x=g.x*E-cx,y=g.y*E-cy-18;if(!beira(P,U,x,y,T.ouro,this.V.t,{n:g.n,y0:this.app.topo+56})){const b=Math.round(Math.sin(this.V.t*6)*2);for(let j=0;j<6;j++)U.ret(Math.round(x)-5+j,Math.round(y)-22+b+j,11-j*2,1,T.ouro);}}}
  for(const q of l)if(q.gr)beira(P,U,q.x*E-cx,q.y*E-cy-14,q.c,this.V.t,{n:q.o.n,y0:this.app.topo+56});placasC.call(this);if(!this.alvo)pequeno(this,l);};
// ---------- na horda ----------
PP.pontos_=function(){const L=this.L,I=this.falso_?.(),l=[];for(const m of L.m){if(m.hp<=0||m.fora)continue;if(m.time===1){if(I&&m===I.m)l.push({x:m.x,y:m.y,c:COR8[this.S.jog[I.quem].casa??this.S.jog[I.quem].el],r:1});else if(m.tipo!=='mao')l.push({x:m.x,y:m.y,c:m.tipo==='objeto'?[255,214,110]:[255,70,60],r:m.chefe?2:0});}}
  this.S.jog.forEach((m,i)=>{if(m.fora)return;const eu=i===this.k;if(eu||m.hp>0)l.push({x:m.x,y:m.y,c:eu?[255,255,255]:COR8[m.casa??m.el],r:1});else l.push({x:m.x,y:m.y,c:[255,255,255],r:1,pisca:1});});return l;};
// a lista do grupo: nome, vida e, quando some da tela, a seta de para onde ir
PP.grupo_=function(){const {P,U,S}=this,[cx,cy]=P.cam;if(this.modo!=='infinito'||S.jog.length<2)return;let n=0;S.jog.forEach((q,i)=>{if(i===this.k||q.fora)return;const c=q.hp>0?COR8[q.casa??q.el]:[190,170,206],x=q.x*E-cx,y=q.y*E-cy-14,Y=this.app.topo+24+n++*15,no=this.ini.jog[i].ficha.nome;U.txt(no,6,Y,c,{liso:0});U.ret(6,Y+8,30,4,T.esc);U.ret(7,Y+9,Math.round(28*cl(q.hp/q.max)),2,q.hp>0?c:T.mal);if(q.hp<=0&&(this.V.t*3|0)%2)U.icone('caveira',38,Y,[255,120,120]);
   beira(P,U,x,y,q.hp>0?c:[255,110,100],this.V.t,{n:no,y0:this.app.topo+56});});};
PP.mini_=function(){this.arena_=1;if(this.modo!=='infinito')return;const l=this.pontos_();if(!this.mapaG){pequeno(this,l);return;}
  const {P,U}=this,{W}=P,F=foto(P,this.V.M,4);if(!F)return;const s=Math.min(1.5,(W-16)/F.w,(P.Hy-this.app.topo-34)/F.h),w=Math.round(F.w*s),h=Math.round(F.h*s),X=(W-w)>>1,Y=this.app.topo+24;U.painel(X-3,Y-3,w+6,h+6,{b:T.ouro,a:.96});for(let y=0;y<h;y++)for(let x=0;x<w;x++){const q=((y/s|0)*F.w+(x/s|0))*3,p=((Y+y)*W+X+x)*4;P.px[p]=F.px[q]*.8;P.px[p+1]=F.px[q+1]*.8;P.px[p+2]=F.px[q+2]*.8;}
  for(const o of l){if(o.pisca&&(this.V.t*4|0)%2)continue;ponto(U,Math.round(X+o.x*E/4*s),Math.round(Y+o.y*E/4*s),o.c,o.r|0);}this.S.jog.forEach((m,i)=>{if(i!==this.k&&!m.fora)U.txt(this.ini.jog[i].ficha.nome,cl(X+m.x*E/4*s,X+14,X+w-14),Math.round(Y+m.y*E/4*s)-11,COR8[m.casa??m.el],{meio:1,liso:0});});U.toca('miniM',0,Y-6,W,h+12);};
// ---------- o mapa grande da cidade ----------
Object.assign(A,{
  ini_planta(){},passa_planta(){this.Jn?.cidade&&!this.Jn.rede&&(this.Jn.V.t+=1/30);},
  des_planta(){const Q=this.Jn,U=this.U,P=this.P,{W,H}=this,y0=this.topo+4;this.fundoO();if(!Q?.cidade){this.volta_(y0);return;}const F=foto(P,Q.M,8),l=Q.pontos_();this.pagina_(y0+17,H,ro=>{const s=F?Math.min(1.2,(W-10)/F.w):1,w=F?Math.round(F.w*s):0,h=F?Math.round(F.h*s):0,X=(W-w)>>1,Y=y0+20-ro,px=P.px;U.ret(X-2,Y-2,w+4,h+4,[150,118,96]);
     if(F)for(let y=0;y<h;y++){const Y1=Y+y;if(Y1<0||Y1>=H)continue;for(let x=0;x<w;x++){const q=((y/s|0)*F.w+(x/s|0))*3,p=(Y1*W+X+x)*4;px[p]=F.px[q]*.85;px[p+1]=F.px[q+1]*.85;px[p+2]=F.px[q+2]*.85;}}
     const em=o=>[Math.round(X+o.x*E/8*s),Math.round(Y+o.y*E/8*s)];for(const o of l){if(o.pisca&&(this.t>>3)&1)continue;const [x,y]=em(o);ponto(U,x,y,o.c,o.g&&o.g.papel||o.porta||o.gr||o.a?1:0);if(o.gr||o.a)U.txt(o.o.n,cl(x,18,W-18),y-10,o.c,{meio:1,liso:0});if(o.g)U.toca('guia:'+o.g.id,x-5,y-5,11,11);}
     {const [x,y]=em(Q.eu);ponto(U,x,y,[255,255,255],1);if((this.t>>4)&1)for(let i=0;i<16;i++)U.ret(x+Math.round(Math.cos(i*.393)*5),y+Math.round(Math.sin(i*.393)*5),1,1,[255,255,255]);U.txt('Você',cl(x,14,W-14),y+5,T.claro,{meio:1,liso:0});}
     let y=Y+h+7;const g=Q.gente.filter(q=>q.npc&&!q.pedra).map(q=>({id:q.id,n:q.papel?PAPEL[q.papel]:q.n,c:COP[q.papel]||[236,214,170],p:q.papel?0:1})).filter((q,i,a)=>a.findIndex(z=>z.n===q.n)===i).sort((a,b)=>a.p-b.p),os=[...Q.outros.values()].filter(o=>l.some(q=>q.o===o&&(q.gr||q.a))).map(o=>({id:'@'+o.id,n:o.n,c:COR8[o.casa]}));[...os,...g].forEach((q,i)=>{const x=5+(i&1)*56,Yy=y+(i>>1)*15,ap=U.aperta==='guia:'+q.id?1:0;U.painel(x,Yy+ap,54,13,{b:q.c.map(v=>v*.6),f:ap?[70,44,40]:[22,15,30]});U.ret(x+4,Yy+5+ap,3,3,q.c);U.txt(q.n,x+10,Yy+3+ap,T.claro);U.toca('guia:'+q.id,x,Yy,54,14);});return y+Math.ceil((os.length+g.length)/2)*15+4;});
    this.volta_(y0);U.txt(CI.CID[this.s.cid||'vila'].n,W/2,y0+2,T.claro,{meio:1});},
  // toques do mapa. devolve se era com ele
  clicaMapa_(a,b){const Q=this.Jn;if(a==='miniM'){this.som?.toca('clique');if(Q?.cidade)this.vai('planta',{de:'jogo'});else if(Q)Q.mapaG=Q.mapaG?0:1;return true;}if(a==='guia'&&Q?.cidade){const o=b[0]==='@'?Q.outros.get(b.slice(1)):Q.gente.find(g=>g.id===b);if(o){Q.guia={g:b[0]==='@'?null:o.id,x:o.x,y:o.y,n:o.papel?PAPEL[o.papel]:o.n,t:30*90};this.som?.toca('ponto');}this.vai('jogo');return true;}return false;},
});
window.Minimapa={foto,beira,pequeno,PAPEL};
})();
