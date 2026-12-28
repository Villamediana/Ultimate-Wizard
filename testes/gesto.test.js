const test=require('node:test'),A=require('node:assert');const N=require('../jogo/nucleo.js'),Magias=require('../jogo/magias.js'),G=require('../jogo/simbolos.js'),{risca,dado}=require('./risco.js');
const sala=(o={})=>{const W=120,H=170,p=new Uint8Array(W*H);for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(x<4||y<4||x>W-5||y>H-5)p[y*W+x]=1;const L=new N.Luta({W,H,parede:p,semente:5,gesto:1});const a=L.entra({x:60,y:130,time:0,els:o.els||[0,1,2,3],mira:48,mag:o.mag??1}),b=L.entra({x:60,y:130-(o.d||40),time:1,hp:300,els:[o.el??0],ia:()=>({...N.nada(),mira:16})});return{L,a,b};};
const roda=(L,n,f)=>{const ev=[];for(let k=0;k<n;k++){const e={...N.nada(),mira:48,...(f?f(k):{})};for(const v of L.passo([e]))ev.push({...v,q:k});}return ev;};
test('o desenho torto de polegar é lido certo',()=>{const r=dado(11);let ok=0,troca=0;for(let i=0;i<12;i++)for(let k=0;k<120;k++){const g=G.reconhece(risca(i,r,1.1));if(g&&g.nota>=G.PASSA){if(g.s===i)ok++;else troca++;}}A.ok(ok/1440>.97,'certo '+ok/1440);A.ok(troca/1440<.01,'trocou '+troca);});
test('linha reta e toque nunca viram símbolo',()=>{const r=dado(3);for(let k=0;k<400;k++){const a=r()*6.28,l=8+r()*50,p=[];for(let j=0;j<=12;j++)p.push([Math.cos(a)*l*j/12+(r()-.5)*.8,Math.sin(a)*l*j/12+(r()-.5)*.8]);const g=G.reconhece(p);A.ok(!g||g.nota<G.PASSA,JSON.stringify(g));}});
test('sem desenhar, nada sai da mão',()=>{const {L,b}=sala();roda(L,90,k=>({lan:k%12===0?1:0,seg:k>40?1:0}));A.equal(b.hp,300);});
test('cada bolinha é um lançamento, em qualquer nível',()=>{for(let mag=1;mag<=5;mag++)for(let s=0;s<12;s++){if(s===9||s===11)continue;const {L,a}=sala({mag});let mx=0;const ev=[];for(let k=0;k<260;k++){a.fol=100;for(const v of L.passo([{...N.nada(),mira:48,des:k===0?s+1:0,lan:k>2&&k%4===0?1:0}]))if(v.t==='gasta')ev.push(v);mx=Math.max(mx,a.mao?a.mao.c:0);}const c=Magias.MAG[s][mag-1].c;A.equal(ev.length,c,s+' nível '+mag);A.equal(mx,c);A.equal(a.mao,null);}});
test('mana só se gasta ao desenhar, e sem mana não acende',()=>{const {L,a}=sala();a.fol=100;L.passo([{...N.nada(),des:1}]);A.ok(a.fol<78&&a.mao);const f=a.fol;for(let k=0;k<30;k++)L.passo([{...N.nada(),mira:48,seg:1}]);A.ok(a.fol>=f,'jato não gasta mana');a.mao=null;a.fol=5;const ev=[...L.passo([{...N.nada(),des:1}])];A.equal(a.mao,null);A.ok(ev.some(v=>v.t==='semmana'));});
test('segurar gasta o símbolo quando solta',()=>{const {L,a,b}=sala({el:2,d:24});let ant=3,des=0;for(let k=0;k<90;k++){L.passo([{...N.nada(),mira:48,des:k===0?1:0,seg:k>2?1:0}]);const c=a.mao?a.mao.c:0;if(k>1&&c<ant){des++;ant=c;}}A.equal(a.mao,null);A.equal(des,3);A.ok(b.hp<290);});
test('dois símbolos se fundem e a mistura certa acontece',()=>{for(let x=0;x<4;x++)for(let y=0;y<4;y++){if(x===y)continue;const {L}=sala({el:[0,1,2,3].find(e=>e!==x&&e!==y)});const ev=roda(L,60,k=>({des:k===0?x+1:k===3?y+1:0,lan:k===8?1:0}));const r=ev.filter(v=>v.t==='reacao'&&v.i===1);A.ok(r.length>=1&&r[0].k===N.PAR[x][y],N.COMBOS[N.PAR[x][y]]+' '+JSON.stringify(r));}});
test('girar, meteoro, raio, cura e casca',()=>{for(const s of [4,5,6,7,8,10]){const {L,b}=sala({d:s===7?28:36,el:(s&3)<2?2:0});roda(L,110,k=>({des:k===0?s+1:0,lan:k===4?1:0}));A.ok(b.hp<298,G.S[s].n+' '+b.hp+' em '+[b.x|0,b.y|0]);}
 // o que age em quem desenha sai na hora, sem segurar nem soltar
 {const {L,a}=sala();a.hp=40;roda(L,3,k=>({des:k===0?10:0}));A.ok(a.hp>55,'curou '+a.hp);A.ok(!a.mao,'nada fica na mão');}
 // a cura repete na hora, dentro ou fora do tempo de misturar, e cada uma gasta mana. sem mana não sai
 {const {L,a}=sala();a.fol=100;for(const f of [0,20,N.JUNTA+30]){roda(L,f,()=>({}));a.hp=40;if(f)a.fol=100;const m=a.fol,ev=roda(L,1,()=>({des:10}));A.ok(ev.some(v=>v.t==='cura')&&a.hp>55,'cura de novo depois de '+f);A.ok(a.fol<m-30,'gasta mana');}a.hp=40;a.fol=5;A.ok(!roda(L,1,()=>({des:10})).some(v=>v.t==='cura'));A.ok(a.hp<42,'sem mana não cura');}
 // rival e aliado continuam esperando
 {const {L,b}=sala({el:1});b.fol=100;b.hp=50;L.acende(b,9,1);A.ok(b.hp>50&&b.cdc>0);}
 {const {L,a}=sala();roda(L,3,k=>({des:k===0?12:0}));A.ok(a.casca>=2);const h=a.hp;L.acerta(a,20,0,{});A.ok(h-a.hp<8);}});
