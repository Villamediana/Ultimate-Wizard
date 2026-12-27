// MENTES — como pensam os rivais, as criaturas e os guardiões. Usa só o que o núcleo mostra; nada de tela.
(function(raiz){
'use strict';
const N=raiz.Nucleo,{q2,FOGO,AGUA,AR,TERRA,JATO,RAJ,DX,DY,OPOSTO,angulo,sorteio,nada,TIPOS}=N,ag=(x,y)=>((angulo(x,y)+2)>>2)%16+1;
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
      const al=(JATO[b.el].l||40)*(op.sabe||m.sabe?(L.lv(m,b.el).jl||1)*.8:1);b.seg=ve&&m.fol>28&&d<al+4&&r()<S.j*(.6+k0*.4)?1:0;const q=r();b.lan=!b.seg&&(ve||r()<.2)&&m.fol>24&&q<S.r*(.55+k0*.4)?1:0;b.gir=!b.seg&&!b.lan&&ve&&m.fol>44&&d<60&&r()<S.g*(.25+k0*.5)?1:0;if(b.seg)b.t=Math.max(b.t,20);
      if(L.gesto&&!m.livre&&(b.seg||b.lan||b.gir)){const h=m.mao;if(h&&!h.tipo&&r()<.55&&!imune(o,h.el))b.el=h.el;let s=b.gir?b.el+4:b.el;if(n>=(op.esp??2)&&r()<.24){const x=8+m.els[(r()*m.els.length)|0];if(x===9?m.hp<m.max*.6&&m.cdc<=0:x===11?m.casca<=0:!imune(o,x&3))s=x;}if(n>=1.3&&!m.esc&&m.casca<=0&&r()<.13+n*.04){const c=[12,13,14].filter(x=>m.els.includes(x&3)&&(o.el===0?x<14:o.el===1?x===13:x===14));if(c.length)s=c[(r()*c.length)|0];}else if(n>=1.6&&m.els.includes(TERRA)&&d<80&&r()<.14)s=15;if(!(h&&(h.s===s||!h.tipo&&s<4&&h.el===s))){b.sb=s;b.tr=b.tt=(op.traco||Math.max(8,24-n*4|0))+(r()*6|0);b.t+=b.tr;}}}
    // esquiva do que vem voando, do jato e do golpe anunciado no chão
    if(m.erec<=0&&m.esq<=0&&m.fol>24&&m.gelo<=0){let p=0,fx=dx,fy=dy;for(const w of L.proj)if(w.de.time!==m.time){const X=m.x-w.x,Y=m.y-w.y,l=Math.sqrt(X*X+Y*Y)+.1;if(l<32&&(X*w.vx+Y*w.vy)/l>2)p=1;}if(o.segt>6&&d<44&&ve)p=1;for(const a of L.avisos)if(a.tipo==='circulo'&&a.de&&a.de.time!==m.time&&a.t<14){const X=m.x-a.x,Y=m.y-a.y;if(X*X+Y*Y<a.r*a.r){p=2;fx=-Y;fy=X;}}if(p&&r()<(p>1?.25:.03)+k0*.19*S.e){e.esq=1;b.mov=(((angulo(fx,fy)+(r()<.5?16:48))&63)>>2)+1;b.t=8;}}
    const t=d/4*(.15+k0*.85),er=(1-k0)*8+.6+(m.cego>0?26:0);e.mira=angulo(dx+o.vx*t+(r()-.5)*er*2,dy+o.vy*t+(r()-.5)*er*2);e.mov=b.mov;e.el=b.el;
    if(L.gesto&&!m.livre){if(m.gelo>0||m.tonto>0){if(b.tr>0)b.seg=b.lan=b.gir=0;b.tr=0;m.traco=null;}if(b.tr>0){b.tr--;m.traco={s:b.sb,k:1-b.tr/b.tt};if(b.tr===0){e.des=b.sb+1;m.traco=null;}e.dev=1;return e;}const h=m.mao;if(!h){b.lan=b.gir=0;}else if(h.tipo||h.b>=0){e.lan=(b.seg||b.lan||b.gir)&&ve?1:0;if(e.lan)b.seg=b.lan=b.gir=0;return e;}}
    e.seg=b.seg&&m.fol>4&&ve?1:0;e.lan=b.lan;e.gir=b.gir;b.lan=b.gir=0;return e;};}
