// CAJADO — o desenho dos cajados, pixel por pixel: na mão de quem anda, na bolsa e na bigorna. Do +7 em diante ele acende, e todo mundo vê.
(function(){
'use strict';
const N=window.Nucleo,B=window.Bolsa;
// a cabeça de cada um, nove de largura, com a haste na coluna do meio. k contorno · m madeira · n madeira clara · g ferro · b branco · 1 claro 2 cor 3 escuro
const G={
 // os de nível alto são bem maiores. linha de oito letras é meia: o outro lado é espelhado. h ferro escuro · o ouro · p ouro escuro · s osso · t osso escuro · r vermelho · v vazio
 galhada:['k.k.....','1k1k....','k2k2k...','.k22k..k','k.k22kk1','2kk222k1','k2k22222','.kk2s2ss','..kksstt','...kskss','....kttt','.....kss','......kk'],
 coroa:['...o...1','..oko.k1','o.kok.k1','kokook22','.kooo122','.kpoo1b2','..kpo122','..kppo22','...kkpo2','....kppo','....khoo','.....kpo','......ko'],
 ampulheta:['kkkkkkkk','kooooooo','kppppppp','.kg....1','.kg.2222','.kg..222','..kg..22','...kg..1','..kg...1','.kg...11','.kg..122','.kg.2222','kppppppp','kooooooo','.kkkkkkk'],
 candelabro:['1..1...1','2..2..12','b..b..2b','s..s..ss','s..s..ss','ok.ok.oo','poooooop','.kppppoo','..kk..kp','.....kko','......kp'],
 tridente:['1......1','1k....k1','12k..k12','k2k..k12','k22k.k22','.k22kk22','.k222222','1kk22222','k2kkk222','.kk..k33','......k2','.....khg','......kg'],
 catavento:['.kkk...k','k111k.k2','k1122kk2','k12222k2','.k1222kb','..kkkkbb','.k3222kb','k32222k2','k3322kk2','k333k.k2','.kkk...k','......kg'],
 martelo:['.k....k.','k1k..k1k','k11kkk1g','k122hhgg','k1222hhg','k2222hhh','k2222hhg','k2233hhh','k33kkkhh','k3k..kkh','.k....kg','......kg'],
 runa:['......kk.......','.....k1k.......','....k11k..1....','...k11bk.......','..k11b2k..k....','.k11b22k.k1k...','k11b222k.k2k...','k1b2222k..k....','.k22223k....1..','..k2233k..k....','...k233k.k2k...','....k33k.k3k...','.....k3k..k....','......kk.......','......khk......'],
 gaiola:['.......k','......ko','....kkoo','...ko.oo','..ko.o.o','.ko..o.o','.ko..o.1','.ko..o12','.ko..o.1','.ko..o.o','..kooooo','...kpppp','....kkkp'],
 arco:['.kk.....','k22k....','k2kk...1','k2k...b.','.k2k.b.b','.k2k.b.b','.k22kb.b','..k2kb.b','..k22b.b','...k22bb','....k222','.....k33','......k2'],
 lanterna:['.....kkk','....kooo','...kpppp','..kg..11','.kg..112','.kg.112b','.kg.12bb','.kg.112b','.kg..112','..kg..11','...kpppp','....kooo','...1.kkk','......kp'],
 serpente:['....kkkkk......','...k11122k.....','..k1r1122kk....','..k11122222k...','.rkkkkk2222k...','r.....kk222k...','....kkk2222k...','...k222223k....','..k22233kk.....','..k222kk.......','..kk2222kk.....','....kk2222k....','......k222k....','....kkk223k....','...k2233kk.....','....kkkhk......'],
 ponteiro:['.......k','...kkkoo','..kooopp','.kopp..b','kop....b','kop....b','kopb..bb','kop.....','kop.....','.kopp...','..kooopp','...kkkoo','......ko','......kg'],
 orbe:['.1.....2','12..1.12','k2.12.2b','hk.k22bb','hhk22bbb','.hk21bbb','.hk211bb','.hhk2211','..hhk222','..khhkkk','...khhhh','....kkhh','......kr','......kh'],
 coral:['1..1...1','k1.k1.k1','.k1k1.k2','.k12k1k2','1.k122k2','k1.k2222','.k12k222','..k12222','...k2222','...k1b22','....k333','.....k23','......k3'],
 raio:['h.....k11k....h','hk...k1bk....kh','khk.k1bk....khk','.hhk1bbbbk.khh.','.khk.kk1bk.khk.','..hhk.k1bkkhh..','..khhk1bk.hhk..','...hk1bk.khh...','...khkk.khhk...','....khhhhhk....','.....kkhkk.....','......1h1......','......khk......'],
 pico:['.......1','......k1','..1..k12','..k1.k12','.k12k122','.k12k122','1k122122','k1221222','k1222222','.k222223','.khh2233','..khhhhh','...kkhhh','.....khh'],
 asa:['k.......','2k.....k','k2k...ks','k22k.kss','.k22kksk','k2222kss','.k2222kt','k.k22222','2kk22222','k2222233','.kk22333','...kk233','.....k33','......kh'],
 lua:['.....kkkkk.....','...kk11112kk...','..k111kkkk2k...','.k11kk....kk...','.k1k...........','k11k....b......','k1k....bbb.....','k12k....b......','k12k.........k.','.k12k.......k2k','.k122kk...kk2k.','..k1222kkk22k..','...kk22222kk...','.....kk2kk.....','......khk......'],
 sol:['.......1','.1.....1','..1.kkkk','...kooop','..koop11','..kop1bb','1.kop1bb','..kop1bb','..koop11','...kooop','..1.kkkk','.1....ko','......kp','......ko'],
 cranio:['s.......','sk......','tsk....k','ktsk.kks','.ktskkss','..kkssss','..ksssss','..ksrrss','..kssrks','...kssss','...ktsks','....ksss','....kbkb','....k.k.','.....khh'],
 olho:['..2...2.','k.k2.k2.','2k.k2k2k','k2kk2222','.k222111','.k2211bb','2k211bbr','k2k11bbk','2k211bbr','.k2211bb','.k222111','k2kk2222','2k..kk22','k.....k3','......kv'],
 estrela:['.......1','......k1','......k1','.....k11','1kkkk11b','k111111b','.k1111bb','..k111bb','..k1111b','.k111k11','.k11k.k1','k11k...k','k1k.....','.k....k2','......kg'],
 juramento:['.......k','......k1','......kb','......kb','......kb','......k2','......k2','......k2','k.....k2','kok...k2','k1okkkk2','.k111111','..kkkk12','.....kgo','......kg','......kk'],
 colmeia:['......kk','....kko1','...ko1o1','..ko1kk1','..k1kbko','.ko1kkk1','.k1ko1ko','.ko1k1k1','.k1kko1k','..ko1kk1','..k1ko1o','...ko1o1','....kko1','......kk','.....kgo','......kk'],
 naufragio:['.......k','..k...k2','.k2k..k2','..k2kkk1','...k1113','..k13kkk','.k13k..2','kk1k..22','221k.221','kk1k..22','.k13k..2','..k13kkk','...k1113','..k2kkk1','.k2k..k2','......kg'],
 bigorna_:['........','..kkkkkk','.k1bb111','k1b11112','k1111122','k2222223','.kkkk223','....k223','...k2223','..kk2233','.k222333','.kkkkk3r','....krro','....kror','.....kro','......kk'],
 broto:['.....kk.','...kk12k','..k1112k','.k12b1k1','.k1b12k1','k112k2k1','k12kk12k','.kk.k2k1','...k12k2','..k12kmk','..k2k.km','...k..kn','.....kkm','....kmnm','.....kkn','......km'],
 escama:['k.......','kk......','k1k....k','k12k..kb','k112kkk1','k1212k11','k12112r1','.k1212k1','.k2121k2','..k2k2kk','..kk.k1b','......k1','.....k12','....k2k1','.....k.k','......km'],
 pupila:['k......k','kk....k1','k1kkkk12','k1111112','.k12oooo','.k1oobbo','k12obkkb','k12obk1k','k12obkkb','.k1oobbo','.k12oooo','..k11112','...kk123','.....k2g','......kg','......km'],
 torreao:['kk.kk.kk','k1k11k11','k1111111','.k122221','.k1k2k21','.k122221','.k12oo21','.k12oo21','.k122221','kk1k22k1','k1111111','.kkk2222','...k2233','....kk33','.....kgo','......km'],
 primeiro:['.1..1..1','..1...k1','1...kkb1','..kkobbb','.kookbb1','.kok.k11','1ko.1.k1','.ko..1kb','.kok.kbb','..kok.kb','..kpokkk','...kpooo','....kppo','.....kko','......kn','......ko'],
 galho:['..2......','.232..2..','..3k.232.','...kmk3..','...knmk..','...kmk...'],
 gancho:['..kkkk...','.knnnnk..','kmkkkmk..','kk..kmk..','...knk...','...kmk...'],
 remo:['..kkkkk..','.k11222k.','.k12223k.','.k12223k.','.k12223k.','.k12233k.','..k223k..','...kmk...'],
 vassoura:['.k1.2.1k.','.k12121k.','k1212123k','k2121233k','k1212123k','.kggggk..','..kkgkk..','...kmk...'],
 bandeira:['...kmkkkk','...km2212k','...km2122k','...km2212k','...km212k.','...kmk2k..','...kmk....'],
 vara:['.....kkk.','....kmk.b','...kmk..b','...kmk..b','...kmk.k1','...kmk..k','...kmk...'],
 sino:['...kgk...','..kgkgk..','...k1k...','..k122k..','.k12223k.','.k12223k.','kkkkgkkkk','...kmk...'],
 bola:['...kkk...','..k112k..','.k1b122k.','.k12223k.','..k233k..','...kgk...','...kmk...'],
 lamp:['..kkkkk..','.kgggggk.','.k1bbb1k.','.k1bbb1k.','.k11b11k.','.kgggggk.','..kkkkk..','...kmk...'],
 ponta:['....k....','...k1k...','...k2k...','...kbk...','...kbk...','...kmk...'],
 antena:['kbk...kbk','.kgk.kgk.','..kgkgk..','k.kkgkk.k','kgggggggk','k.kkgkk.k','...kgk...','...kmk...'],
 foice:['..kkkkk..','.kb1112k.','kb1kkk23k','kbk...kmk','kk...kmk.','....kmk..','...kmk...'],
 anel:['..kkkkk..','.k11112k.','k1b...12k','k1.....2k','k1....b2k','.k12222k.','..kkgkk..','...kmk...'],
 estaca:['....k....','...k1k...','..k121k..','..k122k..','..k223k..','..k223k..','...kmk...'],
 colher:['...kkk...','..k112k..','.k11223k.','.k12223k.','.k12223k.','..k223k..','...kmk...'],
 muleta:['.kkkkkkk.','k1112223k','.kkkkkkk.','..kmkmk..','..km.mk..','..kmkmk..','...kmk...'],
 tocha:['....2....','..2.1.2..','..21b12..','..1bbb1..','..k1b1k..','..kgggk..','..knmmk..','...kmk...'],
 concha:['..kk.kk..','.k12k12k.','k1212123k','k1212123k','.k12123k.','..k222k..','...kgk...','...kmk...'],
 pipa:['....k....','...k1k...','..k1g2k..','.k11g22k.','k11ggg33k','.k22g33k.','..k2g3k..','...kgk.2.','...kmk2..'],
 picareta:['..kkkkk..','.k11222k.','k1kkmkk3k','kk.kmk.kk','...kmk...','...kmk...'],
 flauta:['...kkk...','...k1k...','...kkk...','...k1k...','...kkk...','...k1k...','...k2k...','..k222k..','...kmk...'],
 chave:['..kkkkk..','.k11122k.','.k1kkk2k.','.k1k.k2k.','.k2kkk3k.','..k223k..','...k2kkk.','...k2212k','...k2kkk.','...kmk...'],
 ancora:['...kkk...','..k1k2k..','...k2k...','.kkk2kkk.','.k11222k.','.kkk2kkk.','k1kk2kk2k','k12k2k23k','.k12223k.','..kkmkk..'],
 fuso:['....g....','...kgk...','..k212k..','.k21212k.','.k12123k.','.k21213k.','..k123k..','...kgk...','...kmk...'],
};
const FIXA={k:[24,12,24],m:[108,68,38],n:[160,108,62],g:[136,142,160],b:[255,252,240],h:[72,78,100],o:[240,188,80],p:[156,100,42],s:[238,226,198],t:[172,152,120],r:[255,70,56],v:[96,50,150]},HASTE=15;
for(const k in G)G[k]=G[k].map(l=>l.length===8?l+[...l.slice(0,7)].reverse().join(''):l);
// a haste: madeira por padrão. [meio, claro, anel, ponta]. e o que ele solta no ar quando está na mão
const HA={ferro:[[104,110,132],[176,184,206],[60,64,84]],osso:[[196,178,146],[244,234,208],[140,118,92]],preto:[[50,40,70],[112,92,150],[214,160,70]],ouro:[[176,120,50],[248,206,110],[110,66,36]],prata:[[150,160,186],[236,242,252],[92,100,130]]},DE={juramento:'prata',colmeia:'ouro',naufragio:'preto',bigorna_:'ferro',escama:'osso',pupila:'preto',torreao:'ferro',guarda:'ferro',picareta:'ferro',bengala:'preto',farol:'ferro',flauta:'osso',chave:'ouro',antena:'ferro',foice:'preto',espelho:'prata',microfone:'ouro',ancora:'ferro',cetro:'ouro',ampulheta:'ouro',candelabro:'ferro',tridente:'prata',catavento:'prata',martelo:'preto',metade:'preto',gaiola:'ouro',fundura:'ferro',ponteiro:'ouro',fornalha:'preto',tormenta:'preto',cordilheira:'prata',corvo:'preto',lua:'prata',sol:'ouro',dragao:'osso',olho:'preto',estrela:'prata',primeiro:'ouro'};
const AR={juramento:'prata',colmeia:'ouro',naufragio:'gota',bigorna_:'brasa',broto:'folha',escama:'brasa',pupila:'sombra',torreao:'cristal',candelabro:'brasa',tridente:'gota',catavento:'pluma',martelo:'faisca',metade:'sombra',cetro:'ouro',gaiola:'sombra',fundura:'gota',serpente:'veneno',ponteiro:'ouro',fornalha:'brasa',recife:'gota',tormenta:'raio',cordilheira:'cristal',corvo:'sombra',lua:'prata',sol:'ouro',dragao:'brasa',olho:'sombra',estrela:'prata',primeiro:'ouro',ampulheta:'ouro',violino:'ouro',galhada:'folha'},CA={brasa:[255,140,50],gota:[120,210,255],pluma:[210,255,234],faisca:[220,226,250],sombra:[178,96,255],ouro:[255,220,120],veneno:[150,240,90],raio:[255,250,140],cristal:[150,255,190],prata:[214,234,255],folha:[214,180,120]};
// cada cor do cajado ganha um lugar na paleta do palco, uma vez só
const TIN=new Map();const tinta=(P,c)=>{const k=c[0]<<16|c[1]<<8|c[2]&255;let i=TIN.get(k);if(i==null){i=P.extra(32+TIN.size,c[0]/255,c[1]/255,c[2]/255);TIN.set(k,i);}return i;};
const cache={};
// lista de pontos [x,y,cor,brilha], com o pé em (0,0)
function pontos(id){if(cache[id])return cache[id];const c=B.CAJ[id];if(!c)return[];const g=G[c.cab]||G.ponta,l=[],h=g.length,cor=c.c,q={1:cor.map(v=>Math.min(255,v*1.18+18)|0),2:cor,3:cor.map(v=>v*.62|0)};g.forEach((r,y)=>[...r].forEach((z,x)=>{if(z==='.')return;l.push([x-(r.length>9?7:4),y-h-HASTE,FIXA[z]||q[z],z>='1'&&z<='3'||z==='b'||z==='r'?1:0]);}));const H=HA[DE[id]];for(let y=0;y<HASTE;y++){const an=H&&(y===HASTE-2||y===4),c0=H?an?H[2]:(y%4<2?H[0]:H[1]):y%5===2?FIXA.n:FIXA.m;l.push([-1,-y-1,an?H[2].map(v=>v*.6):FIXA.k,0],[0,-y-1,c0,0],[1,-y-1,an?H[2].map(v=>v*.6):FIXA.k,0]);}if(H)l.push([-1,0,H[2].map(v=>v*.7),0],[0,0,H[1],0],[1,0,H[2].map(v=>v*.7),0],[0,1,FIXA.k,0]);else l.push([0,0,FIXA.k,0]);return cache[id]=l;}
// faíscas em volta da cabeça, na tela da bolsa e da loja: cada uma sobe e some
function brilhos(U,id,x,y,e,t,k=1){const a=AR[id];if(!a)return;const g=G[B.CAJ[id].cab],h=g.length,c=CA[a];for(let i=0;i<7;i++){const u=((t*.013+i*.37)%1+1)%1,X=Math.sin(i*2.4+t*.02)*(6+i%3*2),Y=-HASTE-h*.5+Math.cos(i*1.7)*h*.4-u*7;U.ret(x+Math.round(X)*e,y+Math.round(Y)*e,e,e,c,Math.sin(u*3.1416)*.85*k);}}
// o cajado virado: 64 direções, cada uma desenhada na primeira vez que aparece. b: 0 em pé, 16 deitado para a direita
const GI=new Map(),R_=Math.random;function girado(a,b){const k=a.b+'|'+(a.c||[]).join()+'|'+b;let r=GI.get(k);if(r)return r;const l=pontos(a.b).concat((a.c||[]).map((q,i)=>[-(HASTE-2-i*3),B.CRI[q]?.c]).filter(q=>q[1]).flatMap(([y,c])=>[[0,y,c,1],[-1,y,c.map(v=>v*.7|0),1]]));if(!b)r=l;else{const m=new Map();for(const q of l)m.set((q[0]+40)*128+q[1]+80,q);const C=Math.cos(b*.0981748),S=Math.sin(b*.0981748);r=[];for(let Y=-40;Y<=40;Y++)for(let X=-40;X<=40;X++){const q=m.get((Math.round(X*C+Y*S)+40)*128+Math.round(Y*C-X*S)+80);if(q)r.push([X,Y,q[2],q[3]]);}}if(GI.size>700)GI.clear();GI.set(k,r);return r;}
const NIV=m=>m>8?[255,236,150]:m>7?[214,150,255]:m>6?[130,214,255]:null; // a luz do +7, do +8 e do +9
const Cajado={tinta,G,HASTE,NIV,pontos,altura:id=>(G[B.CAJ[id]?.cab]||G.ponta).length+HASTE,brilhos,AR,
  // na tela de bolsa: e é o tamanho, t o relógio do brilho
  // o.c: os cristais encaixados, um embaixo do outro na haste
  icone(U,id,x,y,e=1,m=0,t=0,o={}){const l=pontos(id),z=NIV(m),k=o.k??1;if(e>1)brilhos(U,id,x,y,e,t,k);if(z)for(const [a,b,,br] of l)if(br)for(const [i,j] of [[1,0],[-1,0],[0,1],[0,-1]])U.ret(x+(a+i)*e,y+(b+j)*e,e,e,z,(.20+.14*Math.sin(t*.12+b))*k);for(const [a,b,c,br] of l){const v=br&&z?c.map((q,i)=>q+(z[i]-q)*(.25+.2*Math.sin(t*.12+b*.6))):c;U.ret(x+a*e,y+b*e,e,e,v,k);}if(o.c)o.c.forEach((q,i)=>{const c=B.CRI[q]?.c,Y=y-(HASTE-2-i*3)*e;if(!c)return;U.ret(x-e,Y,e*3,e*2,FIXA.k,k);U.ret(x-e,Y,e*2,e,c.map(v=>Math.min(255,v*1.1+(Math.sin(t*.1+i)+1)*12)),k);U.ret(x,Y+e,e*2,e,c.map(v=>v*.7),k);});},
  // só a cabeça, para a grade
  cabeca(U,id,x,y,m=0,t=0,c){const g=G[B.CAJ[id]?.cab]||G.ponta,h=g.length;this.icone({ret:(X,Y,w,q,c,a)=>{if(Y<y-1||Y>y+15)return;U.ret(X,Y,w,q,c,a);}},id,x,y+h+HASTE,1,m,t,{c});},
  // na mão, e ele acompanha o corpo: parado fica quase em pé, andando balança, com magia pronta se ergue. ao atacar deita na direção da mira, e a magia sai da ponta
  segura(P,m,t,x,y){const a=m.caj;if(!a||!B.CAJ[a.b])return;const dx=N.DX[m.mira&63],dy=N.DY[m.mira&63],atras=dy<-.35,lado=Math.abs(dx)>.35?Math.sign(dx):atras?1:-1,alt=(G[B.CAJ[a.b].cab]||G.ponta).length,len=HASTE+alt,v=Math.max(m.conj||0,m.lanc||0),jato=m.segt>0,ata=jato||v>2,mira=Math.atan2(dx,-dy),q=m.cjp||(m.cjp={a:lado*.1,g:9,x:lado*8,y:-8,v:0});
    let A,g=9,ox=lado*8,oy=-8,k=.24;if(m.gesto==='danca')A=t*.32;else if(m.gesto==='festa'){A=Math.sin(t*.4)*.55;oy=-15;}else if(ata){A=mira;g=Math.max(9,len-14);ox=dx*4+lado*1.5;oy=-9+dy*3;k=.5;/* golpe novo: puxa para trás e desce de uma vez */if(!jato&&v>q.v+2){q.a=mira-lado*1.5;q.y-=5;}if(jato){A+=Math.sin(t*1.9)*.05;ox-=dx*(t&1);}}else if(m.mao||m.traco){A=lado*.26+Math.sin(t*.12)*.06;oy=-13;ox=lado*9;}else if(m.anda){A=lado*.20+Math.sin(t*.36)*.13;oy=-8-((t>>2)&1);}else A=lado*.10+Math.sin(t*.055)*.03;
    q.v=v;let d=(A-q.a)%6.28318;if(d>3.14159)d-=6.28318;if(d<-3.14159)d+=6.28318;q.a+=d*k;q.g+=(g-q.g)*k;q.x+=(ox-q.x)*k;q.y+=(oy-q.y)*k;const b=Math.round(q.a/6.28318*64)&63,l=girado(a,b),C=Math.cos(b*.0981748),S=Math.sin(b*.0981748),X=Math.round(x+q.x-S*q.g),Y=Math.round(y+q.y+C*q.g-(m.z||0)-(m.alto_||0)),base=y+(atras?-3:3),z=NIV(a.m),r=len-alt*.5,tx=X+S*r,ty=Y-C*r;
    if(z){const f=z.map(v=>v/255);P.luz(tx,ty,f[0]*1.2,f[1]*1.2,f[2]*1.2,.55+.25*(a.m-7));for(const [i,j,,br] of l)if(br&&((i*3+j*7+t)>>2)%5===0)P.pontoD(X+i+(j&1?1:-1),Y+j,f,.5,base);if(R_()<.10*(a.m-6))P.solta({x:tx+(R_()-.5)*7,y:ty+(R_()-.5)*7,vx:0,vy:-9,v:.6,r:f[0],gg:f[1],b:f[2],f:3});}
    // os de nível alto têm luz própria e soltam alguma coisa no ar
    const ar=AR[a.b];if(ar){const c=CA[ar].map(v=>v/255);P.luz(tx,ty,c[0],c[1],c[2],.34+.08*Math.sin(t*.13));if(R_()<(P.leve?.05:.12)){const s=R_()<.3?2:1,q=R_()*6.283;P.solta({x:tx+Math.cos(q)*6,y:ty+Math.sin(q)*6,vx:ar==='raio'?(R_()-.5)*70:(R_()-.5)*8,vy:ar==='gota'||ar==='pluma'||ar==='folha'?7:-10-R_()*8,g:ar==='gota'?50:0,v:ar==='raio'?.16:.8,r:c[0],gg:c[1],b:c[2],f:ar==='raio'?6:1.6,s,...(ar==='raio'?{risco:.05}:{})});}}
    // magia pronta ou saindo: a ponta acende na cor do elemento
    if((m.mao||jato)&&m.el>=0){const c=window.Tema.COR[m.el];P.luz(tx,ty,c[0],c[1],c[2],jato?1:.55);if((t+(m.x|0))%3===0){const w=R_()*6.283;P.solta({x:tx+Math.cos(w)*9,y:ty+Math.sin(w)*8,vx:-Math.sin(w)*30,vy:Math.cos(w)*26,v:.3,r:c[0]*.6+.4,gg:c[1]*.6+.4,b:c[2]*.6+.4,f:4,puxa:[tx,ty],fo:300,gi:80});}}
    // entra na mesma camada dos corpos, para pegar a luz do lugar; a cabeça acesa brilha sozinha
    const {W,H,A:Al,Nn:M,K,D,Id}=P,x0=X-P.cam[0],y0=Y-P.cam[1],bs=Math.round(base);for(const q of l){const xx=x0+q[0],yy=y0+q[1];if(xx<0||yy<0||xx>=W||yy>=H)continue;const p=yy*W+xx;if(D[p]>bs+1&&D[p]-yy-P.cam[1]>2)continue;Al[p]=tinta(P,q[2]);M[p]=136;K[p]=27<<3|(q[3]?z?4+((t>>3)&1):1:0);D[p]=bs;Id[p]=0;}}};
window.Cajado=Cajado;
})();