test('raio salta entre molhados',()=>{const {L,b}=sala({mag:3});const c=L.entra({x:85,y:88,time:1,hp:300,els:[0]});b.molhado=c.molhado=1;const ev=roda(L,20,k=>({des:k===0?11:0,lan:k===4?1:0}));A.ok(ev.find(v=>v.t==='raio').p.length>=3);A.ok(c.hp<300);});
test('os 3 bytes levam o símbolo junto',()=>{const r=dado(5);for(let k=0;k<500;k++){const e={mov:(r()*17)|0,dev:(r()*2)|0,mira:(r()*64)|0,el:(r()*4)|0,seg:(r()*2)|0,lan:(r()*2)|0,gir:(r()*2)|0,esq:(r()*2)|0,des:(r()*13)|0};const b=N.grava(e);A.ok(b.every(v=>v>=0&&v<256));A.deepEqual({...N.le(b)},e);}});
test('rival desenha antes de atacar e perde o desenho se for congelado',()=>{const {L,a,b}=sala({els:[0]});b.els=[0,1];b.ia=N.cabeca(4,2,'atirador');a.hp=a.max=9999;let tr=0,des=0;for(let k=0;k<400;k++){for(const v of L.passo([N.nada()]))if(v.t==='acende'&&v.i===1)des++;if(b.traco)tr++;}A.ok(des>=3&&tr>des*8,des+' '+tr);b.gelo=20;L.passo([N.nada()]);A.equal(b.traco,null);});
test('os cinco níveis de cada feitiço funcionam e o quinto rende mais que o primeiro',()=>{const N0=N.nada;for(const s of [0,1,2,3,4,5,6,7,8,10]){const r=[];for(let mag=1;mag<=5;mag++){let q=0;for(const d of [26,38]){const {L,a,b}=sala({mag,d:s===7?28:d,el:(s&3)<2?2:0});b.hp=b.max=3000;for(let k=0;k<200;k++){a.fol=100;L.passo([{...N0(),mira:48,des:k===0?s+1:0,lan:k>2&&k%4===0?1:0}]);b.x=60;b.y=130-(s===7?28:d);}q+=3000-b.hp;}r.push(q);}A.ok(r[4]>r[0]*1.5,G.S[s].n+' '+r.map(x=>x.toFixed(0)));}});
test('afinidade: o mesmo elemento cura criatura, o oposto fere mais, e coluna protege',()=>{const {L}=sala();const c=L.entra({x:30,y:60,time:1,tipo:'brasa',hp:50});c.hp=20;L.acerta(c,10,0,{});A.ok(c.hp>20);const h=c.hp;L.acerta(c,10,1,{marca:0});A.ok(h-c.hp>15);
 for(const el of [0,1,2,3])for(const modo of ['lan','seg']){const {L,a,b}=sala({mag:2,el:(el+2)%4,d:34});L.coisas.push({id:'p',tipo:'pilar',solida:1,x:60,y:112,w:5,h:4,r:8,vale:99,treme:0});L.marca();for(let k=0;k<80;k++){a.fol=100;L.passo([{...N.nada(),mira:48,des:a.mao?0:el+1,[modo]:1}]);}A.ok(b.hp>=299,'elemento '+el+' '+modo+' passou da coluna: '+b.hp);}});
test('pilastra racha e cai: terra quebra rápido, vento quase nada',()=>{const n=el=>{const {L,a,b}=sala({mag:2});b.fora=1;L.coisas.push({id:'p',tipo:'pilar',solida:1,x:60,y:112,w:5,h:4,r:8,vale:1,treme:0});L.marca();for(let k=0;k<900;k++){a.fol=100;L.passo([{...N.nada(),mira:48,des:a.mao?0:el+1,lan:1}]);if(L.coisas[0].vale<=0)return k;}return 999;};const r=[0,1,2,3].map(n);A.ok(r[3]>12&&r[3]<90&&r[0]>r[3]*1.8&&r[2]>r[0]*2,r.join(' '));});
test('durante conversa ninguém se machuca',()=>{const {L,a,b}=sala();b.ia=N.cabeca(3,3,'feroz');b.els=[0];L.quieto=1;for(let k=0;k<200;k++)L.passo([N.nada()]);A.equal(a.hp,a.max);});