// criaturas: as de perto cercam e avisam; as de longe procuram distância e linha limpa
function instinto(s){const r=sorteio(s);let t=0,lado=r()<.5?1:-1,mov=0,esp=20+r()*50|0;return(L,i)=>{const m=L.m[i],T=TIPOS[m.tipo],o=L.alvo(i),e=nada();if(!o)return e;const dx=o.x-m.x,dy=o.y-m.y,d=Math.sqrt(dx*dx+dy*dy)+.01;if(!m.viu){if(d<(m.vista||78)&&L.ve(m,o)||m.hp<m.max)m.viu=1;else return e;}
    e.mira=T.tiro?angulo(dx+o.vx*d/3.4*.8,dy+o.vy*d/3.4*.8):angulo(dx,dy);if(esp>0)esp--;if(m.oculto>0)return e;
    // desvia do que vem voando
    if(T.ag&&!(m.cdp>0)&&m.arma<=0&&m.bote<=0&&m.gelo<=0&&m.tonto<=0&&m.preso<=0)for(const p of L.proj)if(p.de.time!==m.time&&p.visto!==m){const X=m.x-p.x,Y=m.y-p.y,l=X*X+Y*Y;if(l<1300&&X*p.vx+Y*p.vy>0){p.visto=m;if(r()<T.ag){const s=(X*-p.vy+Y*p.vx)>0?1:-1;L.pula(m,-p.vy*s,p.vx*s);}break;}}
    // reza o próprio escudo de magia
    if(m.bruxo&&!m.esc&&L.t>(m.cde||0)&&d<96&&r()<.02){m.cde=L.t+520;L.escuda(m,m.afe>=0&&m.afe<3?m.afe:(r()*3)|0,{n:2,t:300,nv:2});}
    // bate em sequência enquanto o alvo continua ao alcance
    if(T.combo&&m.rec>2&&m.rec<T.rec&&(m.cb||0)<T.combo-1&&d<T.al+16&&L.ve(m,o)&&r()<.55){m.cb=(m.cb||0)+1;m.rec=0;m.arma=Math.max(5,T.arma*.55|0);m.gx=DX[e.mira];m.gy=DY[e.mira];L.ev('arma',{i,x:m.x,y:m.y});return e;}if(T.combo&&m.rec<=0&&m.arma<=0&&m.bote<=0)m.cb=0;
    // levanta a guarda quando o outro está com magia na mão
    // a guarda cansa: segura pouco mais de um segundo e abre uma brecha maior que isso
    if(T.guarda&&m.arma<=0&&m.bote<=0&&m.rec<=0&&!(m.quebrada>0)){if(!(m.guarda>0)&&L.t>(m.cdg||0)&&(o.segt>2&&d<96||o.mao&&d<84&&d>T.al+4&&r()<.06)){m.guarda=36;m.cdg=L.t+36+62;}if(m.guarda>0){e.mov=ag(dx,dy);e.dev=1;if(d<T.al)m.guarda=0;return e;}}
    if(T.sumir&&d>34&&d<120&&m.arma<=0&&m.rec<=0&&L.t>(m.cds||0)&&L.ve(m,o)&&r()<.05){m.cds=L.t+190;L.surge(m,o);t=0;return e;}
    if(T.carga&&d>38&&d<118&&m.arma<=0&&m.rec<=0&&m.bote<=0&&L.t>(m.cdc_||0)&&L.ve(m,o)&&r()<.05){m.cdc_=L.t+170;const ux=dx/d,uy=dy/d;L.avisa({tipo:'linha',x:m.x,y:m.y,dx:ux,dy:uy,l:L.raio_(m.x,m.y,ux,uy,110),w:9,t:20,so:1,de:m});m.rec=20;L.agenda.push({t:20,f:()=>{if(!L.vivo(m)||m.gelo>0||m.tonto>0||m.preso>0)return;m.gx=ux;m.gy=uy;m.bote=24;m.bateu=0;m.rec=0;L.ev('bote',{i,x:m.x,y:m.y});}});return e;}
    // a turma ataca por vez: quem não tem a vez cerca e espera
    let vez=L.juntos||99;for(const q of L.m)if(q!==m&&q.time===m.time&&L.vivo(q)&&(q.arma>0||q.bote>0))vez--;if(vez<=0&&o.eu_&&m.arma<=0&&m.bote<=0&&d<T.al+16&&!T.longe){if(--t<=0){t=8+r()*8|0;if(r()<.2)lado*=-1;}e.mov=ag(-dy*lado-(d<T.al+6?dx*.8:0),dx*lado-(d<T.al+6?dy*.8:0));e.dev=1;return e;}
    if(m.cego>0){if(--t<=0){t=8;mov=1+(r()*16|0);}e.mov=mov;e.dev=1;return e;}
    if(T.longe){const ve=L.ve(m,o);if(vez>0&&esp<=0&&ve&&d<T.al+20&&m.arma<=0&&m.rec<=0&&(!T.chama||L.m.filter(q=>q.time===m.time&&L.vivo(q)).length<7)&&(!T.benze||!m.esc||L.m.some(q=>q!==m&&q.time===m.time&&L.vivo(q)&&!q.esc))){e.lan=1;esp=20+r()*40|0;return e;}if(--t<=0){t=8+r()*12|0;if(r()<.3)lado*=-1;let vx,vy;if(!ve||d>T.longe+24)[vx,vy]=L.rumo(m,o.x,o.y);else if(d<T.longe-14){vx=-dx-dy*lado*.6;vy=-dy+dx*lado*.6;}else{vx=-dy*lado;vy=dx*lado;}mov=ag(vx,vy);if(L.f.sol[((m.y+DY[(mov-1)*4]*9)|0)*L.W+((m.x+DX[(mov-1)*4]*9)|0)])lado*=-1;}e.mov=mov;if(m.arma>0)e.mov=0;return e;}
    if(m.rec>0){e.mov=ag(-dx-dy*lado,-dy+dx*lado);e.dev=1;return e;}
    if(T.flanco){const fr=(DX[o.mira]*-dx+DY[o.mira]*-dy)/d;if(fr>.25&&(m.rod=(m.rod||0)+1)<90&&d<62){if(--t<=0){t=10+r()*10|0;if(r()<.12)lado*=-1;}const q=d<34?-.7:d>50?.7:0;e.mov=ag(-dy/d*lado+dx/d*q,dx/d*lado+dy/d*q);return e;}if(m.arma>0||m.bote>0)m.rod=0;}
    if(d<T.al+3&&r()<(m.tipo==='morcego'?.4:.24)&&(T.voa||L.ve(m,o))){e.lan=1;return e;}
    if(--t<=0){t=6+r()*8|0;if(r()<.25)lado*=-1;let [vx,vy]=L.rumo(m,o.x,o.y);const l=Math.sqrt(vx*vx+vy*vy)+.1;vx/=l;vy/=l;if(d<T.al+26){vx+=-dy/d*lado*.8;vy+=dx/d*lado*.8;}if(m.tipo==='morcego'){vx+=(r()-.5)*1.6;vy+=(r()-.5)*1.6;}
      // não anda em cima da turma: cada um vem por um lado
      for(const q of L.m)if(q!==m&&q.time===m.time&&L.vivo(q)){const X=m.x-q.x,Y=m.y-q.y,k=X*X+Y*Y;if(k<260&&k>.1){vx+=X/Math.sqrt(k)*.7;vy+=Y/Math.sqrt(k)*.7;}}
      if(m.afe!==0)for(let k=0;k<8;k++){const c=((m.y+DY[k*8]*8)|0)*L.W+((m.x+DX[k*8]*8)|0),R=(L.f.lava[c]||0)*2+(L.f.q[0][c]||0);vx-=DX[k*8]*R;vy-=DY[k*8]*R;}
      mov=ag(vx,vy);}e.mov=mov;return e;};}
