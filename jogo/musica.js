// MÚSICA — pequena orquestra gerada no aparelho. Cada lugar tem o seu tema; luta e chefe entram por cima.
// O tema do Nico volta em todo lugar com outro clima. O do Malaquias é o mesmo tema virado de cabeça para baixo.
(function(){
'use strict';
const ESC={dor:[0,2,3,5,7,9,10],eol:[0,2,3,5,7,8,10],mai:[0,2,4,5,7,9,11],lid:[0,2,4,6,7,9,11],fri:[0,1,3,5,7,8,10],mix:[0,2,4,5,7,9,10],har:[0,2,3,5,7,8,11]};
const NICO=['0 2 4- 5 4 2-','3 2 1- 2---','0 2 4- 7- 6 5','4-------','5 4 5- 7 5 4-','3 4 2- 1---','0 1 2- 4- 2 1','0-------'],NICO2=['0--- 2---','4----- 5-','4--- 2---','3-------','1--- 3---','5----- 4-','2--- 1---','0-------'],
 LIA=['4-- 5 4 2','3- 2---','4-- 5 6 7','6- 4---','7-- 6 5 4','5- 3---','2-- 3 2 1','0-----','4-- 5 4 2','3- 2---','4-- 7 8 9','8- 7---','7-- 6 5 4','5- 4---','3-- 2 1 2','0-----'],
 MAL=['0 -2 -4- -5 -4 -2-','-3 -2 -1- -2---','0 -2 -4- -7- -6 -5','-4-------','-5 -4 -5- -7 -5 -4-','-3 -4 -2- -1---','0 -1 -2- -4- -2 -1','0-------'];
// bpm, raiz (nota midi), escala, colcheias por compasso, acordes, melodia, quem toca, arpejo, baixo, batida
const T={
 titulo:{b:76,r:50,e:'dor',n:8,ac:[0,3,5,4,3,1,4,0],mel:NICO,ins:'flauta',v:.8,arp:[0,2,4,7,4,2,4,2],ai:'harpa',cor:1,bx:[0,,,,4,,,]},
 praia:{b:92,r:52,e:'mai',n:8,ac:[0,3,0,4,5,3,4,0],mel:NICO2,ins:'flauta',v:.7,arp:[0,4,7,9,7,4,2,4],ai:'alaude',bx:[0,,,4,,,,],cor:.5},
 feira:{b:126,r:55,e:'mix',n:8,ac:[0,0,3,4,0,3,4,0],mel:NICO,ins:'alaude',v:1,arp:[0,4,2,4,0,4,2,4],ai:'alaude',bx:[0,,4,,0,,4,],bat:{b:'x...x...',p:'..x...x.',c:'xxxxxxxx'},fl:1},
 celas:{b:62,r:45,e:'eol',n:8,ac:[0,0,5,4,0,3,4,0],mel:NICO2,ins:'cello',v:.8,arp:[0,,,4,,,2,],ai:'harpa',cor:.5,go:1},
 cisterna:{b:72,r:47,e:'dor',n:8,ac:[0,3,0,6,3,5,4,0],mel:NICO2,ins:'sino',v:.8,arp:[0,2,4,6,7,6,4,2],ai:'sino',cor:.6,bx:[0,,,,,,,],go:1},
 bosque:{b:84,r:53,e:'lid',n:8,ac:[0,1,0,4,5,1,4,0],mel:NICO,ins:'flauta',v:.7,arp:[0,4,7,9,7,4,2,4],ai:'harpa',cor:.8},
 forja:{b:92,r:43,e:'fri',n:8,ac:[0,1,0,5,3,1,4,0],mel:NICO2,ins:'metal',v:.7,arp:[0,,0,,2,,0,],ai:'cello',bx:[0,,0,,0,,4,],bat:{b:'x.....x.',a:'...x...x'}},
 vila:{b:96,r:55,e:'mai',n:8,ac:[0,3,0,4,3,5,4,0],mel:NICO,ins:'alaude',v:.9,arp:[0,2,4,2,7,4,2,4],ai:'harpa',bx:[0,,,,4,,,],cor:.4,bat:{p:'..x...x.'}},
 campos:{b:104,r:50,e:'mix',n:8,ac:[0,6,3,0,0,3,4,0],mel:NICO,ins:'flauta',v:.8,arp:[0,4,7,4,2,4,7,4],ai:'alaude',bx:[0,,,4,,,0,],cor:.4,bat:{b:'x.......',c:'..x...x.'}},
 neve:{b:66,r:52,e:'lid',n:8,ac:[0,5,1,4,0,5,4,0],mel:NICO2,ins:'sino',v:.8,arp:[0,4,7,11,9,7,4,2],ai:'sino',cor:1},
 cinzas:{b:58,r:44,e:'fri',n:8,ac:[0,0,1,0,5,3,1,0],mel:MAL,ins:'cello',v:.6,arp:[0,,,,3,,,],ai:'harpa',cor:.8},
 biblioteca:{b:88,r:45,e:'har',n:8,ac:[0,3,4,0,5,3,4,0],mel:MAL,ins:'orgao',v:.7,arp:[0,2,4,7,4,2,4,2],ai:'cravo',bx:[0,,,,0,,,]},
 ceu:{b:70,r:48,e:'lid',n:8,ac:[0,4,1,5,3,0,4,0],mel:NICO,ins:'cello',v:.8,arp:[0,4,7,9,11,9,7,4],ai:'harpa',cor:1.2},
 trono:{b:60,r:41,e:'har',n:8,ac:[0,0,5,4,3,0,4,0],mel:MAL,ins:'coro',v:1,arp:[0,,,,0,,,],ai:'cello',cor:1.2,bat:{t:'x.......'}},
 amor:{b:88,r:53,e:'mai',n:6,ac:[0,3,0,4,5,3,4,0,0,3,0,5,5,3,4,0],mel:LIA,ins:'flauta',v:.95,arp:[0,4,7,9,7,4],ai:'harpa',bx:[0,,,4,,],cor:.7},
 saudade:{b:70,r:50,e:'mai',n:6,ac:[5,3,0,4,5,3,4,0,5,3,0,4,5,1,4,0],mel:LIA,ins:'cello',v:.9,arp:[0,,4,,7,],ai:'harpa',cor:.9},
 sonho:{b:54,r:46,e:'eol',n:8,ac:[0,5,3,4],mel:MAL,ins:'coro',v:.8,arp:[0,,4,,7,,9,],ai:'sino',cor:1},
 fim:{b:84,r:55,e:'mai',n:8,ac:[0,3,5,4,3,5,4,0],mel:NICO,ins:'flauta',v:.9,arp:[0,2,4,7,9,7,4,2],ai:'alaude',bx:[0,,,,4,,,],cor:1},
 chefe:{b:138,r:45,e:'har',n:8,ac:[0,0,5,4,0,3,5,4],mel:['0--- 4---','3- 2 1 2---','5--- 4- 3-','4-------','7--- 4---','5- 4 3 4---','6--- 5- 3-','4-------'],ins:'metal',v:.9,arp:[0,0,2,0,4,0,2,0],ai:'cello',bx:[0,0,,0,0,,0,4],cor:.9,bat:{b:'x..x..x.',t:'x.....x.',p:'..x...x.',c:'x.xxx.xx'}},
 gigante:{b:104,r:38,e:'fri',n:8,ac:[0,0,1,0,5,1,4,0],mel:['0-- 1 0---','-3-- -2 -1---','0-- 1 3---','1-------','4-- 5 4---','3-- 1 0---','-1-- 1 -2---','0-------'],ins:'metal',v:1.1,arp:[0,,0,0,,0,0,],ai:'cello',bx:[0,,,0,,,0,],cor:1.3,bat:{t:'x..x..x.',b:'x..x..xx',c:'..x...x.'}}};
// o que cai por cima quando a luta começa
const LUTA={b:'x..x..x.',t:'x.......',p:'....x...',c:'x.x.x.x.'},OST=[0,0,4,0,3,0,2,0];
const lista=t=>t.map(l=>{const o=[];let p=0;for(const k of l.split(' ')){const n=1+(k.match(/-+$/)||[''])[0].length,g=k.replace(/-+$/,'');if(g!=='_')o.push([p,+g,n]);p+=n;}return o;});
for(const k in T)T[k].m_=lista(T[k].mel);
class Musica{
  constructor(som){this.S=som;this.tema='';this.quer='';this.luta=0;this.int=0;this.p=0;this.prox=0;}
  monta(){const c=this.c=this.S.c,g=this.g=c.createGain();g.gain.value=0;g.connect(this.S.gm);
    // sala grande: ruído que morre devagar
    const L=c.sampleRate*1.8|0,b=c.createBuffer(1,L,c.sampleRate);for(let k=0;k<1;k++){const d=b.getChannelData(k);let y=0;for(let i=0;i<L;i++){y=.72*y+.28*(Math.random()*2-1);d[i]=y*Math.pow(1-i/L,2.6);}}const cv=this.sala=c.createConvolver();cv.buffer=b;const w=c.createGain();w.gain.value=.55;cv.connect(w);w.connect(g);
    // corda dedilhada (Karplus-Strong), uma amostra a cada oitava
    this.cordas=[110,220,440,880].map(f=>{const n=Math.round(c.sampleRate/f),T=c.sampleRate*1.7|0,q=c.createBuffer(1,T,c.sampleRate),d=q.getChannelData(0),r=new Float32Array(n);let z=0;for(let i=0;i<n;i++){z=.4*z+.6*(Math.random()*2-1);r[i]=z;}let p=0,m=0;for(let i=0;i<T;i++){const a=r[p],e=r[(p+1)%n];const v=(a*.52+e*.48)*.9962;r[p]=v;p=(p+1)%n;d[i]=a;m=Math.max(m,Math.abs(a));}for(let i=0;i<T;i++)d[i]=d[i]/m*(i>T-2000?(T-i)/2000:1);return{f:c.sampleRate/n,q};});
    this.pronta=1;}
  env(v,t,a,d,s=0,sus=0){const g=this.c.createGain();g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+a);if(sus)g.gain.setValueAtTime(v*.85,t+a+sus);g.gain.setTargetAtTime(s,t+a+sus,d);return g;}
  sai(n,seco=.8,mol=.4){const a=this.c.createGain();a.gain.value=seco;n.connect(a);a.connect(this.g);if(mol){const b=this.c.createGain();b.gain.value=mol;n.connect(b);b.connect(this.sala);}}
  osc(tp,f,t,d,dest,det=0){const o=this.c.createOscillator();o.type=tp;o.frequency.value=f;o.detune.value=det;o.connect(dest);o.start(t);o.stop(t+d);return o;}
  toca(i,m,t,d,v){const c=this.c,f=440*Math.pow(2,(m-69)/12);if(f<28||f>4200)return;
    if(i==='alaude'||i==='harpa'||i==='cravo'){const q=this.cordas.reduce((a,b)=>Math.abs(Math.log(b.f/f))<Math.abs(Math.log(a.f/f))?b:a),s=c.createBufferSource();s.buffer=q.q;s.playbackRate.value=f/q.f;const l=Som.filtro(c);l.type=i==='cravo'?'highpass':'lowpass';l.frequency.value=i==='cravo'?600:i==='harpa'?3800:2500;const g=this.env(v*(i==='harpa'?.62:.8),t,.003,i==='harpa'?.7:.42,0,.12);s.connect(l);l.connect(g);this.sai(g,.8,i==='harpa'?.7:.3);s.start(t);s.stop(t+1.7);return;}
    if(i==='flauta'){const g=this.env(v*.40,t,.05,.09,0,Math.max(.05,d-.09));const o=this.osc('sine',f,t,d+.5,g),h=c.createGain();h.gain.value=.22;this.osc('triangle',f*2,t,d+.5,h);h.connect(g);const vb=c.createGain();vb.gain.setValueAtTime(0,t);vb.gain.linearRampToValueAtTime(f*.007,t+.35);this.osc('sine',5.2,t,d+.5,vb);vb.connect(o.frequency);const r=c.createBufferSource();r.buffer=this.S.ru;const b=Som.filtro(c);b.type='bandpass';b.frequency.value=f*2;b.Q.value=2;const rg=this.env(v*.10,t,.02,.05);r.connect(b);b.connect(rg);this.sai(rg,.6,.4);r.start(t,Math.random());r.stop(t+.25);this.sai(g,.7,.65);return;}
    if(i==='cello'||i==='metal'){const l=Som.filtro(c);l.type='lowpass';l.Q.value=i==='metal'?2.5:1;l.frequency.setValueAtTime(i==='metal'?300:500,t);l.frequency.linearRampToValueAtTime(i==='metal'?1900:1100,t+(i==='metal'?.07:.16));l.frequency.setTargetAtTime(i==='metal'?700:600,t+.12,.3);const g=this.env(v*(i==='metal'?.24:.26)*(d<.4?1.45:1),t,i==='metal'?.03:.09,.14,0,Math.max(.05,d-.14));const cur=d<.4,fim=d+(cur?.42:.6);for(const k of cur?[0]:[-6,5])this.osc('sawtooth',f,t,fim,l,k);if(i==='metal')this.osc('square',f/2,t,fim,l,0);l.connect(g);this.sai(g,.8,.45);return;}
    if(i==='coro'){const g=this.env(v*.22,t,.35,.4,0,Math.max(.1,d-.3)),l=Som.filtro(c);l.type='bandpass';l.frequency.value=720;l.Q.value=.7;for(const k of [-11,9])this.osc('sawtooth',f,t,d+1.4,l,k);l.connect(g);this.sai(g,.5,1);return;}
    if(i==='orgao'){const g=this.env(v*.15,t,.02,.07,0,Math.max(.05,d-.07));for(const [k,a] of [[1,1],[2,.6],[3,.32],[4,.26]]){const h=c.createGain();h.gain.value=a;this.osc('sine',f*k,t,d+.4,h);h.connect(g);}this.sai(g,.7,.7);return;}
    if(i==='sino'){const g=this.env(v*.26,t,.003,.65),mo=c.createGain();mo.gain.setValueAtTime(f*2.2,t);mo.gain.setTargetAtTime(0,t,.22);const o=this.osc('sine',f,t,2.6,g);this.osc('sine',f*3.51,t,2.6,mo);mo.connect(o.frequency);this.sai(g,.55,.8);}}
  bate(k,t,v){const c=this.c;if(k==='c'||k==='a'){const s=c.createBufferSource();s.buffer=this.S.ru;const l=Som.filtro(c);l.type=k==='a'?'bandpass':'highpass';l.frequency.value=k==='a'?2600:6500;l.Q.value=k==='a'?9:.7;const g=this.env(v*(k==='a'?1.1:.30),t,.001,k==='a'?.10:.028);s.connect(l);l.connect(g);this.sai(g,.7,k==='a'?.6:.1);s.start(t,Math.random());s.stop(t+.5);if(k==='a')this.toca('sino',84,t,.2,v*.35);return;}
    const [f0,f1,d,a]={b:[118,46,.16,.85],t:[92,38,.42,1.15],p:[230,150,.09,.5]}[k],o=c.createOscillator(),g=this.env(v*a,t,.002,d*.6);o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+d);o.connect(g);this.sai(g,.8,k==='t'?.5:.15);o.start(t);o.stop(t+d*5);if(k==='p'){const s=c.createBufferSource();s.buffer=this.S.ru;const l=Som.filtro(c);l.type='bandpass';l.frequency.value=1400;const h=this.env(v*.5,t,.001,.045);s.connect(l);l.connect(h);this.sai(h,.7,.25);s.start(t,Math.random());s.stop(t+.3);}}
  // quer = tema pedido; luta = 0 calmo, 1 brigando
  pede(tema,luta){this.quer=T[tema]?tema:'';this.luta=luta;}
  passo(){const S=this.S;if(!S.c||!S.vm)return;if(!this.pronta)this.monta();const c=this.c,t=c.currentTime;this.int+=((this.luta?1:0)-this.int)*(this.luta?.05:.008);
    if(this.quer===this.tema&&this.saindo){this.saindo=0;this.g.gain.cancelScheduledValues(t);this.g.gain.setTargetAtTime(this.tema?.62:0,t,.12);}
    if(this.quer!==this.tema){if(!this.saindo){this.saindo=t+(this.tema?.3:0);this.g.gain.cancelScheduledValues(t);this.g.gain.setTargetAtTime(0,t,.12);}if(t<this.saindo)return;this.tema=this.quer;this.saindo=0;this.p=0;this.prox=t+.04;this.g.gain.cancelScheduledValues(t);this.g.gain.setTargetAtTime(this.tema?.62:0,t,.10);}
    if(!this.tema)return;const M=T[this.tema];if(this.prox<t-.4)this.prox=t+.05;let k=0;while(this.prox<t+.22&&k++<6){const n=M.n,co=M.ac.length,ba=Math.floor(this.p/n),q=this.p%n,ac=M.ac[ba%co],E=ESC[M.e],vel=this.int>.5&&!M.bat?1.22:1,d=30/M.b/vel,at=this.prox,gr=(g,o=0)=>M.r+o+E[((g%7)+7)%7]+12*Math.floor(g/7),vez=Math.floor(ba/M.m_.length)%3;
      // melodia: toca duas voltas e descansa uma, para não cansar
      if(vez<2||M.b>100)for(const [p,g,l] of M.m_[ba%M.m_.length])if(p===q){this.toca(M.ins,gr(g,M.ins==='cello'||M.ins==='metal'||M.ins==='coro'?12:24),at,l*d*.96,M.v*(this.int>.5?.8:1));if(vez===1&&M.fl)this.toca('flauta',gr(g+2,24),at,l*d*.9,.5);}
      const a=M.arp&&M.arp[q];if(a!=null&&!(this.int>.5&&!M.bat))this.toca(M.ai,gr(ac+a,M.ai==='cello'?0:12),at+(Math.random()*.008),d*1.6,.42+.12*(q===0));
      const b=M.bx&&M.bx[q];if(b!=null&&b!==undefined)this.toca('cello',gr(ac+b,-12+(M.r<44?12:0)),at,d*1.5,.62);
      if(M.cor&&q===0)for(const z of [0,2,4])this.toca('coro',gr(ac+z,12),at,d*n*.98,M.cor*.62);
      if(M.go&&q%3===1&&Math.random()<.14)this.toca('sino',gr([0,2,4,7][(Math.random()*4)|0],36),at,.4,.22);
      if(M.bat)for(const z in M.bat)if(M.bat[z][q%M.bat[z].length]==='x')this.bate(z,at,.55);
      if(this.int>.35&&!['chefe','gigante','amor','saudade'].includes(this.tema)){const f=Math.min(1,this.int);for(const z in LUTA)if(LUTA[z][q%8]==='x')this.bate(z,at,.55*f);this.toca('cello',gr(ac+OST[q%8],M.r<46?12:0),at,d*.8,.55*f);if(q===0&&ba%4===3)this.bate('t',at+d*n*.75,.6*f);}
      this.prox+=d;this.p++;}}
}
window.Musica=Musica;window.Musica.T=T;
})();
