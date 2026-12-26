// MENTES — como pensam os rivais, as criaturas e os guardiões. Usa só o que o núcleo mostra; nada de tela.
(function(raiz){
'use strict';
const N=raiz.Nucleo,{FOGO,AGUA,AR,TERRA,JATO,RAJ,DX,DY,OPOSTO,angulo,sorteio,nada,TIPOS}=N,ag=(x,y)=>((angulo(x,y)+2)>>2)%16+1;
// d distância preferida, j gosto por segurar, r por toque, g por redemoinho, e por esquiva
const ESTILOS={equilibrado:{d:46,j:.6,r:.75,g:.4,e:.6},feroz:{d:28,j:.85,r:.6,g:.35,e:.8},atirador:{d:72,j:.12,r:1,g:.25,e:.6},cauteloso:{d:62,j:.35,r:.8,g:.7,e:.95},muralha:{d:44,j:.8,r:.6,g:.7,e:.25}};
// de que elemento não adianta atacar: o que o outro está usando
const imune=(o,e)=>o.tipo==='mago'?(o.aura>=0?o.aura:o.el)===e:o.afe===e,fraco=(o,e)=>{const a=o.tipo==='mago'?(o.aura>=0?o.aura:o.el):o.afe;return a>=0&&OPOSTO[a]===e;};
// coluna mais perto que tapa a linha entre os dois
function abrigo(L,m,o){let b=1e9,r=null;for(const p of L.abrigos){const X=p.x-o.x,Y=p.y-o.y,l=Math.sqrt(X*X+Y*Y)+.1;if(l<16)continue;const x=p.x+X/l*13,y=p.y+Y/l*11,d=Math.abs(x-m.x)+Math.abs(y-m.y);if(d<b&&d<90&&L.livre(x,y,m)){b=d;r=[x,y];}}return r;}
function cabeca(s,n,estilo,op={}){const b={tr:0,tt:1,sb:0,r:sorteio(s),n,s:ESTILOS[estilo]||ESTILOS.equilibrado,t:20,mov:0,seg:0,lado:1,el:0,ab:0};
  return(L,i)=>{const m=L.m[i],o=L.alvo(i),r=b.r,e=nada(),S=b.s,k0=Math.min(1,n/4),f=L.f,W=L.W;e.el=m.el;if(!o)return e;b.t--;if(b.ab>0)b.ab--;const dx=o.x-m.x,dy=o.y-m.y,d=Math.sqrt(dx*dx+dy*dy)+.01,ve=L.ve(m,o);
    if(b.t<=0){b.t=(9+r()*(26-n*5))|0;if(b.t<4)b.t=4;const longe=d>S.d+10||!ve?1:d<S.d-12?-1:0;if(r()<.3)b.lado*=-1;
      // quando está sem fôlego, ferido ou sob jato, procura uma coluna para se esconder
      const aperto=(m.fol<34||m.hp<m.max*.38||o.segt>4&&d<60)&&b.ab<=0&&r()<k0*.75;let ab=aperto?abrigo(L,m,o):null;if(ab){b.ab=70;b.al=ab;}
      let vx,vy;if(b.ab>40&&b.al){[vx,vy]=L.rumo(m,b.al[0],b.al[1]);const l=Math.sqrt(vx*vx+vy*vy);if(l<3){vx=vy=0;}else{vx/=l;vy/=l;}}
      else{[vx,vy]=longe>0?L.rumo(m,o.x,o.y):[dx*longe,dy*longe];const l=Math.sqrt(vx*vx+vy*vy)+.01;vx=vx/l*(longe?1:0)-dy/d*b.lado*.7;vy=vy/l*(longe?1:0)+dx/d*b.lado*.7;}
      for(let k=0;k<16;k++){const c=((m.y+DY[k*4]*11)|0)*W+((m.x+DX[k*4]*11)|0),R=(m.el===FOGO?0:f.q[0][c]||0)+(f.lava[c]||0)*1.4+(L.parede[c]?1.3:0)+(L.agua&&L.agua[c]?1:0);vx-=DX[k*4]*R*(.25+n*.2);vy-=DY[k*4]*R*(.25+n*.2);}b.mov=r()<.14-.03*n||(!vx&&!vy)?0:ag(vx,vy);
      // procura fechar uma combinação, acertar a fraqueza e fugir da resistência
      b.el=m.els[(r()*m.els.length)|0];if(r()<.25+k0*.7){const a=o.molhado>.38?[2,3]:o.queima>8?[2,3]:o.poeira>.38?[2,1]:o.gelo>0?[3,0]:[1,0];const x=a.find(x=>m.els.includes(x)&&!imune(o,x));if(x!=null)b.el=x;else{const y=m.els.find(x=>fraco(o,x));if(y!=null)b.el=y;}}
      if(imune(o,b.el)&&r()<.35+k0*.6){const y=m.els.filter(x=>!imune(o,x));if(y.length)b.el=y[(r()*y.length)|0];}
      const al=JATO[b.el].l||40;b.seg=ve&&m.fol>28&&d<al+4&&r()<S.j*(.6+k0*.4)?1:0;const q=r();b.lan=!b.seg&&(ve||r()<.2)&&m.fol>24&&q<S.r*(.55+k0*.4)?1:0;b.gir=!b.seg&&!b.lan&&ve&&m.fol>44&&d<60&&r()<S.g*(.25+k0*.5)?1:0;if(b.seg)b.t=Math.max(b.t,20);
      if(L.gesto&&!m.livre&&(b.seg||b.lan||b.gir)){const h=m.mao;if(h&&!h.tipo&&r()<.55&&!imune(o,h.el))b.el=h.el;let s=b.gir?b.el+4:b.el;if(n>=(op.esp??2)&&r()<.24){const x=8+m.els[(r()*m.els.length)|0];if(x===9?m.hp<m.max*.6&&m.cdc<=0:x===11?m.casca<=0:!imune(o,x&3))s=x;}if(!(h&&(h.s===s||!h.tipo&&s<4&&h.el===s))){b.sb=s;b.tr=b.tt=(op.traco||Math.max(8,24-n*4|0))+(r()*6|0);b.t+=b.tr;}}}
    // esquiva do que vem voando, do jato e do golpe anunciado no chão
    if(m.erec<=0&&m.esq<=0&&m.fol>24&&m.gelo<=0){let p=0,fx=dx,fy=dy;for(const w of L.proj)if(w.de.time!==m.time){const X=m.x-w.x,Y=m.y-w.y,l=Math.sqrt(X*X+Y*Y)+.1;if(l<32&&(X*w.vx+Y*w.vy)/l>2)p=1;}if(o.segt>6&&d<44&&ve)p=1;for(const a of L.avisos)if(a.tipo==='circulo'&&a.de&&a.de.time!==m.time&&a.t<14){const X=m.x-a.x,Y=m.y-a.y;if(X*X+Y*Y<a.r*a.r){p=2;fx=-Y;fy=X;}}if(p&&r()<(p>1?.25:.03)+k0*.19*S.e){e.esq=1;b.mov=(((angulo(fx,fy)+(r()<.5?16:48))&63)>>2)+1;b.t=8;}}
    const t=d/4*(.15+k0*.85),er=(1-k0)*8+.6+(m.cego>0?26:0);e.mira=angulo(dx+o.vx*t+(r()-.5)*er*2,dy+o.vy*t+(r()-.5)*er*2);e.mov=b.mov;e.el=b.el;
    if(L.gesto&&!m.livre){if(m.gelo>0||m.tonto>0){if(b.tr>0)b.seg=b.lan=b.gir=0;b.tr=0;m.traco=null;}if(b.tr>0){b.tr--;m.traco={s:b.sb,k:1-b.tr/b.tt};if(b.tr===0){e.des=b.sb+1;m.traco=null;}e.dev=1;return e;}const h=m.mao;if(!h){b.lan=b.gir=0;}else if(h.tipo||h.b>=0){e.lan=(b.seg||b.lan||b.gir)&&ve?1:0;if(e.lan)b.seg=b.lan=b.gir=0;return e;}}
    e.seg=b.seg&&m.fol>4&&ve?1:0;e.lan=b.lan;e.gir=b.gir;b.lan=b.gir=0;return e;};}
// criaturas: as de perto cercam e avisam; as de longe procuram distância e linha limpa
function instinto(s){const r=sorteio(s);let t=0,lado=r()<.5?1:-1,mov=0,esp=20+r()*50|0;return(L,i)=>{const m=L.m[i],T=TIPOS[m.tipo],o=L.alvo(i),e=nada();if(!o)return e;const dx=o.x-m.x,dy=o.y-m.y,d=Math.sqrt(dx*dx+dy*dy)+.01;if(!m.viu){if(d<(m.vista||78)&&L.ve(m,o)||m.hp<m.max)m.viu=1;else return e;}
    e.mira=T.tiro?angulo(dx+o.vx*d/3.4*.8,dy+o.vy*d/3.4*.8):angulo(dx,dy);if(esp>0)esp--;
    // a turma ataca por vez: quem não tem a vez cerca e espera
    let vez=L.juntos||99;for(const q of L.m)if(q!==m&&q.time===m.time&&L.vivo(q)&&(q.arma>0||q.bote>0))vez--;if(vez<=0&&o.eu_&&m.arma<=0&&m.bote<=0&&d<T.al+16&&!T.longe){if(--t<=0){t=8+r()*8|0;if(r()<.2)lado*=-1;}e.mov=ag(-dy*lado-(d<T.al+6?dx*.8:0),dx*lado-(d<T.al+6?dy*.8:0));e.dev=1;return e;}
    if(m.cego>0){if(--t<=0){t=8;mov=1+(r()*16|0);}e.mov=mov;e.dev=1;return e;}
    if(T.longe){const ve=L.ve(m,o);if(vez>0&&esp<=0&&ve&&d<T.al+20&&m.arma<=0&&m.rec<=0&&(!T.chama||L.m.filter(q=>q.time===m.time&&L.vivo(q)).length<7)){e.lan=1;esp=20+r()*40|0;return e;}if(--t<=0){t=8+r()*12|0;if(r()<.3)lado*=-1;let vx,vy;if(!ve||d>T.longe+24)[vx,vy]=L.rumo(m,o.x,o.y);else if(d<T.longe-14){vx=-dx-dy*lado*.6;vy=-dy+dx*lado*.6;}else{vx=-dy*lado;vy=dx*lado;}mov=ag(vx,vy);if(L.f.sol[((m.y+DY[(mov-1)*4]*9)|0)*L.W+((m.x+DX[(mov-1)*4]*9)|0)])lado*=-1;}e.mov=mov;if(m.arma>0)e.mov=0;return e;}
    if(m.rec>0){e.mov=ag(-dx-dy*lado,-dy+dx*lado);e.dev=1;return e;}
    if(d<T.al+3&&r()<(m.tipo==='morcego'?.4:.24)&&(T.voa||L.ve(m,o))){e.lan=1;return e;}
    if(--t<=0){t=6+r()*8|0;if(r()<.25)lado*=-1;let [vx,vy]=L.rumo(m,o.x,o.y);const l=Math.sqrt(vx*vx+vy*vy)+.1;vx/=l;vy/=l;if(d<T.al+26){vx+=-dy/d*lado*.8;vy+=dx/d*lado*.8;}if(m.tipo==='morcego'){vx+=(r()-.5)*1.6;vy+=(r()-.5)*1.6;}
      // não anda em cima da turma: cada um vem por um lado
      for(const q of L.m)if(q!==m&&q.time===m.time&&L.vivo(q)){const X=m.x-q.x,Y=m.y-q.y,k=X*X+Y*Y;if(k<260&&k>.1){vx+=X/Math.sqrt(k)*.7;vy+=Y/Math.sqrt(k)*.7;}}
      if(m.afe!==0)for(let k=0;k<8;k++){const c=((m.y+DY[k*8]*8)|0)*L.W+((m.x+DX[k*8]*8)|0),R=(L.f.lava[c]||0)*2+(L.f.q[0][c]||0);vx-=DX[k*8]*R;vy-=DY[k*8]*R;}
      mov=ag(vx,vy);}e.mov=mov;return e;};}
/* guardião: corpo grande, golpes anunciados e três fases.
   op.golpes = o que sabe fazer | op.auras = elemento em volta dele em cada fase (o mesmo elemento o alimenta) */
function chefe(s,n,op){const r=sorteio(s),G=op.golpes,b={esp:50,mov:0,t:0,lado:1,fase:0,ult:'',fila:[]};
  return(L,i)=>{const m=L.m[i],o=L.alvo(i),e=nada();if(!o)return e;const dx=o.x-m.x,dy=o.y-m.y,d=Math.sqrt(dx*dx+dy*dy)+.01,ux=dx/d,uy=dy/d,ve=L.ve(m,o),F=op.forca||1;e.mira=angulo(dx,dy);e.el=m.el;
    const fase=m.hp>m.max*.66?0:m.hp>m.max*.33?1:2;if(fase>b.fase){b.fase=fase;if(op.auras){m.aura=op.auras[fase%op.auras.length];}b.esp=34;m.tonto=0;m.inv=null;L.ev('fase',{i,n:fase,el:m.aura,x:m.x,y:m.y});L.avisa({tipo:'onda',x:m.x,y:m.y,r:6,v:1.5,max:70,t:12,d:10*F,k:4,el:m.aura>=0?m.aura:m.el,de:m});if(op.chama)L.ev('chama_',{i,n:op.chama[fase]||0,x:m.x,y:m.y});return e;}
    if(m.tonto>0||m.gelo>0||m.inv){b.fila=[];return e;}
    // sequência em andamento
    for(const q of b.fila)q.t--;const ja=b.fila.filter(q=>q.t<=0);b.fila=b.fila.filter(q=>q.t>0);for(const q of ja)q.f();if(b.fila.length){m.conj=Math.max(m.conj,4);return e;}
    if(--b.esp<=0){let l=G.filter(g=>g!==b.ult);if(d>70)l=l.filter(g=>g!=='pancada');if(d<34&&G.includes('pancada')&&r()<.5)l=['pancada'];if(!ve)l=l.filter(g=>['investida','chuva','onda','raiz'].includes(g));if(!l.length)l=['onda'];const g=l[(r()*l.length)|0];b.ult=g;b.esp=Math.max(16,46-n*7-fase*7+r()*20|0);const el=m.aura>=0?m.aura:m.el,depois=(t,f)=>b.fila.push({t,f}),v=fase*.16+1;
      m.girou=12;if(g==='pancada'){L.avisa({tipo:'circulo',x:m.x+ux*10,y:m.y+uy*9,r:29,t:24-fase*3,d:20*F,k:6,el:-1,tonto:10,de:m});depois(26-fase*3,()=>{m.lanc=10;L.avisa({tipo:'onda',x:m.x,y:m.y,r:12,v:1.5*v,max:74,t:1,d:11*F,k:3,el,de:m});if(fase>1)depois(16,()=>L.avisa({tipo:'onda',x:m.x,y:m.y,r:12,v:1.6*v,max:74,t:1,d:11*F,k:3,el,de:m}));});}
      else if(g==='investida'){const lar=9,ll=L.raio_(m.x,m.y,ux,uy,120);L.avisa({tipo:'linha',x:m.x,y:m.y,dx:ux,dy:uy,l:ll,w:lar,t:25-fase*4,so:1,de:m});depois(25-fase*4,()=>{m.inv={dx:ux,dy:uy,t:40,v:4.3*v,d:22*F,ja:[]};L.ev('bote',{i,x:m.x,y:m.y});});}
      else if(g==='leque'){const q=3+fase*2;for(let z=0;z<(fase>0?2:1);z++)depois(12+z*16,()=>{const a=angulo(o.x-m.x,o.y-m.y);m.lanc=8;for(let k=0;k<q;k++){const w=(a+Math.round((k-(q-1)/2)*4)+64+(z?2:0))&63,R=RAJ[el];L.proj.push({x:m.x+DX[w]*10,y:m.y+DY[w]*9,vx:DX[w]*R.v*.72,vy:DY[w]*R.v*.72,el,b:-1,de:m,vida:R.l+14});}L.ev('lanca',{el,b:-1,i,x:m.x,y:m.y});});}
      else if(g==='chuva'){const q=3+fase*2;for(let k=0;k<q;k++)depois(1+k*(9-fase*2),()=>{const X=k%2?o.x+(r()-.5)*50:o.x+o.vx*16,Y=k%2?o.y+(r()-.5)*44:o.y+o.vy*16;L.avisa({tipo:'circulo',ceu:1,x:Math.max(9,Math.min(L.W-9,X)),y:Math.max(16,Math.min(L.H-9,Y)),r:15,t:26-fase*3,d:15*F,k:3,el,de:m});});}
      else if(g==='onda'){for(let z=0;z<=fase;z++)depois(6+z*18,()=>{m.lanc=8;L.avisa({tipo:'onda',x:m.x,y:m.y,r:8,v:1.7*v,max:96,t:8,d:12*F,k:4,el,de:m});});}
      else if(g==='raiz'){const w=[0,16,32,48].map(a=>(a+(fase%2?8:0))&63);for(const a of w)L.avisa({tipo:'linha',x:m.x,y:m.y,dx:DX[a],dy:DY[a],l:L.raio_(m.x,m.y,DX[a],DY[a],110),w:7,t:26-fase*3,d:16*F,k:3,el,de:m});if(fase>0)depois(18,()=>{for(const a of w)L.avisa({tipo:'linha',x:m.x,y:m.y,dx:DX[(a+8)&63],dy:DY[(a+8)&63],l:L.raio_(m.x,m.y,DX[(a+8)&63],DY[(a+8)&63],110),w:7,t:24-fase*3,d:16*F,k:3,el,de:m});});}
      else if(g==='jato'){depois(18,()=>{b.jato=34+fase*10;});}
      return e;}
    if(b.jato>0){b.jato--;const J=JATO[m.el];if(J.l&&ve&&d<J.l+14){m.jl=Math.max(m.jl,20);e.dev=1;m.conj=8;const l=L.raio_(m.x,m.y,ux,uy,54);for(let k=8+(L.t%3)*4;k<l;k+=10)L.f.sopra(m.x+ux*k,m.y+uy*k,4.4,ux*5,uy*5,m.el,.6,.7);if(L.t%4===0&&d<l+6)L.acerta(o,3.2*F,m.el,{jato:1,de:m,kx:ux*.5,ky:uy*.5,marca:.16});}}
    if(--b.t<=0){b.t=10+r()*14|0;if(r()<.3)b.lado*=-1;let [vx,vy]=L.rumo(m,o.x,o.y);const l=Math.sqrt(vx*vx+vy*vy)+.1;const q=d>50||!ve?1:d<26?-.5:.2;vx=vx/l*q-uy*b.lado*.6;vy=vy/l*q+ux*b.lado*.6;b.mov=ag(vx,vy);}e.mov=b.mov;return e;};}
Object.assign(N,{ESTILOS,cabeca,instinto,chefe,abrigo});if(typeof module!=='undefined')module.exports=N;
})(typeof globalThis!=='undefined'?globalThis:this);