/* guardião: corpo grande, golpes anunciados e três fases.
   op.golpes = o que sabe fazer | op.auras = elemento em volta dele em cada fase (o mesmo elemento o alimenta) */
function chefe(s,n,op){const r=sorteio(s);let G=op.golpes,vf=1;const b={esp:50,mov:0,t:0,lado:1,fase:0,ult:'',fila:[]};
  return(L,i)=>{const m=L.m[i],o=L.alvo(i),e=nada();m.guardado=1;if(!o)return e;const dx=o.x-m.x,dy=o.y-m.y,d=Math.sqrt(dx*dx+dy*dy)+.01,ux=dx/d,uy=dy/d,ve=L.ve(m,o),F=(op.forca||1)*vf;e.mira=angulo(dx,dy);e.el=m.el;if(m.oculto>0)return e;
    if(op.vira&&!b.virou&&m.hp<m.max*(op.vira.em||.5)){b.virou=1;G=op.vira.golpes;vf=op.vira.forca||1;m.vel=op.vira.vel||1.3;m.virou=1;m.cansa=0;if(op.vira.aura!=null)m.aura=op.vira.aura;b.esp=44;b.fila=[];m.tonto=0;m.inv=null;L.proj=L.proj.filter(p=>p.de===m);L.ev('vira',{i,el:m.aura>=0?m.aura:m.el,x:m.x,y:m.y});L.avisa({tipo:'onda',x:m.x,y:m.y,r:6,v:2.4,max:110,t:16,d:12*F,k:7,el:m.aura>=0?m.aura:m.el,de:m});return e;}
    const fase=m.hp>m.max*.66?0:m.hp>m.max*.33?1:2;if(fase>b.fase){b.fase=fase;if(op.auras){m.aura=op.auras[fase%op.auras.length];}b.esp=34;m.tonto=0;m.inv=null;L.ev('fase',{i,n:fase,el:m.aura,x:m.x,y:m.y});L.avisa({tipo:'onda',x:m.x,y:m.y,r:6,v:1.5,max:70,t:12,d:10*F,k:4,el:m.aura>=0?m.aura:m.el,de:m});if(op.chama)L.ev('chama_',{i,n:op.chama[fase]||0,x:m.x,y:m.y});return e;}
    if(b.seg_>0&&!m.inv&&--b.seg_===0&&m.tonto<=0&&b.um)b.um();if(m.salto)return e;if(m.tonto>0||m.gelo>0||m.inv){if(!m.inv)b.seg_=0;b.fila=[];return e;}
    // sequência em andamento
    for(const q of b.fila)q.t--;const ja=b.fila.filter(q=>q.t<=0);b.fila=b.fila.filter(q=>q.t>0);for(const q of ja)q.f();if(b.fila.length){m.conj=Math.max(m.conj,4);return e;}
    // acabou de bater: fica um instante sem guarda, e é a hora de quem escapou
    if(m.cansa>0&&!m.inv&&!(b.jato>0)){e.mov=0;return e;}
    if(--b.esp<=0){let l=G.filter(g=>g!==b.ult);if(d>70)l=l.filter(g=>g!=='pancada');if(d<34&&G.includes('pancada')&&r()<.5)l=['pancada'];if(!ve)l=l.filter(g=>['investida','chuva','onda','raiz'].includes(g));if(!l.length)l=['onda'];const g=l[(r()*l.length)|0];b.ult=g;b.esp=Math.max(16,46-n*7-fase*7+r()*20|0);const el=m.aura>=0?m.aura:m.el,depois=(t,f)=>b.fila.push({t,f}),v=fase*.16+1;
      m.girou=12;m.mais_=0;const fim=(t,q)=>depois(t,()=>L.cansa_(m,q));if(g==='pancada'){L.avisa({tipo:'circulo',x:m.x+ux*10,y:m.y+uy*9,r:29,t:24-fase*3,d:20*F,k:6,el:-1,tonto:10,de:m});depois(26-fase*3,()=>{m.lanc=10;L.avisa({tipo:'onda',x:m.x,y:m.y,r:12,v:1.5*v,max:74,t:1,d:11*F,k:3,el,de:m});if(fase>1)depois(16,()=>L.avisa({tipo:'onda',x:m.x,y:m.y,r:12,v:1.6*v,max:74,t:1,d:11*F,k:3,el,de:m}));fim(fase>1?22:8,46);});}
      else if(g==='investida'){const lar=9,ll=L.raio_(m.x,m.y,ux,uy,120);L.avisa({tipo:'linha',x:m.x,y:m.y,dx:ux,dy:uy,l:ll,w:lar,t:25-fase*4,so:1,de:m});depois(25-fase*4,()=>{m.inv={dx:ux,dy:uy,t:40,v:4.3*v,d:22*F,ja:[]};L.ev('bote',{i,x:m.x,y:m.y});});}
      else if(g==='leque'){const q=3+fase*2;for(let z=0;z<(fase>0?2:1);z++)depois(12+z*16,()=>{const a=angulo(o.x-m.x,o.y-m.y);m.lanc=8;for(let k=0;k<q;k++){const w=(a+Math.round((k-(q-1)/2)*4)+64+(z?2:0))&63,R=RAJ[el];L.proj.push({x:m.x+DX[w]*10,y:m.y+DY[w]*9,vx:DX[w]*R.v*.72,vy:DY[w]*R.v*.72,el,b:-1,de:m,vida:R.l+14});}L.ev('lanca',{el,b:-1,i,x:m.x,y:m.y});});fim(fase>0?36:20,26);}
      else if(g==='chuva'){const q=3+fase*2;for(let k=0;k<q;k++)depois(1+k*(9-fase*2),()=>{const X=k%2?o.x+(r()-.5)*50:o.x+o.vx*16,Y=k%2?o.y+(r()-.5)*44:o.y+o.vy*16;L.avisa({tipo:'circulo',ceu:1,x:Math.max(9,Math.min(L.W-9,X)),y:Math.max(16,Math.min(L.H-9,Y)),r:15,t:26-fase*3,d:15*F,k:3,el,de:m});});fim(q*(9-fase*2)+6,28);}
      else if(g==='onda'){for(let z=0;z<=fase;z++)depois(6+z*18,()=>{m.lanc=8;L.avisa({tipo:'onda',x:m.x,y:m.y,r:8,v:1.7*v,max:96,t:8,d:12*F,k:4,el,de:m});});fim(16+fase*18,28);}
      else if(g==='raiz'){const w=[0,16,32,48].map(a=>(a+(fase%2?8:0))&63);for(const a of w)L.avisa({tipo:'linha',x:m.x,y:m.y,dx:DX[a],dy:DY[a],l:L.raio_(m.x,m.y,DX[a],DY[a],110),w:7,t:26-fase*3,d:16*F,k:3,el,de:m});if(fase>0)depois(18,()=>{for(const a of w)L.avisa({tipo:'linha',x:m.x,y:m.y,dx:DX[(a+8)&63],dy:DY[(a+8)&63],l:L.raio_(m.x,m.y,DX[(a+8)&63],DY[(a+8)&63],110),w:7,t:24-fase*3,d:16*F,k:3,el,de:m});});fim(fase>0?46:28,30);}
      else if(g==='guarda'){L.escuda(m,el<3?el:0,{n:3+fase,t:300,nv:3+Math.min(1,fase)});b.esp=26;}
      else if(g==='corte'){let k=0;const um=()=>{const X=o.x-m.x,Y=o.y-m.y,q=Math.sqrt(X*X+Y*Y)+.1,vx=X/q,vy=Y/q;L.avisa({tipo:'linha',x:m.x,y:m.y,dx:vx,dy:vy,l:L.raio_(m.x,m.y,vx,vy,62),w:8,t:12,so:1,de:m});depois(12,()=>{m.inv={dx:vx,dy:vy,t:11,v:5.4,d:14*F,ja:[]};L.ev('bote',{i,x:m.x,y:m.y});if(++k<3+fase){b.seg_=9;m.mais_=1;}else m.mais_=0;});};b.um=um;um();}
      else if(g==='salto'){const X=Math.max(12,Math.min(L.W-12,o.x+o.vx*14)),Y=Math.max(20,Math.min(L.H-12,o.y+o.vy*14));if(!L.livre(X,Y,m)){b.esp=6;return e;}L.avisa({tipo:'circulo',x:X,y:Y,r:25,t:24,d:22*F,k:7,el:-1,tonto:12,de:m});depois(4,()=>{m.salto={x:X,y:Y,x0:m.x,y0:m.y,t:19,t0:19};});depois(25,()=>{L.ev('tremor',{x:m.x,y:m.y,i,r:1.4});L.f.trinca(m.x,m.y,16,1);L.avisa({tipo:'onda',x:m.x,y:m.y,r:12,v:1.9,max:70,t:1,d:11*F,k:4,el,de:m});fim(8,46);});}
      else if(g==='sumir'){L.surge(m,o);depois(30,()=>{L.avisa({tipo:'circulo',x:m.x,y:m.y,r:28,t:16,d:18*F,k:6,el,de:m});fim(20,34);});}
      else if(g==='jato'){depois(18,()=>{b.jato=34+fase*10;});}
      return e;}
    if(b.jato>0){b.jato--;const J=JATO[m.el];if(J.l&&ve&&d<J.l+14){m.jl=Math.max(m.jl,20);e.dev=1;m.conj=8;const l=L.raio_(m.x,m.y,ux,uy,54);for(let k=8+(L.t%3)*4;k<l;k+=10)L.f.sopra(m.x+ux*k,m.y+uy*k,4.4,ux*5,uy*5,m.el,.6,.7);if(L.t%4===0&&d<l+6)L.acerta(o,3.2*F,m.el,{jato:1,de:m,kx:ux*.5,ky:uy*.5,marca:.16});}}
    if(--b.t<=0){b.t=10+r()*14|0;if(r()<.3)b.lado*=-1;let [vx,vy]=L.rumo(m,o.x,o.y);const l=Math.sqrt(vx*vx+vy*vy)+.1;const q=d>50||!ve?1:d<26?-.5:.2;vx=vx/l*q-uy*b.lado*.6;vy=vy/l*q+ux*b.lado*.6;b.mov=ag(vx,vy);}e.mov=b.mov;return e;};}
