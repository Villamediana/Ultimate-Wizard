// PÁGINA — liga cada cena ao seu quadro e só anima o que está na tela.
{
const $=i=>document.getElementById(i),N=Nucleo,R=Math.random,calmo=matchMedia('(prefers-reduced-motion:reduce)').matches;
const cenas=[];function cena(cv,o){const c={cv,vis:false,...o};cenas.push(c);olho.observe(cv);return c;}
const olho=new IntersectionObserver(l=>l.forEach(e=>{const c=cenas.find(c=>c.cv===e.target);if(c)c.vis=e.intersectionRatio>.12;}),{threshold:[0,.13,.5]});
let ant=0;function roda(t){requestAnimationFrame(roda);if(t-ant<30)return;ant=t-((t-ant)%4);for(const c of cenas){if(!c.vis&&c.feito)continue;if(calmo&&c.feito&&!c.sempre?.())continue;if(!c.feito)for(let i=0;i<(c.antes||0);i++)c.passo();c.passo();c.desenha();c.feito=true;}}
const tam=(cv,w,h)=>{cv.style.aspectRatio=w+'/'+h;};

// ---------- textos do plano ----------
const CB=[['Vapor','Fogo + Água',[0,1],'Nuvem quente que esconde quem está dentro e queima devagar. Boa para fugir e reaparecer.'],['Fornalha','Fogo + Ar',[0,2],'O vento alimenta a chama: ela cresce, clareia e vai mais longe. Também devolve o fogo para quem lançou.'],['Lava','Fogo + Terra',[0,3],'Pedra erguida derrete e vira poça de lava. Fecha caminhos por alguns segundos.'],['Gelo','Água + Ar',[1,2],'O chão congela: quem pisa escorrega e fica lento.'],['Lama','Água + Terra',[1,3],'Prende os pés. É a melhor preparação para uma rajada certeira.'],['Areia','Ar + Terra',[2,3],'Tempestade que arranha e empurra. Desvia tudo o que voa por ela.']];
const CI=[['I','Centelha','Um elemento, jato e rajada'],['II','Aprendiz','O redemoinho'],['III','Ladrão','Segundo elemento e as primeiras combinações'],['IV','Artesão','Muralha: moldar o elemento riscando no chão'],['V','Errante','Terceiro elemento'],['VI','Mestre','Feitiço próprio: junte dois gestos e dê um nome'],['VII','Último','Quarto elemento e o duelo contra o Arquimago']];
$('circ').innerHTML=CI.map(([a,b,c])=>`<li><i>${a}</i><b>${b}</b><span>${c}</span></li>`).join('');
$('grim').innerHTML=CB.map(c=>`<div>?</div>`).join('');
const DE=[['tela','Como segurar o celular',['Em pé','Deitado']],['onde','Onde sai primeiro',['App Android','Navegador']],['roubo','Quem perde um duelo',['Só tem o poder copiado','Perde o poder','Perde só em duelo apostado']],['nivel','O que decide a luta',['Habilidade','Nível pesa mais']],['hist','História',['Capítulos entre os círculos','Só a abertura']]];
let g={};try{g=JSON.parse(localStorage.uw_ok||'{}');}catch{}
$('dec').innerHTML=DE.map(([k,t,o])=>`<fieldset><legend>${t}</legend><div class="op">${o.map((x,i)=>`<label><input type="radio" id="${k}${i}" name="${k}" value="${x}" ${(g[k]||o[0])===x?'checked':''}>${x}</label>`).join('')}</div></fieldset>`).join('')+`<fieldset><legend><label for="nome">Nome do garoto</label></legend><input type="text" id="nome" maxlength="24" placeholder="Ainda sem nome"></fieldset>`;
$('nome').value=g.nome||'';
const resp=()=>{const f=new FormData($('dec')),o={nome:$('nome').value.trim()};DE.forEach(([k])=>o[k]=f.get(k));try{localStorage.uw_ok=JSON.stringify(o);}catch{}$('msg').textContent='Ok no Ultimate Wizard.\n'+DE.map(([k,t])=>`${t}: ${o[k]}`).join('\n')+`\nNome do garoto: ${o.nome||'depois eu digo'}\nPode começar pela etapa 1.`;};
$('dec').addEventListener('input',resp);$('dec').addEventListener('submit',e=>e.preventDefault());resp();
$('copia').onclick=async()=>{let ok=1;try{await navigator.clipboard.writeText($('msg').textContent);}catch{ok=0;const s=getSelection(),r=document.createRange();r.selectNodeContents($('msg'));s.removeAllRanges();s.addRange(r);}$('copia').textContent=ok?'Copiado':'Texto selecionado, é só copiar';setTimeout(()=>$('copia').textContent='Copiar resposta',2200);};

// ---------- medidas dos quadros, antes de a arte chegar ----------
const larga=innerWidth>=820,cw=document.documentElement.clientWidth,CW=Math.max(116,Math.min(300,Math.round(cw/(larga?4.4:3.2)))),CH=larga?Math.min(168,Math.max(140,Math.round(CW*.56))):172;
const DW=larga?224:120,DH=larga?168:180;
[['cCapa',CW,CH],['cFilme',120,180],['cDuelo',DW,DH],['cLab',132,86],['cSom',60,72],['cElenco',larga?240:120,larga?68:136],['cMenu',120,164]].forEach(([i,w,h])=>tam($(i),w,h));

async function pacote(){const r=await fetch('arte.json'),T=+document.documentElement.dataset.b||770000,q=r.body.getReader(),p=[];let n=0;for(;;){const {done,value}=await q.read();if(done)break;p.push(value);n+=value.length;$('barra').firstChild.style.width=Math.min(100,n/T*100)+'%';}return JSON.parse(await new Blob(p).text());}
pacote().then(p=>Arte.carrega(p)).then(comeca).catch(e=>{$('barra').hidden=true;console.error(e);});

function comeca(){$('barra').hidden=true;const {COR,fogueira,climaSala,FOGOS}=Sala,TT=Arte.a.t;
const chama=(f,m,x,y,q=60,k=.2)=>{for(let i=0;i<q;i++){const a=(R()*m.w)|0,b=(R()*m.h)|0;if(m.m[b*m.w+a])f.sopra((x+a)/2,(y+b)/2,1.5,(R()-.5)*.5,-.6-R()*.6,N.FOGO,k,.35);}};
// ---------- capa ----------
{const cv=$('cCapa'),P=new Palco(cv,CW,CH),f=new N.Fluido(150,90);f.it=10;climaSala(P);P.vivo=1.3;const fx=new Efeitos();let t=0,m=null;const X=(300-CW)>>1,Y=6,um=CW>200,PA=[[0,1],[2,0],[1,3],[0,3],[2,1],[3,2]],cx=150,py=Y+(um?120:146),dx=Math.min(CW/2-17,um?86:50);
const T=um?[['ultimate_p',cx-72,Y+22],['wizard_p',cx+15,Y+22]]:[['ultimate_p',cx-36,Y+15],['wizard_p',cx-28,Y+36]];
const jato=(x,y,s,e)=>{const v=[4.9,5.0,5.6,3.6][e];f.sopra(x/2,y/2,e===2?5.4:4.2,s*v,(R()-.5)*.5,e,[.8,.8,.42,.62][e],.95);};
cv.addEventListener('pointermove',e=>{const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*CW+X,y=(e.clientY-r.top)/r.height*CH+Y;if(m)f.sopra(x/2,y/2,7,Math.max(-5,Math.min(5,(x-m[0])*.5)),Math.max(-5,Math.min(5,(y-m[1])*.4)),-1,0,.8);m=[x,y];});
cena(cv,{antes:70,passo(){t+=1/30;P.t=t;const c=(t%7),[a,b]=PA[(t/7|0)%6];if(c>.4&&c<5.9){jato(cx-dx+15,py-11,1,a);jato(cx+dx-15,py-11,-1,b);}for(const [n,x,y] of T)chama(f,TT[n],x,y,um?20:24,.18);f.passo();if((t*30|0)%2)f.chao();},
desenha(){const c=(t%7),[a,b]=PA[(t/7|0)%6],on=c>.3&&c<6,q=on?53+((t*8|0)%3):40+((t*4|0)&3);P.fundo('capa',X,Y);const fg=[[107,66],[193,66],[41,66],[259,66]];for(const [x,y] of fg)P.luz(x,y-4,2.6,1.3,.45);
fx.chao(P);P.mancha(cx-dx,py,8,4,.5);P.mancha(cx+dx,py,8,4,.5);P.boneco('mago0',q,cx-dx,py,{cor:a});P.boneco('mago1',q,cx+dx,py,{cor:b,esp:true});fx.passo(P,f,[X>>1,30,(X+CW)>>1,88],150,2);P.ilumina(f,.5);P.pinta(f,.5);for(const [x,y] of fg)fogueira(P,x,y,t+x);fx.cima(P);P.particulas(1/30,f,.5);for(const [n,x,y] of T)P.titulo(n,x-X,y-Y);P.mostra();}});}
// ---------- filme ----------
{const cv=$('cFilme'),A=new Abertura(cv),caps=[];A.cenas.forEach((c,i)=>{if(!c.parte)caps.push([c.n,i]);});$('fCap').innerHTML=caps.map(([n,i])=>`<button data-i="${i}" aria-pressed="false">${n}</button>`).join('');
A.aoMudar=i=>{const k=caps.filter(c=>c[1]<=i).pop()[1];$('fCap').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.i===k&&A.toca));};const ini=$('fIni'),toca=v=>{A.toca=v;ini.hidden=v;$('fPlay').textContent=A.acabado?'Ver de novo':'Continuar';A.aoMudar(A.i);};A.acabou=()=>{A.acabado=1;toca(false);};
$('fPlay').onclick=()=>{if(A.acabado){A.acabado=0;A.vai(0);}toca(true);};cv.onclick=()=>toca(false);$('fCap').onclick=e=>{const b=e.target.closest('button');if(b){A.acabado=0;A.vai(+b.dataset.i);toca(true);}};
for(let i=0;i<40;i++)A.passo();cena(cv,{sempre:()=>A.toca,passo(){if(A.toca)A.passo();},desenha(){if(A.toca||!this.feito){A.desenha();$('fBar').style.width=A.tempo()/A.total*100+'%';}}});$('fPlay').textContent='Assistir';}
// ---------- duelo ----------
{const cv=$('cDuelo'),J=new Jogo(cv,DW,DH),ini=$('dIni'),mesa=$('mesa');window.J=J;const vai=l=>{ini.hidden=true;$('dSai').hidden=false;mesa.classList.add('jogando');J.comeca(l);cv.scrollIntoView({block:'center',behavior:'smooth'});};
$('dJoga').onclick=()=>vai(false);$('dLivre').onclick=()=>vai(true);$('dSai').onclick=()=>{J.demo();ini.hidden=false;$('dSai').hidden=true;mesa.classList.remove('jogando');};
J.aoDescobrir=k=>{const d=$('grim').children[k];d.textContent=CB[k][0];d.className='ok';};
cena(cv,{antes:50,sempre:()=>J.modo!=='demo',passo(){J.passo();},desenha(){J.desenha();}});}
// ---------- laboratório ----------
{const cv=$('cLab'),W=132,H=86,P=new Palco(cv,W,H),f=new N.Fluido(68,45);f.it=10;climaSala(P);P.vivo=1.3;const fx=new Efeitos();let k=0,t=0,t0=0;const cx=117,cy=181;
const usa=i=>{k=i;t0=t;f.zera();fx.limpa();P.part=[];$('ct').textContent=CB[i][0];$('cq').textContent=CB[i][1];$('cd').textContent=CB[i][3];$('lab').querySelectorAll('button').forEach((b,j)=>b.setAttribute('aria-pressed',j===i));};
$('lab').innerHTML=CB.map((c,i)=>`<button>${c[0]}</button>`).join('');$('lab').onclick=e=>{const i=[...$('lab').children].indexOf(e.target.closest('button'));if(i>=0)usa(i);};usa(0);
cena(cv,{antes:60,passo(){t+=1/30;P.t=t;const [a,b]=CB[k][2],c=(t-t0)%7,s=(x,d,e)=>f.sopra(x,26,e===2?5.2:4,d*[4.2,4.3,4.6,3.6][e],Math.sin(t*3)*.4,e,[.8,.8,.46,.8][e],.95);if(c>.3&&c<4.6){s(17,1,a);s(49,-1,b);}if(Math.abs(c-.95)<.02)fx.anel(66,52,24,COR[a],.5);f.passo();if((t*30|0)%2)f.chao();},
desenha(){const X=cx-W/2,Y=cy-H/2+4,[a,b]=CB[k][2],c=(t-t0)%7,q=c>.2&&c<4.7?53+((t*8|0)%3):40+((t*4|0)&3);P.fundo('arena',X,Y);const y=Y+63;P.mancha(X+17,y,8,4,.5);P.mancha(X+W-17,y,8,4,.5);P.boneco('mago0',q,X+17,y,{cor:a});P.boneco('mago1',q,X+W-17,y,{cor:b,esp:true});
// o fluido do laboratório é local: desloca a câmera só para ele
const cam=P.cam;P.cam=[0,0];for(let i=0;i<P.D.length;i++)P.D[i]-=cam[1];fx.chao(P);fx.passo(P,f,[2,2,66,43],230,2);P.ilumina(f,.5);P.pinta(f,.5);fx.cima(P);P.particulas(1/30,f,.5);P.mostra();}});}
// ---------- sombra ----------
{const cv=$('cSom'),P=new Palco(cv,60,72);P.clima([.9,.84,.9],[.42,.38,.5],[-.4,.6,.6]);P.vazio=[27,18,32];P.brilho=[1,.8,.4];let t=0;const A=Arte.MANTOS[0],B=Arte.MANTOS[7],mx=(a,b,k)=>a.split(' ').map((h,i)=>{const p=parseInt(h,16),q=parseInt(b.split(' ')[i],16);let r=0;for(const s of [16,8,0])r|=Math.round((p>>s&255)*(1-k)+(q>>s&255)*k)<<s;return r.toString(16).padStart(6,'0');}).join(' ');
cena(cv,{sempre:()=>true,passo(){t+=1/30;P.t=t;},desenha(){const s=$('som').value/100;Arte.manto(15,mx(A[0],B[0],s),mx(A[1],B[1],s));P.A.fill(0);P.D.fill(-999);P.K.fill(0);P.cam=[0,0];const m=s>.92?3:s>.55?2:0;P.boneco('ficha',m*5,30,64,{cor:15,claro:1.32-s*.2});if(s>.3&&R()<s)P.solta({x:13+R()*34,y:62-R()*18,vx:(R()-.5)*5,vy:-8-R()*14,v:.8+R()*.8,r:.45,gg:.22,b:.75,f:2,s:R()<.3?2:1});P.ilumina();P.pinta();P.particulas(1/30);P.mostra();}});}
// ---------- elenco ----------
{const cv=$('cElenco'),W=larga?240:120,H=larga?68:136,P=new Palco(cv,W,H);P.clima([.86,.80,.84],[.44,.40,.50],[-.4,.6,.6]);P.vazio=[40,26,44];P.brilho=[1,.8,.4];let t=0,cor=0;const nm=['Fogo','Água','Ar','Terra','Sem elemento','Arquimago'];$('cores').innerHTML=nm.map((n,i)=>`<button aria-pressed="${!i}">${n}</button>`).join('');$('cores').onclick=e=>{const i=[...$('cores').children].indexOf(e.target.closest('button'));if(i<0)return;cor=i;[...$('cores').children].forEach((b,j)=>b.setAttribute('aria-pressed',j===i));};
cena(cv,{sempre:()=>true,passo(){t+=1/30;P.t=t;},desenha(){P.A.fill(0);P.D.fill(-999);P.K.fill(0);P.cam=[0,0];for(let i=0;i<4;i++){const g=((t*.7+i*.5)|0)%8,k=g>4?8-g:g,x=larga?30+i*60:30+(i%2)*60,y=larga?62:62+(i>>1)*67;P.boneco('ficha',i*5+k,x,y,{cor,esp:g>4,claro:1.32});}P.ilumina();P.pinta();P.mostra();}});}
// ---------- menu ----------
{const cv=$('cMenu'),W=120,H=164,P=new Palco(cv,W,H),f=new N.Fluido(62,84);f.it=8;climaSala(P);P.estrelas=true;let t=0,sel=0;const op=['Seguir','Duelo','Grimório','Ajustes'],Y=i=>82+i*19;
const m1=TT.ultimate_p,m2=TT.wizard_p,x1=(W-m1.w)>>1,x2=(W-m2.w)>>1,masc=op.map(s=>{const w=P.larg(s);return{w,x:(W-w)>>1};});
const pega=e=>{const r=cv.getBoundingClientRect(),y=(e.clientY-r.top)/r.height*H;const i=Math.round((y-Y(0)-6)/19);if(i>=0&&i<4)sel=i;};cv.addEventListener('click',pega);cv.addEventListener('pointermove',e=>e.pointerType==='mouse'&&pega(e));
cena(cv,{antes:50,passo(){t+=1/30;P.t=t;chama(f,m1,x1,26,20,.18);chama(f,m2,x2,46,16,.18);for(let i=0;i<13;i++)f.sopra((masc[sel].x+R()*masc[sel].w)/2,(Y(sel)+9)/2,1.6,(R()-.5)*.5,-.4-R()*.5,N.FOGO,.24,.35);f.passo();},
desenha(){P.fundo('arena',57,0);P.escuro=()=>.6;const c=P.cam;for(let i=0;i<P.D.length;i++)P.D[i]-=c[1];P.cam=[0,0];P.ilumina(f,.5);P.pinta(f,.5);P.titulo('ultimate_p',x1,26);P.titulo('wizard_p',x2,46);op.forEach((s,i)=>P.texto(s,W/2,Y(i),i===sel?[255,244,206]:[176,154,146],{meio:1}));P.mostra();}});}
requestAnimationFrame(roda);window.pronto=1;}
}
