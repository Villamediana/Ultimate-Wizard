// CARTAS — o mapa: miniatura no canto e carta inteira do andar, com o que já foi visto.
(function(){
'use strict';
const {T,COR8}=window.Tema,E=window.Sala.E;
// onde fica cada lugar no andar: coluna, linha. as salas 't:' são trechos sorteados
const ATOS=[
 {n:'As Celas',k:'f1',nos:{f1_cela:[1,6],f1_corredor:[1,5],'t:f1a':[1,4],f1_guarda:[1,3],f1_fogo:[1,2],'t:f1b':[2,2],f1_deposito:[3,2],f1_portao:[1,1]}},
 {n:'A Cisterna',k:'f2',nos:{f2_canal:[1,7],'t:f2a':[1,6],f2_ponte:[1,5],f2_enfermaria:[1,4],f2_fogo:[1,3],f2_ruina:[0,3],'t:f2b':[2,3],f2_poco:[3,3],f2_portao:[1,2]}},
 {n:'O Bosque e a Forja',k:'f3',nos:{f3_ceu:[1,8],'t:f3c':[1,7],f3_fornos:[1,6],'t:f3a':[1,5],f3_muro:[1,4],f3_fogo:[1,3],'t:f3b':[2,3],f3_arsenal:[3,3],f3_patio:[1,2],f3_portao:[1,1],f3_saida:[1,0]}},
 {n:'O Avesso',k:'v4',nos:{v4_vila:[2,3],'t:v4a':[1,3],v4_colina:[0,3],'t:v4b':[3,3],v4_lago:[4,3],v4_telhado:[2,4],'t:v4c':[2,2]}},
 {n:'A Biblioteca',k:'f4',nos:{f4_estantes:[2,7],'t:f4a':[2,6],f4_leitura:[2,5],f4_fogo:[2,4],'t:f4b':[1,4],f4_tumbas:[0,4],f4_vigia:[2,3],f4_espelho:[2,2]}},
 {n:'O Trono',k:'f5',nos:{f5_ilhas:[1,6],'t:f5a':[1,5],f5_escada:[1,4],f5_elias:[1,3],f5_trono:[1,2],f5_portas:[1,1]}}];
const ato=nome=>ATOS.find(a=>a.nos[nome]||a.nos[nome.split(':').slice(0,2).join(':')]);
const NOMES={f1_cela:'Cela',f1_corredor:'Corredor',f1_guarda:'Guarita',f1_fogo:'Fogueira',f1_deposito:'Depósito',f1_portao:'Portão',f2_canal:'Canal',f2_ponte:'Ponte',f2_enfermaria:'Enfermaria',f2_fogo:'Fogueira',f2_ruina:'Ruína',f2_poco:'Poço',f2_portao:'Portão',f3_ceu:'Clareira',f3_fornos:'Fornos',f3_muro:'Muro',f3_fogo:'Fogueira',f3_arsenal:'Arsenal',f3_patio:'Pátio',f3_portao:'Portão',f3_saida:'A porta',v4_vila:'Vila',v4_colina:'Colina',v4_lago:'Lago',v4_telhado:'Telhado',v4_mapa:'Morro',f4_estantes:'Estantes',f4_leitura:'Leitura',f4_fogo:'Fogueira',f4_tumbas:'Tumbas',f4_vigia:'Vigia',f4_espelho:'Espelhos',f5_ilhas:'Ilhas',f5_escada:'Escada',f5_elias:'Porta',f5_trono:'Trono',f5_portas:'As portas','t:f1a':'Celas fundas','t:f1b':'Porões','t:f2a':'Galerias','t:f2b':'Alagados','t:f3c':'Bosque virado','t:f3a':'Oficinas','t:f3b':'Escória','t:v4a':'Campos','t:v4b':'Neve','t:v4c':'Cinzas','t:f4a':'Corredores','t:f4b':'Catacumbas','t:f5a':'Céu'};
const FOGO=['f2_canal','f3_ceu','f4_estantes','f5_escada','f1_fogo','f2_fogo','f3_fogo','v4_vila','f4_fogo','f5_ilhas'],CHEFE=['f1_portao','f2_portao','f3_portao','v4_lago','f4_vigia','f5_elias','f5_trono'],BAU=['f1_deposito','f2_poco','f3_arsenal','f4_tumbas'];
const corPapel={tesouro:T.ouro,santuario:[130,210,255],bilhete:[214,190,150],enigma:[200,150,255],elite:[230,90,80],biblioteca:[255,206,120]},icPapel={biblioteca:'livro',tesouro:'bau',santuario:'agua',bilhete:'livro',enigma:'cad',elite:'caveira'},NOMEP={biblioteca:'biblioteca',tesouro:'baú',santuario:'fonte',bilhete:'bilhete',enigma:'enigma',elite:'perigo'};
// miniatura de um trecho em salas
function grade(U,j,X,Y,cw,ch,ic){const tr=j.def.trecho,s=j.s,xs=tr.salas.map(q=>q.x),ys=tr.salas.map(q=>q.y),x0=Math.min(...xs),y0=Math.min(...ys),x1=Math.max(...xs),y1=Math.max(...ys),px=cw>12?3:2;
  tr.salas.forEach((q,i)=>{const x=X+(q.x-x0)*(cw+px),y=Y+(q.y-y0)*(ch+px),v=s.vis[q.id+':'+tr.q],ob=s.obj[q.id+':'+tr.q]||{};const viz=Object.values(q.portas).some(k=>s.vis[tr.salas[k].id+':'+tr.q]);if(v)for(const d in q.portas){if(d==='L')U.ret(x+cw,y+(ch>>1)-(cw>12?1:0),px,cw>12?3:1,[150,120,160]);if(d==='S')U.ret(x+(cw>>1)-(cw>12?1:0),y+ch,cw>12?3:1,px,[150,120,160]);}
    if(!v&&!viz&&!s.f['mapa_'+tr.id])return;const eu=i===j.def.sorte;U.ret(x-1,y-1,cw+2,ch+2,T.esc,.85);U.ret(x,y,cw,ch,eu?[(j.V.t*3|0)%2?255:226,236,190]:v?[112,88,126]:[50,38,60]);const c=v||s.f['mapa_'+tr.id]?corPapel[q.papel]:null;
    if(c&&!eu){const a=cw>12?5:3,b=cw>12?5:2;const feito=q.papel==='tesouro'&&Object.keys(ob).some(k=>k[0]==='C');if(!feito){if(ic&&cw>12){U.icone(icPapel[q.papel],x+((cw-11)>>1),y+((ch-11)>>1),c);j.leg.add(q.papel);}else U.ret(x+((cw-a)>>1),y+((ch-b)>>1),a,b,c);}}
    if(i===tr.saida&&(v||viz)){const d=tr.sai;U.ret(d==='N'||d==='S'?x+(cw>>1)-1:d==='O'?x-2:x+cw,d==='N'?y-2:d==='S'?y+ch:y+(ch>>1)-1,d==='N'||d==='S'?3:2,d==='N'||d==='S'?2:3,T.ouro);}
    });return(y1-y0+1)*(ch+px);}
// campo aberto: aparece conforme se anda
function nevoa(j){const M=j.M,W=M.l[0].length,H=M.l.length,k=j.uid,n=j.nev=j.nev||{};if(!n[k])n[k]=new Uint8Array(W*H);const a=n[k],tx=Math.floor(j.eu.x*E/16),ty=Math.floor((j.eu.y*E-24)/13);for(let y=ty-7;y<=ty+6;y++)for(let x=tx-6;x<=tx+6;x++)if(x>=0&&y>=0&&x<W&&y<H&&(x-tx)**2+(y-ty)**2<46)a[y*W+x]=1;return{a,W,H,tx,ty};}
function campo(U,j,X,Y,e,rec){const {a,W,H,tx,ty}=nevoa(j),l=j.M.l,ob=j.s.obj[j.uid]||{},x0=rec?Math.max(0,Math.min(W-rec,tx-(rec>>1))):0,y0=rec?Math.max(0,Math.min(H-rec,ty-(rec>>1))):0,w=rec||W,h=rec||H,tudo=j.def.trecho&&j.s.f['mapa_'+j.def.trecho.id];U.ret(X-1,Y-1,w*e+2,h*e+2,T.esc,.8);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const c=l[y+y0]&&l[y+y0][x+x0];if(!c||!a[(y+y0)*W+x+x0]&&!tudo)continue;U.ret(X+x*e,Y+y*e,e,e,c==='#'||c===' '||c==='%'?[40,34,52]:c==='~'?[52,110,168]:c===','||c==='='?[172,136,98]:c==='P'?[70,60,80]:[100,112,96]);}
  const m=(x,y,c,r)=>{if(!a[y*W+x]&&!tudo)return;const X1=X+(x-x0)*e,Y1=Y+(y-y0)*e;if(x<x0||y<y0||x>=x0+w||y>=y0+h)return;U.ret(X1-r,Y1-r,2*r+1,2*r+1,T.esc);U.ret(X1-r+1,Y1-r+1,2*r-1,2*r-1,c);},r=e>1?2:1;
  l.forEach((r_,y)=>[...r_].forEach((c,x)=>{const id=c+x+'_'+y;if(c==='C')m(x,y,ob[id]?[120,96,52]:T.ouro,r);if(c==='F')m(x,y,[130,210,255],r);if(c==='Y'&&!ob[id])m(x,y,T.alma,r);if(c==='f')m(x,y,[255,140,50],r);if('NSLO'.includes(c)&&(c==='N'||c==='S'?l[y][x-1]===c&&l[y][x+1]===c:l[y-1]&&l[y-1][x]===c&&l[y+1]&&l[y+1][x]===c))m(x,y,[255,240,190],r);}));
  if((j.V.t*4|0)%3){const X1=X+(tx-x0)*e,Y1=Y+(ty-y0)*e;U.ret(X1-1,Y1-1,3,3,[255,255,255]);}return h*e;}
function andar(U,j,X,Y,sx,sy,nomes){const a=ato(j.nome);if(!a)return 0;const s=j.s,ks=Object.keys(a.nos),aqui=ks.find(k=>k===j.nome||k===j.nome.split(':').slice(0,2).join(':')),vis=k=>k[0]==='t'?s.f['x_'+k.slice(2)]||k===aqui||s.tre[k.slice(2)]!=null:s.vis[k],xs=ks.map(k=>a.nos[k][0]),ys=ks.map(k=>a.nos[k][1]),x0=Math.min(...xs),y0=Math.min(...ys),w=nomes?16:5,h=nomes?12:4;
  for(const k of ks)for(const q of ks){const [x,y]=a.nos[k],[u,v]=a.nos[q];if(!vis(k))continue;if(u===x+1&&v===y)U.ret(X+(x-x0)*sx+w,Y+(y-y0)*sy+(h>>1),sx-w,nomes?2:1,[120,96,130]);if(v===y+1&&u===x)U.ret(X+(x-x0)*sx+(w>>1)-(nomes?1:0),Y+(y-y0)*sy+h,nomes?2:1,sy-h,[120,96,130]);}
  for(const k of ks){const [x,y]=a.nos[k],v=vis(k),viz=ks.some(q=>vis(q)&&Math.abs(a.nos[q][0]-x)+Math.abs(a.nos[q][1]-y)===1);if(!v&&!viz)continue;const X1=X+(x-x0)*sx,Y1=Y+(y-y0)*sy,eu=k===aqui;U.ret(X1-1,Y1-1,w+2,h+2,T.esc,.9);U.ret(X1,Y1,w,h,eu?[(j.V.t*3|0)%2?255:226,236,190]:v?k[0]==='t'?[84,72,110]:[112,88,126]:[46,35,56]);
    if(nomes){const ic=FOGO.includes(k)?'fogo':CHEFE.includes(k)?'caveira':BAU.includes(k)?'bau':null;if(v&&ic)U.icone(ic,X1+3,Y1+1,ic==='fogo'?COR8[0]:ic==='bau'?T.ouro:[230,110,96]);if(!v)U.txt('?',X1+8,Y1+3,T.fraco,{meio:1});}
    else if(FOGO.includes(k)&&!eu&&v)U.ret(X1+2,Y1+1,1,2,[255,150,60]);}
  return(Math.max(...ys)-y0+1)*sy;}
// fogueiras já acesas, na ordem do caminho
const ORDEM=['f1_fogo','f2_canal','f2_fogo','f3_ceu','f3_fogo','v4_vila','v4_lago','f4_estantes','f4_fogo','f5_ilhas','f5_escada'],LUGAR={f1_fogo:'As celas',f2_canal:'O canal',f2_fogo:'A cisterna',f3_ceu:'O bosque virado',f3_fogo:'A forja',v4_vila:'A vila',v4_lago:'O lago',f4_estantes:'As estantes',f4_fogo:'A biblioteca',f5_ilhas:'As ilhas',f5_escada:'A escada'};
const Cartas={ATOS,NOMES,fogueiras:s=>ORDEM.filter(k=>s.fogs&&s.fogs[k]).map(k=>[k,LUGAR[k],'']),onde:s=>{const k=(s.sala||'').replace(/^t:/,'').slice(0,2),n={p0:'A feira',f1:'As celas',f2:'A cisterna',f3:'O bosque e a forja',v4:'O Avesso',f4:'A biblioteca',f5:'O trono',e7:'De volta',e8:'1958',ar:'Treino'}[k]||'';return[n,''];},ato,mini(j,x,y){const U=j.U;if(j.def.trecho&&!j.def.aberto)return grade(U,j,x,y,7,6);if(j.def.aberto)return campo(U,j,x,y,1,30);return andar(U,j,x,y,8,6);},
  desenha(app){const U=app.U,P=app.P,{W,H}=P,j=app.Jn,s=app.s;P.Hy=H;P.chapado([16,10,22]);U.novo();const y0=5+app.topo,a=ato(j.nome),tr=j.def.trecho,aba=app.mapa_??(tr?1:0);j.leg=new Set();j.V.t+=1/30;U.txt(tr&&aba?NOMES['t:'+tr.id]:a?a.n:'',W/2,y0+1,T.ouro,{meio:1});const m=window.Textos.META(s);U.painel(4,y0+16,W-8,22,{b:T.borda});U.bloco(m,W/2-(W-16)/2,y0+27-4.5*U.quebra(m,W-16).length-1,W-16,[214,196,226],{meio:1});
    const topo=y0+(tr?60:46);if(tr){for(const [i,n] of [[0,'Andar'],[1,'Trecho']]){U.botao('mapa_:'+i,8+i*54,y0+42,50,14,n,{pri:aba===i});}}
    if(tr&&aba){if(j.def.aberto){const l=j.M.l,e=l[0].length*3<=W-8&&l.length*3<=H-topo-30?3:l[0].length*2.5<=W?2:1;campo(U,j,(W-l[0].length*e)>>1,topo+2,e);}else{const xs=tr.salas.map(q=>q.x),n=Math.max(...xs)-Math.min(...xs)+1,cw=Math.min(18,((W-16)/n|0)-3);grade(U,j,(W-n*(cw+3))>>1,topo+4,cw,Math.round(cw*.8),1);}
// a legenda só fala do que está desenhado ali, com o mesmo ícone
      const l=[...j.leg];l.forEach((q,i)=>{const x=6+(i%2)*56,y=H-6-Math.ceil(l.length/2)*13+(i>>1)*13;U.icone(icPapel[q],x,y,corPapel[q]);U.txt(NOMEP[q],x+14,y+1,T.claro);});}
    else if(a){const v=Object.values(a.nos),n=Math.max(...v.map(q=>q[0]))-Math.min(...v.map(q=>q[0]))+1,ys=v.map(q=>q[1]),h=Math.max(...ys)-Math.min(...ys)+1,sy=Math.min(24,(H-topo-30)/h|0),sx=n>4?21:26;andar(U,j,(W-(n*sx-(sx-16)))>>1,topo+4,sx,sy,1);U.txt(NOMES[j.nome]||NOMES[j.nome.split(':').slice(0,2).join(':')]||'',W/2,H-16,T.claro,{meio:1});}
    app.volta_(app.topo+4);}};
window.Cartas=Cartas;
})();