/* gigante: fica no fundo da sala com duas mãos (ou caudas) que são alvos à parte.
   O corpo só sente de verdade quando as duas quebram, ou quando ele abre a boca. */
function gigante(s,op){const r=sorteio(s),b={esp:70,fase:0,fila:[],maos:null,ult:''};let G=op.golpes;
  return(L,i)=>{const m=L.m[i],o=L.alvo(i),e=nada();if(!b.maos){b.x=m.x;b.y=m.y;m.aberto=0;b.maos=[-1,1].map(l=>{const h=L.entra({x:m.x+l*40,y:m.y+18,tipo:'mao',time:m.time,forma:m.forma,hp:op.mao||120});h.lado=l;h.est='paira';h.t_=0;h.ult=h.hp;h.calmo=1;h.alto_=30;h.dono=m;h.viu=1;h.ia=()=>nada();return h;});}
    m.z=2;m.vx=m.vy=0;m.tonto=m.preso=m.gelo=m.cego=m.lento=m.poeira=0;const F=op.forca||1,X0=m.x,y0=m.y,quebr=h=>h.est==='quebrada';
    for(const h of b.maos){h.z=2;h.vx=h.vy=h.kx=h.ky=0;h.tonto=h.preso=h.gelo=0;if(h.hp<h.ult){L.fere(m,(h.ult-h.hp)*.38,-1,1);h.ult=h.hp;}
      if(!quebr(h)&&h.hp<h.max*.06){h.hp=1;h.ult=1;h.est='quebrada';h.t_=300;h.calmo=1;L.ev('quebra',{tipo:'pilar',x:h.x,y:h.y,k:{}});L.ev('tremor',{x:h.x,y:h.y,i,r:1});}
      h.t_--;const lx=X0+h.lado*42,ly=y0+20;if(h.est==='paira'){h.x+=(lx-h.x)*.12;h.y+=(ly-h.y)*.12;h.alto_+=(30+N.sen(L.t*.08+h.lado)*4-h.alto_)*.15;h.calmo=1;}
      else if(h.est==='mira'){const q=.16+b.fase*.03;h.x+=(h.ax-h.x)*q;h.y+=(h.ay-h.y)*q;h.alto_+=(38-h.alto_)*.2;if(h.t_>9&&o){h.ax=o.x+o.vx*6;h.ay=o.y+o.vy*6;}if(h.t_===9)L.avisa({tipo:'circulo',x:h.ax,y:h.ay,r:21,t:9,d:21*F,k:6,el:-1,tonto:10,de:m});if(h.t_<=3)h.alto_*=.45;if(h.t_<=0){h.alto_=0;h.est='chao';h.t_=52-b.fase*7;h.calmo=0;L.ev('golpe',{x:h.x,y:h.y,r:20,el:-1});L.f.trinca(h.x,h.y,14,1);if(b.fase>0)L.avisa({tipo:'onda',x:h.x,y:h.y,r:12,v:1.7,max:58,t:1,d:10*F,k:3,el:m.afe,de:m});}}
      else if(h.est==='chao'){h.calmo=0;h.alto_=0;if(h.t_<=0)h.est='paira';}
      else if(h.est==='varre'){h.calmo=0;h.alto_=0;if(h.t_>0){h.x=h.lado<0?10:L.W-10;h.y+=(h.ay-h.y)*.3;}else{h.x-=h.lado*(3.6+b.fase*.6);if(L.t%3===0)L.f.sopra(h.x,h.y,6,-h.lado*3,0,m.afe,.5,.2);if(o&&!h.pg&&q2(o.x-h.x)+q2(o.y-h.y)<300){if(o.esq>0)L.ev('escapou',{i:L.m.indexOf(o),x:o.x,y:o.y});else{L.acerta(o,19*F,-1,{de:m,kx:-h.lado*7,ky:0});}h.pg=1;}if(h.x<8||h.x>L.W-8){h.est='chao';h.t_=24;h.pg=0;}}}
      else if(h.est==='palma'){h.calmo=h.t_>0?1:0;h.alto_=0;if(h.t_>0){h.x+=(h.ax-h.x)*.2;h.y+=(h.ay-h.y)*.2;}else{h.x+=(h.bx-h.x)*.5;if(h.t_<-34)h.est='paira';}}
      else if(quebr(h)){h.x+=(X0+h.lado*46-h.x)*.1;h.y+=(y0+22-h.y)*.1;h.alto_*=.7;h.calmo=1;if(h.t_<=0){h.hp=h.max*.8;h.ult=h.hp;h.est='paira';}}}
    const dois=b.maos.every(quebr);if(dois&&!b.dois){b.dois=1;m.aberto=230;L.ev('abriu_',{i,x:m.x,y:m.y});for(const h of b.maos)h.t_=240;}if(!dois)b.dois=0;if(m.aberto>0)m.aberto--;m.fechado=m.aberto<=0&&!m.oculto_;if(!o)return e;
    if(q2(o.x-m.x)+q2((o.y-m.y)*1.3)<760&&!m.oculto_){const l=Math.sqrt(q2(o.x-m.x)+q2(o.y-m.y))+.1;o.kx+=(o.x-m.x)/l*1.6;o.ky+=(o.y-m.y)/l*1.6+.8;}
    const fase=m.hp>m.max*.62?0:m.hp>m.max*.30?1:2;if(fase>b.fase){b.fase=fase;m.nfase=fase;if(op.vira&&fase===1)G=op.vira;if(op.els)m.afe=op.els[fase%op.els.length];b.esp=60;b.fila=[];m.aberto=0;b.sopro=0;m.oculto_=0;m.calmo=0;for(const h of b.maos){h.hp=h.max;h.ult=h.hp;h.est='paira';}L.proj=L.proj.filter(p=>p.de.time!==m.time);L.ev('vira',{i,el:m.afe,x:m.x,y:m.y});L.avisa({tipo:'onda',x:m.x,y:m.y,r:20,v:2.4,max:170,t:20,d:12*F,k:7,el:m.afe,de:m});if(op.chama)L.ev('chama_',{i,n:op.chama[fase]||0,x:m.x,y:m.y+34});return e;}
    // boca aberta: um sopro que varre a sala e acompanha devagar quem foge. coluna protege
    if(b.sopro>0){b.sopro--;m.aberto=Math.max(m.aberto,3);m.sopra=1;const al=N.atg(o.y-b.by,o.x-m.x);let q=((al-b.ang+9.4248)%6.2832)-3.1416;b.ang+=Math.max(-.022-b.fase*.006,Math.min(.022+b.fase*.006,q));const ux=N.cosn(b.ang),uy=N.sen(b.ang),l=L.raio_(m.x+ux*22,b.by+uy*16,ux,uy,170);for(let k=(L.t%3)*5;k<l;k+=14)L.f.sopra(m.x+ux*(22+k),b.by+uy*(16+k),6.5,ux*6,uy*6,m.afe,.75,.8);if(L.t%4===0){const X=o.x-m.x-ux*22,Y=o.y-b.by-uy*16,a=X*ux+Y*uy;if(a>-6&&a<l+6&&Math.abs(X*uy-Y*ux)<10)L.acerta(o,4.4*F,m.afe,{jato:1,de:m,kx:ux*.8,ky:uy*.8,marca:.2});}if(b.sopro<=0){m.sopra=0;m.aberto=80;b.esp=70;}return e;}
    for(const q of b.fila)q.t--;const ja=b.fila.filter(q=>q.t<=0);b.fila=b.fila.filter(q=>q.t>0);for(const q of ja)q.f();
    if(--b.esp>0||m.aberto>30&&dois)return e;const depois=(t,f)=>b.fila.push({t,f}),liv=b.maos.filter(h=>h.est==='paira');let l=G.filter(g=>g!==b.ult);if(!liv.length)l=l.filter(g=>!['soco','dois','palmas','varre'].includes(g));if(liv.length<2)l=l.filter(g=>g!=='palmas'&&g!=='dois');if(!l.length)l=['cuspe'];const g=l[(r()*l.length)|0];b.ult=g;b.esp=Math.max(34,86-fase*20+r()*24|0);
    const soca=(h,t)=>{h.est='mira';h.t_=t;h.ax=o.x;h.ay=o.y;};
    if(g==='soco')soca(liv.sort((p,q)=>Math.abs(p.x-o.x)-Math.abs(q.x-o.x))[0],34-fase*5);
    else if(g==='dois'){soca(liv[0],32-fase*4);depois(20-fase*3,()=>{if(liv[1].est==='paira')soca(liv[1],30-fase*4);});b.esp+=20;}
    else if(g==='palmas'){const Y=Math.max(m.y+30,o.y);L.avisa({tipo:'linha',x:Math.max(4,o.x-64),y:Y,dx:1,dy:0,l:Math.min(L.W-6-Math.max(4,o.x-64),128),w:12,t:30-fase*4,d:23*F,k:4,el:-1,de:m});for(const h of liv){h.est='palma';h.t_=30-fase*4;h.ax=o.x+h.lado*62;h.ay=Y;h.bx=o.x+h.lado*11;}}
    else if(g==='varre'){const h=liv[(r()*liv.length)|0],Y=Math.max(m.y+32,Math.min(L.H-14,o.y));h.est='varre';h.t_=32-fase*4;h.ay=Y;h.pg=0;L.avisa({tipo:'linha',x:4,y:Y,dx:1,dy:0,l:L.W-8,w:11,t:32-fase*4,so:1,de:m});}
    else if(g==='sopro'){b.by=m.y+6;b.ang=N.atg(o.y-b.by,o.x-m.x);const ux=N.cosn(b.ang),uy=N.sen(b.ang);m.conj=20;L.ev('carrega',{i,x:m.x,y:m.y,el:m.afe});L.avisa({tipo:'linha',x:m.x+ux*20,y:b.by+uy*14,dx:ux,dy:uy,l:L.raio_(m.x+ux*22,b.by+uy*16,ux,uy,170),w:10,t:34-fase*4,so:1,de:m});depois(34-fase*4,()=>{b.sopro=70+fase*22;});b.esp=40;}
    else if(g==='cuspe'){const q=5+fase*2,a0=angulo(o.x-m.x,o.y-m.y);for(let z=0;z<1+fase;z++)depois(1+z*18,()=>{for(let k=0;k<q;k++){const w=(a0+Math.round((k-(q-1)/2)*(4-z*.6))+64)&63,R=RAJ[m.afe];L.proj.push({x:m.x+DX[w]*24,y:m.y+DY[w]*18,vx:DX[w]*R.v*.62,vy:DY[w]*R.v*.62,el:m.afe,b:-1,de:m,vida:70,l0:70,t:1.2,dano:1.1*F,nv:2,ja:[],k:0});}L.ev('lanca',{el:m.afe,b:-1,i,x:m.x,y:m.y});});m.aberto=Math.max(m.aberto,26);}
    else if(g==='chuva'){const q=7+fase*4;for(let k=0;k<q;k++)depois(1+k*5,()=>{const X=k%3?14+r()*(L.W-28):o.x+o.vx*10,Y=k%3?m.y+30+r()*(L.H-m.y-44):o.y+o.vy*10;L.avisa({tipo:'circulo',ceu:1,x:X,y:Math.min(L.H-10,Y),r:15,t:28-fase*3,d:15*F,k:3,el:m.afe,de:m});});}
    else if(g==='raiz'){const w=[8,16,24].map(a=>a+(fase%2?4:0));for(const a of [...w,2+r()*8|0,24+r()*6|0])L.avisa({tipo:'linha',x:m.x,y:m.y+12,dx:DX[a&63],dy:DY[a&63],l:L.raio_(m.x,m.y+20,DX[a&63],DY[a&63],180),w:7,t:28-fase*3,d:17*F,k:3,el:m.afe,de:m});}
    else if(g==='chama')L.ev('chama_',{i,n:2+fase,x:m.x,y:m.y+34});
    else if(g==='mergulha'){m.oculto_=1;m.calmo=1;L.ev('geiser',{x:m.x,y:m.y,r:2});for(const h of b.maos)if(h.est!=='quebrada')h.est='paira';depois(44,()=>{const x=[L.W*.26,L.W*.5,L.W*.74].filter(x=>Math.abs(x-m.x)>10)[(r()*2)|0];m.x=m.sx=x;L.ev('fumaca',{x,y:m.y});});depois(66,()=>{m.oculto_=0;m.calmo=0;L.ev('geiser',{x:m.x,y:m.y,r:2.2});L.avisa({tipo:'onda',x:m.x,y:m.y,r:18,v:2.2,max:110,t:1,d:13*F,k:7,el:m.afe,de:m});});b.esp=96;}
    return e;};}