test('escudo sai na hora, ainda mistura logo depois, e o ativo vive de mana',()=>{
 {const {L,a}=sala({mag:2});roda(L,2,k=>({des:k===0?13:0}));A.ok(a.esc&&!a.esc.ativo,'escudo básico');roda(L,14,k=>({des:k===10?16:0}));A.ok(a.esc&&a.esc.ativo&&a.esc.rev==='punho','virou contra-ataque');}
 {const {L,a}=sala({mag:2});roda(L,2,k=>({des:k===0?13:0}));a.fol=100;roda(L,70,()=>({}));A.ok(a.fol>=99,'básico não gasta mana');}
 {const {L,a}=sala({mag:2});a.fol=100;roda(L,12,k=>({des:k===0?13:k===8?16:0}));const f0=a.fol;roda(L,60,()=>({}));A.ok(a.fol<f0-8,'gasta '+f0+' '+a.fol);const f1=a.fol;L.acerta(a,10,0,{de:L.m[1],voa:1});A.ok(a.fol<f1-4,'cada resposta gasta');let n=0;while(a.esc&&n++<900)roda(L,1,()=>({}));A.ok(n<900&&a.fol<3,'acaba com a mana, '+n);}
});

test('mistura tem hora: dentro da janela junta, depois dela só troca',()=>{
 {const {L,a}=sala({mag:2});roda(L,N.JUNTA-6,k=>({des:k===0?1:k===40?2:0}));A.ok(a.mao&&a.mao.s2===1,'dentro da janela mistura');}
 {const {L,a}=sala({mag:2});a.fol=100;roda(L,N.JUNTA+20,k=>({des:k===0?1:k===N.JUNTA+10?2:0}));A.ok(a.mao&&a.mao.s2==null&&a.mao.s===1,'fora da janela troca');}
 {const {L,a}=sala({mag:2});a.fol=100;roda(L,N.JUNTA+20,k=>({des:k===0?13:k===N.JUNTA+10?16:0}));A.ok(a.esc&&!a.esc.ativo&&a.mao&&a.mao.s===15,'escudo continua e o punho fica na mão');}
});

test('escudo, cura e casca saem sem apagar o ataque que está na mão',()=>{const mostra=h=>h&&[h.s,h.s2,h.c].join();
 for(const at of [[1],[1,4],[3,10],[0,10],[15]])for(const s of [9,11,12,13,14]){const {L,a}=sala({mag:3});a.hp=50;const p=des=>{a.fol=100;return L.passo([{...N.nada(),mira:48,des}]).map(v=>v.t);};for(const q of at)p(q+1);for(let k=0;k<N.JUNTA+5;k++)p(0);
  const antes=mostra(a.mao);A.ok(antes);p(s+1);A.equal(mostra(a.mao),antes,at+' com '+s);A.ok(s===9?a.hp>50:s===11?a.casca>0:a.esc&&a.esc.el===(s&3)&&a.esc.b<0,'saiu '+s);
  // e o ataque ainda sai, com todas as cargas
  let g=0;const c=a.mao.c,seg=at.join()==='0,10'?1:0;for(let k=0;k<700&&a.mao;k++){a.fol=100;g+=L.passo([{...N.nada(),mira:48,seg,lan:!seg&&k%4===0?1:0}]).filter(v=>v.t==='gasta'&&v.i===0).length;}A.equal(g,c,at+' depois de '+s);}});
test('com ataque na mão, o desenho seguinte se junta ao escudo, que foi o último',()=>{const abre=()=>{const {L,a}=sala({mag:3});const p=des=>{a.fol=100;return L.passo([{...N.nada(),mira:48,des}]);};p(2);p(5);for(let k=0;k<10;k++)p(0);return{L,a,p};};
 // mistura de defesa sai na hora e a caldeira continua na mão
 {const {a,p}=abre();a.hp=50;p(13);const ev=p(10);A.ok(ev.some(v=>v.t==='mistura'&&v.k===N.chaveFusao(9,12)));A.ok(a.mao&&a.mao.s===1&&a.mao.s2===4);}
 // mistura de ataque toma o lugar dela
 {const {a,p}=abre();p(15);p(11);A.ok(a.mao&&a.mao.s===14&&a.mao.s2===10);}
 // ataque simples que já passou do tempo não entra na mistura
 {const {L,a}=sala({mag:3});const p=des=>{a.fol=100;L.passo([{...N.nada(),mira:48,des}]);};p(2);for(let k=0;k<N.JUNTA+5;k++)p(0);p(15);A.equal(L.par_(a,10).s,14);p(11);A.ok(a.mao.s===14&&a.mao.s2===10);}});
