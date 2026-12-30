// ROUPA — o que se vê da roupa além da cor: o que vai na cabeça, desenhado ponto a ponto, e o que o manto solta no ar. A lista e os efeitos moram em bolsa.js.
(function(){
'use strict';
const B=window.Bolsa,R=Math.random;
// k contorno · 1 claro · 2 meio · 3 escuro (tecido) · a barra · b barra clara · g brilha. o número é quantas linhas descem abaixo do alto da cabeça
const H={
 // os de nível alto: passam da cabeça para os lados e para cima. meia linha (onze letras) é espelhada
 solbarro:[2,['..........a','....a.....a','.....a...ka','..a...kkkab','...a.ka1aab','a...ka1aabb','.aaka1aabbb','....kaaabbb','...ka1aabbb','....kkkkkkk']],
 bobo:[4,['.ka........','kaak.....kk','.kaakk.kkaa','..kaaakaab1','...kaaaa112','....kaa1122','....kk11222','.....kkkkkk']],
 galhos:[2,['a.....a....','ka...ka....','.ka.ka.....','..kaka.a...','...kaaka...','....kaak...','.....kakkkk','....kk11111','...k1122222','....kkkkkkk']],
 orelhas:[1,['....kkk....','...k11ak...','...k1aak...','...k1aak...','...k1aak...','....k1ak...','....k1ak...','.....k1kkkk','....k111111','.....kkkkkk']],
 coracao:[1,['.....kk....','....kaakk..','...kabaaak.','...kaaaaak.','....kaaak..','.....kak...','......k....','.....kkkkkk','....k111111','.....kkkkkk']],
 pingentes:[2,['....a......','....a...a..','...kak..a.a','...kak.kaka','..kabk.kaka','..kabkkabab','.kaabbabbab','.kabbbbabbb','..kkkkkkkkk']],
 florada:[4,['...aa......','..abba.a...','..abbaaba11','...aaabbaab','..11aaaaabb','.1221.11aab','..11kkkkkkk','....k222222','.....kkkkkk']],
 abobora_:[8,['.........kk','........k33','....kkkkk33','..kkaakaaka','.kaabaabaab','.kabaabaaba','.kabaabaaba','.kabaabaaba','..kaakaakaa','...kkkkkkkk']],
 gorro:[4,['..........kk...','.......kkkaak..','.....kk111kaak.','....k11112kkk..','...k1111222k...','..k111112222k..','.kaaaaaaaaaaak.','.kaabaaabaaabk.','..kkkkkkkkkkk..']],
 dragao:[4,['a..........','ba.........','kba.......k','.kba......a','.kbak....kb','..kbakk.kab','...kabbkkab','....kkk1222','.....k12223','......kkkkk']],
 elmao:[7,['b..........','bk.........','kbk.......a','.kbk.....ka','.kbbk...kaa','..kbbkkk11a','....kk1112a','.....k112aa','.....kaaaaa','.....k1k...','.....k1k...','......k....']],
 coroao:[3,['..........g','....g....kg','...kak...ka','g..kak..kab','ak.kaakkaab','kakkaabaabg','.kaabaabgbb','.kabgabaabb','..kaaaaaaaa','...kkkkkkkk']],
 aurora:[2,['..........g','.....g...gg','..g..gg..gb','..gg.gb.gbb','...ggbbggbb','.g..gbaabba','..ggbaaaaaa','....k122222','.....kkkkkk']],
 halao:[-2,['.....g.....','......g...g','..gggggggg.','.g.........','g....gggggg','.g..g......','..gggggggg.']],
 bandana:[5,['....kkkkkkk....','...k1112223k...','...k1a12a23k...','...k2112a33kk..','....kkkkkkk3k..']],
 capuz:[8,['.....kkkkk.....','....k11122k....','...k1122223k...','...k12kkk23k...','..k12k...k23k..','..k12k...k23k..','..k12k...k23k..','...k2k...k3k...'],['.....kkkkk.....','....k11122k....','...k1122223k...','...k1122233k...','..k112222333k..','..k112222333k..','..k122223333k..','...k2222333k...']],
 aba:[5,['.....kkkkk.....','....k11222k....','....k12223k....','....kaaaaak....','.kkk1222223kkk.','k1122222222233k','.kkkkkkkkkkkkk.']],
 palha:[5,['.....kkkkk.....','....kbbaaak....','....kbaaaak....','....k33333k....','.kkkbaaaaaakkk.','kbbaaaaaaaaaaak','.kkkkkkkkkkkkk.']],
 pontudo:[5,['.......kk......','......k12k.....','......k122k....','.....k1223k....','.....k12223k...','....kaaabaak...','.kkk12222233kk.','k1122222222233k','.kkkkkkkkkkkkk.']],
 coroa:[3,['...g...g...g...','...k1k.g.k1k...','...kbakbkabk...','...kbabbbaak...','...kgabgbagk...']],
 tiara:[4,['.......g.......','......kgk......','....kkbbbkk....','...kbak.kabk...']],
 chifres:[4,['..kk.......kk..','.kbk.......kbk.','.kabk.....kbak.','..kabkkkkkbak..','...k1222223k...','....kkkkkkk....']],
 elmo:[7,['.......a.......','......kak......','.....kkakk.....','....k11a22k....','...k112a223k...','...kaaaaaaak...','...k1k...k3k...','...k1k...k3k...']],
 penas:[4,['..........kbk..','.........kbbk..','.........kbak..','....kkkkkbak...','...k1222223k...','...kaaabaaak...']],
 halo:[-3,['....ggggggg....','...g.......g...','....ggggggg....']],
 folhas:[4,['...k..k.k..k...','..kakkakakkak..','..kbakabakabk..','...kabaaabak...','....kkkkkkk....']],
 cristais:[4,['.......g.......','....g..g..g....','....gkkgkkg....','...kgabgbagk...','...k1222223k...']],
 capelo:[4,['.kkkkkkkkkkkkk.','k1122222222233k','.kkk1222223kkk.','...k1222223k.a.','...kaaaaaaak.b.']],
 festa:[5,['......kkk......','.....kbbbk.....','.....k1a1k.....','....k1a121k....','....ka1211ak...','...k1121a12k...','...kkkkkkkkk...']],
 raios:[3,['...g...g...g...','..gg..gg..gg...','...g...g...g...','...k1222223k...','...kaabaabak...']],
 lampiao:[5,['.....kkkkk.....','....k11222k....','...k11kgk23k...','...k12kgk23k...','..kaaaaaaaaak..']],
 brasas:[4,['...g...g...g...','...g.g.g.g.g...','...kakakakak...','...kbabababk...','...k1222223k...']],
 sol:[2,['.......g.......','...g...g...g...','....g..b..g....','...kbbbbbbbk...','.ggkbaaaaabkgg.','...kkkkkkkkk...']],
 asas:[5,['.b...........b.','.bb.........bb.','.bbb.......bbb.','..bbak...kabb..','...kk11222kk...','...k1222223k...']],
 touca:[6,['..........kkk..','.........kgggk.','.....kkkk12kk..','....k111223k...','...k1122223k...','...kaaabaaak...','...kkkkkkkkk...']],
 quepe:[5,['....kkkkkkk....','...k1112223k...','..k111222233k..','...kaabgbaak...','...kkkkkkkkk...','....k33333k....']],
 cartola:[5,['....kkkkkkk....','....k11223k....','....k11223k....','....k11223k....','....kaabaak....','..kkk12223kkk..','..kkkkkkkkkkk..']],
 estilhas:[-1,['....g.....g....','..b....g....b..','...g.......g...','.b...b...b...b.']],
 nadadeira:[5,['.......k.......','......kbk......','.....kbabk.....','..kk.kbaak.kk..','..kbkkbaakkak..','...k1122233k...','...kkkkkkkkk...']]};
for(const k in H)H[k].forEach((l,i)=>{if(i&&l[0].length===11)H[k][i]=l.map(r=>r+[...r.slice(0,10)].reverse().join(''));});
const hx=h=>{const v=parseInt(h,16);return[v>>16&255,v>>8&255,v&255];},cache={};
function pontos(id,costas){const k=id+(costas?'c':'');if(cache[k])return cache[k];const r=B.ROU[id];if(!r)return cache[k]=[];const [baixo,f,c]=H[r.chap],g=costas&&c||f,t=r.tec.split(' ').map(hx),b=r.bar.split(' ').map(hx),q={k:t[0].map(v=>v*.7|0),1:t[4],2:t[3],3:t[2],a:b[2],b:b[3],g:r.c},l=[];g.forEach((s,y)=>[...s].forEach((z,x)=>{if(q[z])l.push([x-(s.length>>1),y-g.length+baixo,q[z],z==='g'?1:0]);}));return cache[k]=l;}
// onde fica a cabeça em cada quadro: o meio e o alto do cabelo
const CAB=new Map();function cabeca(n,q){const k=n+q;let v=CAB.get(k);if(v)return v;const S=window.Arte.a.s[n],f=S&&S.f[q];if(!f||!f.w)return null;let s=0,c=0;for(let j=0;j<Math.min(6,f.h);j++)for(let i=0;i<f.w;i++)if(f.a[j*f.w+i]){s+=i;c++;}v=[f.x+s/c+.5-S.w/2,f.y-S.pe];CAB.set(k,v);return v;}
const SOLTA={brasa:()=>({vx:(R()-.5)*10,vy:-14-R()*14,v:.9,r:1,gg:.5+R()*.3,b:.15,f:1,l:.02}),gota:()=>({vx:(R()-.5)*8,vy:-4,g:60,v:.6,r:.6,gg:.92,b:1,f:1}),neve:()=>({vx:(R()-.5)*10,vy:6+R()*8,v:1.1,r:.94,gg:.98,b:1,f:1}),pluma:()=>({vx:-10+R()*20,vy:3+R()*6,v:1.3,r:1,gg:1,b:.96,f:1}),faisca:()=>({vx:(R()-.5)*60,vy:(R()-.5)*60,v:.18,r:1,gg:.95,b:.5,f:5,risco:.04}),folha:()=>({vx:-8+R()*16,vy:7+R()*7,v:1.2,r:.5,gg:.8,b:.34,f:1}),cristal:()=>({vx:0,vy:-7,v:.8,r:.9,gg:.7,b:1,f:1}),papel:()=>({vx:(R()-.5)*18,vy:8+R()*8,v:1.1,r:.6+R()*.4,gg:.6+R()*.4,b:.6+R()*.4,f:1}),sombra:()=>({vx:(R()-.5)*8,vy:-8-R()*8,v:1,r:.36,gg:.18,b:.60,f:1,s:2}),ouro:()=>({vx:(R()-.5)*8,vy:-9,v:.8,r:1,gg:.88,b:.4,f:1})};
const Roupa={H,pontos,cabeca,
  // na cabeça de quem está no palco. entra na mesma camada do corpo para pegar a luz do lugar
  poe(P,m,p,t,x,y,alt){const c=cabeca(p.n,p.q),r=B.ROU[m.rou],h=B.ROU[m.cab];if(!c)return;const k=p.q/31|0,l=h?pontos(m.cab,k===3||k===2&&h.chap==='capuz'):[],z=(p.z||0)+(alt||0),X=Math.round(x+(p.esp?-c[0]:c[0])),Y=Math.round(y)+c[1]-Math.round(z),{W,H:Hh,A,Nn:M,K,D,Id}=P,x0=X-P.cam[0],y0=Y-P.cam[1],bs=Math.round(y)+(p.z?12:7);
    for(const [a,b,cor,g] of l){const xx=x0+(p.esp?-a:a),yy=y0+b;if(xx<0||yy<0||xx>=W||yy>=Hh)continue;const q=yy*W+xx;if(D[q]>bs+1&&D[q]-yy-P.cam[1]>2)continue;A[q]=window.Cajado.tinta(P,cor);M[q]=136;K[q]=28<<3|(g?3+((t>>4)&1):0);D[q]=bs;Id[q]=0;}
    if(r?.solta&&R()<(m.anda?.10:.045)*(P.leve?.5:1))P.solta({x:x+(R()-.5)*14,y:y-6-R()*18,s:1,...SOLTA[r.solta]()});},
  // na tela: x,y é o alto da cabeça. escuro mostra só o vulto
  icone(U,id,x,y,e=1,escuro=0,t=0){for(const [a,b,c,g] of pontos(id))U.ret(x+a*e,y+b*e,e,e,escuro?[44,34,54]:g?c.map(v=>Math.min(255,v*(1+.12*Math.sin(t*.12+a)))):c);}};
window.Roupa=Roupa;
})();