/* mago que joga como gente: usa os símbolos que sabe, emenda dois desenhos e escolhe as misturas mais crescidas.
   n perícia (1 fraco, 4 forte) | op.sabe símbolos | op.mist quanto gosta de misturar */
function mestre(s,n,op={}){const r=sorteio(s^77),cab=cabeca(s,n,op.estilo||'equilibrado',{traco:op.traco||Math.max(9,26-n*4|0),esp:1.4,...op});let em=null;
  return(L,i)=>{const m=L.m[i],sabe=op.sabe||m.sabe,o=cab(L,i);o.gir=0;const tem=q=>!sabe||sabe.includes(q);if(o.des&&!tem(o.des-1)){const l=sabe.filter(q=>(q&3)===((o.des-1)&3)&&q<9);o.des=l.length?l[(r()*l.length)|0]+1:sabe[(r()*sabe.length)|0]+1;}
    if(em){const e={...nada(),mov:o.mov,mira:o.mira,esq:o.esq,el:o.el};if(m.gelo>0||m.tonto>0){em=null;return e;}m.traco={s:em.b,k:1-em.t/em.tt};if(--em.t<=0){e.des=em.b+1;em=null;m.traco=null;}return e;}
    if(o.des&&sabe&&sabe.length>1&&r()<(op.mist??(.22+n*.09))){const a=o.des-1;let b=-1,v=-1;for(let k=0;k<4;k++){const q=sabe[(r()*sabe.length)|0];if(q===a)continue;const nota=((m.mf&&m.mf[N.chaveFusao(a,q)])||1)+r()*(4-n)*.6+(q>7?.4:0);if(nota>v){v=nota;b=q;}}if(b>=0)em={b,t:Math.max(8,24-n*4|0),tt:Math.max(8,24-n*4|0)};}
    else if(m.mao&&m.mao.s2!=null){const F=N.FUSOES[N.chaveFusao(m.mao.s,m.mao.s2)];if(F&&F.seg)o.seg=1;else if(L.t%13===0)o.lan=1;}
    return o;};}
Object.assign(N,{ESTILOS,cabeca,mestre,instinto,chefe,gigante,abrigo});if(typeof module!=='undefined')module.exports=N;
})(typeof globalThis!=='undefined'?globalThis:this);
