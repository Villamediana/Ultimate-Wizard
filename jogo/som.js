// SOM — tudo gerado no aparelho: elementos, golpes, vozes e uma música de alaúde e tambor.
(function(){
'use strict';
const R=Math.random,ESC=[0,2,3,5,7,9,10],nota=(g,o=0)=>146.83*Math.pow(2,(ESC[((g%7)+7)%7]+12*Math.floor(g/7))/12+o); // ré dórico
class Som{
  constructor(){this.v=1;this.modo='titulo';this.k=0;}
  monta(c){this.c=c;const g=this.g=c.createGain();g.gain.value=this.v?.8:0;const cp=c.createDynamicsCompressor();cp.threshold.value=-12;cp.ratio.value=4;cp.attack.value=.004;cp.release.value=.12;g.connect(cp);cp.connect(c.destination);
    const n=this.ru=c.createBuffer(1,c.sampleRate*2,c.sampleRate),d=n.getChannelData(0);let b=0;for(let i=0;i<d.length;i++){const w=R()*2-1;b=.97*b+.03*w;d[i]=w*.6+b*3;}
    // eco curto de sala de pedra
    const e=this.eco=c.createDelay(.5);e.delayTime.value=.17;const fb=c.createGain();fb.gain.value=.34;const lp=c.createBiquadFilter();lp.frequency.value=1500;const eg=c.createGain();eg.gain.value=.30;e.connect(lp);lp.connect(fb);fb.connect(e);lp.connect(eg);eg.connect(g);
    // leitos contínuos dos quatro elementos
    this.el=[[520,.8,'bandpass'],[1250,.6,'bandpass'],[760,1.6,'bandpass'],[170,.7,'lowpass']].map(([f,q,t])=>{const s=c.createBufferSource();s.buffer=n;s.loop=true;s.playbackRate.value=.8+R()*.3;const fl=c.createBiquadFilter();fl.type=t;fl.frequency.value=f;fl.Q.value=q;const a=c.createGain();a.gain.value=0;s.connect(fl);fl.connect(a);a.connect(g);s.start();return{a,fl,f};});this.prox=c.currentTime+.3;}
  liga(){if(!this.c){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;try{this.monta(new A());}catch{return;}}if(this.c.state==='suspended')this.c.resume();}
  volume(v){this.v=v;if(this.c)this.g.gain.setTargetAtTime(v?.8:0,this.c.currentTime,.05);}
  pausa(p){if(this.c)p?this.c.suspend():this.c.resume();}
  cena(t){this.modo=t;if(this.c&&t!=='luta'&&t!=='jogo')this.el.forEach(e=>e.a.gain.setTargetAtTime(0,this.c.currentTime,.2));}
  // sopro de ruído filtrado
  ch(f0,f1,d,v,o={}){if(!this.c||!this.v)return;const c=this.c,t=(o.t||0)+c.currentTime,s=c.createBufferSource();s.buffer=this.ru;const f=c.createBiquadFilter();f.type=o.tipo||'bandpass';f.Q.value=o.q??1;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(Math.max(30,f1),t+d);const a=c.createGain();a.gain.setValueAtTime(0.0001,t);v*=o.tipo==='lowpass'?1.5:3.4;a.gain.linearRampToValueAtTime(v,t+(o.a??.008));a.gain.setTargetAtTime(0,t+(o.a??.008),d/3.2);s.connect(f);f.connect(a);a.connect(this.g);if(o.eco)a.connect(this.eco);s.start(t,R()*.9,d*1.6+.05);}
  // tom com queda
  tom(f0,f1,d,v,o={}){if(!this.c||!this.v)return;const c=this.c,t=(o.t||0)+c.currentTime,s=c.createOscillator();s.type=o.onda||'triangle';s.frequency.setValueAtTime(f0,t);if(f1!==f0)s.frequency.exponentialRampToValueAtTime(Math.max(25,f1),t+d);const a=c.createGain();a.gain.setValueAtTime(.0001,t);a.gain.linearRampToValueAtTime(v,t+(o.a??.006));a.gain.setTargetAtTime(0,t+(o.a??.006),d/3.4);let n=a;if(o.lp){const l=c.createBiquadFilter();l.frequency.value=o.lp;s.connect(l);l.connect(a);}else s.connect(a);n.connect(this.g);if(o.eco)n.connect(this.eco);s.start(t);s.stop(t+d*1.6+.05);}
  corda(f,v,t=0,d=1.1){this.tom(f,f,d,v,{t,onda:'triangle',eco:1,a:.003});this.tom(f*2.003,f*2,d*.45,v*.32,{t,onda:'sawtooth',lp:1700,a:.002});}
  // quanto de cada elemento está solto na tela
  fluido(D,cam){if(!this.c||(this.k++)%3)return;const f=D.f,W=f.W,q=f.q,s=[0,0,0,0];for(let y=Math.max(2,f.y0);y<f.y1;y+=5)for(let x=Math.max(2,f.x0);x<f.x1;x+=5){const c=y*W+x;for(let k=0;k<4;k++)s[k]+=q[k][c];}const t=this.c.currentTime;const al=[.55,.42,.65,.55];this.el.forEach((e,k)=>{e.a.gain.setTargetAtTime(Math.min(1,s[k]/26)*al[k]*(k===0?.8+R()*.4:1),t,.07);e.fl.frequency.setTargetAtTime(e.f*(1+(k===2?.35*Math.sin(t*3):.12*(R()-.5))),t,.1);});}
  evento(v,L,eu){const meu=v.i!=null&&L.m[v.i]===eu,p=meu?1:.7;switch(v.t){
    case'lanca':[()=>{this.ch(300,1500,.22,.42*p);this.tom(190,80,.16,.22*p);},()=>{this.ch(1500,500,.2,.32*p,{q:2});this.tom(420,760,.12,.10*p,{onda:'sine'});},()=>this.ch(900,3400,.16,.34*p,{q:3}),()=>{this.tom(120,52,.22,.42*p);this.ch(500,120,.18,.3*p,{tipo:'lowpass'});}][Math.min(3,v.el)]();break;
    case'estoura':{const k=v.leve?.35:v.certo?1:.5;[()=>{this.ch(900,90,.42,.55*k,{tipo:'lowpass',eco:1});this.tom(110,38,.34,.45*k);},()=>this.ch(2400,400,.36,.42*k,{q:.7,eco:1}),()=>this.ch(3200,500,.3,.38*k,{q:1.4,eco:1}),()=>{this.tom(88,32,.42,.6*k);this.ch(700,90,.36,.45*k,{tipo:'lowpass',eco:1});}][Math.min(3,v.el)]();break;}
    case'dano':if(!v.leve){this.tom(meu?170:250,meu?60:90,.14,meu?.8:.55);this.ch(1800,300,.08,.20);}break;
    case'reacao':[()=>this.ch(5200,1600,.8,.34,{q:.8,eco:1}),()=>{this.tom(80,26,.6,.9);this.ch(1400,60,.7,.8,{tipo:'lowpass',eco:1});},()=>{this.ch(240,900,.6,.4,{q:2,eco:1});this.tom(140,50,.4,.5);},()=>{for(let i=0;i<4;i++)this.tom(1400+i*330,1500+i*340,.35,.12,{t:i*.03,onda:'sine',eco:1});this.ch(6000,3000,.2,.16);},()=>{this.tom(150,48,.35,.5,{onda:'sine'});this.ch(500,160,.4,.4,{tipo:'lowpass'});},()=>this.ch(2600,900,.7,.36,{q:1.2,eco:1})][v.k]();break;
    case'estilhaca':for(let i=0;i<6;i++)this.tom(2200+R()*2600,1800+R()*900,.18,.12,{t:i*.025,onda:'sine',eco:1});this.ch(6500,1800,.3,.30);this.tom(120,40,.2,.6);break;
    case'parede':this.tom(90,34,.26,.75);this.ch(900,140,.22,.4,{tipo:'lowpass'});break;case'bloqueia':this.tom(1250,900,.16,.20,{onda:'square',lp:3000,eco:1});this.tom(1870,1500,.10,.10,{onda:'sine'});break;
    case'esquiva':[()=>this.ch(400,1900,.26,.4*p),()=>this.ch(800,2100,.34,.3*p,{q:2}),()=>this.ch(1200,4200,.3,.28*p,{q:3}),()=>{this.tom(95,60,.2,.4*p);this.ch(300,160,.26,.36*p,{tipo:'lowpass'});}][v.el]();break;
    case'arma':this.tom(620,760,.10,.16,{onda:'square',lp:1500});break;case'bote':this.ch(500,1600,.16,.26);break;
    case'trombada':case'tremor':this.tom(70,28,.5,.75*p);this.ch(520,70,.45,.55*p,{tipo:'lowpass',eco:1});break;case'solta_pedra':this.ch(260,900,.3,.5,{tipo:'lowpass'});break;
    case'desaba':this.ch(800,140,.22,.18,{tipo:'lowpass'});break;case'gira':this.ch(260,1300,.7,.3*p,{q:2,a:.2,eco:1});break;case'abre':this.toca('porta');break;case'afunda':this.ch(1200,300,.4,.4,{q:1,eco:1});break;
    case'acende':this.ch([500,1500,1300,240][v.el],[1900,700,3600,120][v.el],.26,.34*p,{q:2,eco:1});this.corda(nota(7+v.el+(v.b>=0?4:0)),.16*p,0,.7);if(v.b>=0)this.corda(nota(9+v.b),.16*p,.06,.8);break;case'falha':this.toca('apaga');break;
    case'cura':[0,2,4,7].forEach((g,i)=>this.tom(nota(7+g),nota(7+g),.6,.13*p,{t:i*.06,onda:'sine',eco:1}));break;case'veste':this.tom(90,60,.3,.5*p);this.ch(600,160,.3,.4*p,{tipo:'lowpass'});break;case'casca':this.tom(160,60,.14,.5);this.ch(900,200,.12,.3,{tipo:'lowpass'});break;
    case'chama_meteoro':this.ch(200,2600,.85,.34,{q:1.4,a:.5,eco:1});this.tom(900,120,.85,.12,{onda:'sine',a:.1});break;case'meteoro':this.tom(74,22,.9,1);this.ch(1500,50,.9,.9,{tipo:'lowpass',eco:1});break;
    case'raio':if(v.leve){this.ch(6000,1800,.06,.2,{q:1});break;}this.ch(7000,900,.12,.55,{q:.6});this.ch(2400,80,.6,.7,{tipo:'lowpass',eco:1,t:.03});this.tom(1800,60,.12,.3,{onda:'sawtooth',lp:4000});break;case'fusao':this.tom(120,46,.4,.5);this.ch(3000,500,.4,.4,{eco:1});break;
    case'quebra':if(v.tipo==='pilar'){this.tom(70,24,.8,.9);this.ch(700,60,.8,.8,{tipo:'lowpass',eco:1});}else{this.ch(1800,400,.12,.4);this.tom(180,70,.12,.3);}break;case'racha':case'choque':this.ch(2200,300,.16,.4);this.tom(120,50,.2,.5);break;case'explode':this.tom(64,20,1,1);this.ch(1800,40,1,1,{tipo:'lowpass',eco:1});break;
    case'golpe':this.tom(80,28,.5,.8);this.ch(600,80,.4,.5,{tipo:'lowpass',eco:1});break;case'fase':this.tom(60,180,.9,.5,{onda:'sawtooth',lp:600,eco:1});this.ch(300,3000,.9,.4,{q:2,eco:1});break;case'geiser':this.ch(300,3600,.5,.6,{q:.8,eco:1});break;
    case'selo':[0,4,7].forEach((g,i)=>this.tom(nota(11+g),nota(11+g),.3,.2,{t:i*.03,eco:1}));this.tom(100,40,.3,.6);break;case'bebe':this.tom(300,700,.3,.2,{onda:'sine',eco:1});break;case'fraco':this.tom(700,1100,.1,.2,{onda:'square',lp:2600});break;case'corta':this.tom(900,200,.16,.3,{onda:'square',lp:2000});break;case'semmana':this.tom(180,120,.18,.24);break;
    case'gasta':if(meu)this.tom(nota(14),nota(16),.08,.08,{onda:'sine'});break;case'mistura':this.corda(nota(7+v.a),.2,0,.8);this.corda(nota(11+v.b),.2,.05,.9);this.ch(400,3200,.4,.4,{q:1.5,eco:1});break;case'espeto':if(eu&&Math.abs(v.x-eu.x)+Math.abs(v.y-eu.y)<60)this.ch(3000,1400,.06,.12);break;case'avisa':break;case'folego':this.toca('nivel');break;
    case'cai':if(meu){this.tom(110,30,1.2,.8);this.ch(400,60,1,.4,{tipo:'lowpass',eco:1});}else{this.tom(300,70,.4,.45,{eco:1});this.ch(1800,300,.4,.26,{eco:1});}break;}}
  toca(n){if(n==='segredo')[0,4,7,11,14].forEach((g,i)=>this.tom(nota(7+g),nota(7+g),.7,.12,{t:i*.07,onda:'sine',eco:1}));if(n==='come')[0,.16,.34].forEach(t=>this.ch(900,300,.07,.3,{t,q:2}));if(n==='risco'){this.r_=((this.r_||0)+2)%7;this.corda(nota(9+this.r_),.12,0,.5);}if(n==='apaga'){this.ch(900,200,.24,.2,{q:2});this.tom(210,120,.2,.12);}if(n==='clique'){this.tom(520,380,.07,.26,{onda:'square',lp:1800});}if(n==='alma'){this.a=((this.a||0)+1)%6;this.tom(nota(7+this.a),nota(7+this.a),.5,.17,{onda:'sine',eco:1});this.tom(nota(14+this.a),nota(14+this.a),.3,.07,{onda:'sine',eco:1});}
    if(n==='porta'){this.tom(70,46,.5,.5);this.ch(300,120,.5,.5,{tipo:'lowpass',eco:1});this.corda(nota(9),.14,.15,1);}
    if(n==='nivel')[0,2,4,7,9].forEach((g,i)=>this.corda(nota(5+g),.24,i*.09,1.3));if(n==='ponto')[4,7].forEach((g,i)=>this.corda(nota(7+g),.18,i*.07,.7));}
  // cada personagem tem a própria voz de sílabas
  letra(q){const f={Nico:330,'Dona Berta':262,Clara:300,Guarda:150,'Outro guarda':135,Corvo:210,Ysolda:280,Bianca:310,'Tomé':140,Bento:185,'Guardião':84,Elias:120,Malaquias:100,'Nico?':240,voz:98}[q]||(120+(String(q).length*37)%140);const g=f*(1+(R()-.5)*.16);if(q==='voz'){this.tom(g,g*.94,.16,.34,{onda:'sawtooth',lp:520,eco:1});}else this.tom(g,g*1.06,.07,.22,{onda:'square',lp:900+f*2});}
  // música: um compasso por vez, composta na hora
  passo(){if(!this.c||!this.v)return;const c=this.c,t=c.currentTime;if(t<this.prox-.15)return;const d=this.prox-t,luta=this.modo==='luta',b=luta?.27:.42;if(this.prox<t-1)this.prox=t;const i=this.i=(this.i||0)+1,ac=[0,5,3,4,0,2,3,4][(i>>1)%8];
    if(luta){for(let k=0;k<8;k++){if([0,3,6].includes(k)){this.tom(82,40,.2,k?.20:.30,{t:d+k*b});}if(k%2)this.ch(3000,2200,.05,.05,{t:d+k*b,q:2});}[0,4,2,4,7,4,2,4].forEach((g,k)=>{if(R()<.8)this.corda(nota(ac+g-7),.085,d+k*b,.5);});this.tom(nota(ac-7),nota(ac-7),b*8,.10,{t:d,onda:'sawtooth',lp:260,a:.1});}
    else if(this.modo!=='historia'||i%2){this.tom(nota(ac-7),nota(ac-7),b*9,.075,{t:d,onda:'sawtooth',lp:240,a:.5});let g=this.m??7;for(let k=0;k<8;k++){if(R()<(k%2?.32:.72)){g+=[-2,-1,-1,1,1,2][(R()*6)|0];g=Math.max(4,Math.min(13,g));if(k===0)g=ac+7;this.corda(nota(g),.10,d+k*b,1.3);}}this.m=g;}
    this.prox+=b*8;}
}
window.Som=Som;
})();
