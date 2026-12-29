// RAMOS — o Corpo no Cooperativo. Cada parte cresce sem fim e, no caminho, abre cinco efeitos. No Corpo eles são cinco sinais pequenos num botão;
// na página deles cada um tem nome, o que faz, quanto dá e quanto custa. O que ainda não abriu aparece no escuro, com o que falta.
(function(){
'use strict';
const MG=window.Mago,G=window.Progresso,{T}=window.Tema,A=window.App.prototype;
const COR={casca:[255,120,130],punho:[255,150,80],pulmao:[110,190,255],calma:[140,226,200],calo:[214,184,140],passo:[190,230,150],salto:[210,170,255]};
// cada efeito tem o seu desenho, 9 por 9, com a cara do que faz. # é a cor da parte do corpo e + é o claro
const SINAL={
 volta:'....#....|....#....|...###...|..#####..|.##+####.|.#+#####.|.#######.|..#####..|...###...',
 fim:'.##...##.|####.####|###..####|####..###|.###.###.|..#..##..|..##.#...|...#.....|....#....',
 colhe:'.######..|###..###.|#......##|.......#.|......##.|.....##..|....##...|...##....|..##.....',
 sobra:'#########|#...+...#|#...+...#|#.+++++.#|#...+...#|.#..+..#.|.#.....#.|..#...#..|...###...',
 batida:'..#...#..|.#.....#.|#..###..#|..#####..|..##+##..|..#####..|#..###..#|.#.....#.|..#...#..',
 remata:'..#####..|.#######.|##..#..##|##..#..##|####.####|.#######.|..#.#.#..|..#.#.#..|.........',
 abre:'....#....|....#....|.#..#..#.|..#.#.#..|###.+.###|..#.#.#..|.#..#..#.|....#....|....#....',
 dobro:'......##.|.....##..|....##.##|...##.##.|..##.##..|.##.##...|##.##....|..##.....|.##......',
 osso:'.##......|###......|.###.....|...##.+..|..+.+....|..+..##..|.....###.|......###|......##.',
 embalo:'....+....|...+++...|..++.++..|.++...++.|....#....|...###...|..##.##..|.##...##.|#.......#',
 cheio:'...###...|...#.#...|...#.#...|..#...#..|.#+++++#.|#+++++++#|#+++++++#|.#+++++#.|..#####..',
 raspa:'...###...|...#.#...|...#.#...|..#...#..|.#.....#.|#.......#|#.......#|.#+++++#.|..#####..',
 guarda:'.........|.........|.##...##.|#..#.#..#|#...+...#|#..#.#..#|.##...##.|.........|.........',
 jato:'.........|+++++....|.....+...|+#####...|......##.|########.|......##.|+#####...|.........',
 bebe:'.+..+..+.|..+.+.+..|.........|#########|#+++++++#|.#+++++#.|..#####..|....#....|..#####..',
 chao:'.#.#.#...|.#.#.#.#.|.......#.|.######..|.#######.|..######.|..#####..|..#####..|...###...',
 olho:'.........|..#####..|.#.....#.|#..###..#|#..#+#..#|#..###..#|.#.....#.|..#####..|.........',
 leve:'.......##|.....###.|....###..|..#####..|.####+#..|.###+##..|.##+##...|.#+#.....|#........',
 eco:'#........|.#..#....|..#..#..+|#.#..#..+|#.#..#..+|#.#..#..+|..#..#..+|.#..#....|#........',
 espera:'#########|.#.....#.|.#+++++#.|..#+++#..|...#+#...|..#.+.#..|.#..+..#.|.#.+++.#.|#########',
 casco:'.........|..#####..|.##.#.##.|###.#.###|#.##+##.#|###.#.###|.##.#.##.|#.#...#.#|.........',
 teima:'.##......|#..#.....|#..#..+..|.##..+...|.........|...+..##.|..+..#..#|.....#..#|......##.',
 troco:'..#......|.#######.|..#.....#|........#|.........|+........|+.....+..|.+++++++.|......+..',
 dura:'#########|##+++####|##+######|##+######|#########|.#######.|.#######.|..#####..|...###...',
 fria:'....#....|.#..#..#.|..#.#.#..|...###...|####+####|...###...|..#.#.#..|.#..#..#.|....#....',
 vento:'....##...|...#..#..|......#..|######...|.........|########.|........#|.....#..#|......##.',
 quente:'....#....|...##....|...###...|..####.#.|.#####.#.|.##+####.|.#+++###.|.##+++##.|..#####..',
 rastro:'......##.|......##.|......#..|...##....|...##..+.|...#...+.|##....+..|##...++..|#....+...',
 faro:'..#####..|.#+++++#.|#+#####+#|#+#...#+#|#+#.#.#+#|#+#...#+#|#+#####+#|.#+++++#.|..#####..',
 pressa:'#...+....|##..++...|.##..++..|..##..++.|...##..++|..##..++.|.##..++..|##..++...|#...+....',
 vulto:'..#####..|.#######.|.#..#..#.|.#..#..#.|.#######.|.#######.|.#######.|.##.##.#.|.#..#..#.',
 estalo:'#...#...#|.#..#..#.|..#...#..|....+....|##.+++.##|....+....|..#...#..|.#..#..#.|#...#...#',
 ufa:'...###...|...#+#...|...#+#...|####+####|#+++++++#|####+####|...#+#...|...#+#...|...###...',
 gato:'#.......#|##.....##|#########|#########|##+#.#+##|#########|.###+###.|..#####..|.........',
 raio:'.....##..|....##...|...##....|..#####..|....+++..|....++...|...++....|..++.....|.+.......'};
Object.assign(A,{
  ramo_(h,i,x,y,k=1){const U=this.U,c=COR[h].map(v=>v*k),l=COR[h].map(v=>(v+(255-v)*.72)*k);SINAL[MG.RAMOS[h][i][0]].split('|').forEach((q,j)=>[...q].forEach((z,a)=>{if(z!=='.')U.ret(x-4+a,y-4+j,1,1,z==='+'?l:c);}));},
  preco_(tx,c,by,pode,ap){const U=this.U,lw=U.larg(tx)+18+U.larg(''+c),x=Math.round((this.W-lw)/2),q=by+4+(ap?1:0);U.txt(tx,x,q,pode?T.claro:T.fraco);U.icone('alma',x+U.larg(tx)+4,q-1,pode?T.ouro:T.fraco);U.txt(''+c,x+U.larg(tx)+17,q,pode?T.ouro:T.fraco);},
  // a ficha da parte escolhida: o que ela dá hoje, o que passa a dar, e a porta para os efeitos
  fichaOn(h,y){const U=this.U,{W,H}=this,s=this.s,r=s.hab[h.id]||0,c=MG.custoHab(r),pode=s.pts>=c,id='mais:'+h.id;U.ret(0,y-1,W,H-y+1,[14,9,21]);U.painel(2,y,W-4,82,{b:r?T.ouro:T.borda});U.icone(h.ic,7,y+4,[255,226,170]);U.txt(h.n[0],22,y+5,T.claro);U.txt(''+r,W-9-U.larg(''+r),y+5,T.ouro);this.medidas(h.id,y+19);U.botao(id,7,y+40,W-14,15,'',{pri:pode,des:!pode});this.preco_('Melhorar',c,y+39,pode,U.aperta===id);
    const by=y+60,ap=U.aperta==='efeitos'?1:0;U.painel(7,by+ap,W-14,18,{b:T.borda.map(v=>v*1.2),f:ap?[70,44,40]:T.fundo2});U.txt('Efeitos',13,by+5+ap,T.claro);const ac=MG.ativosDe(s.ra,s.at);MG.RAMOS[h.id].forEach(([q],i)=>{const x=56+i*11,ab=r>=MG.ABRE[i],n=s.ra?.[q]|0,b=ac.includes(q)?T.ouro:n?[124,104,120]:ab?COR[h.id].map(v=>v*.5):[58,46,66];U.ret(x-5,by+4+ap,11,11,T.esc);U.ret(x-5,by+4+ap,11,1,b);U.ret(x-5,by+14+ap,11,1,b);U.ret(x-5,by+4+ap,1,11,b);U.ret(x+5,by+4+ap,1,11,b);this.ramo_(h.id,i,x,by+9+ap,ac.includes(q)?1:n?.55:ab?.4:.2);if(ab&&s.pts>=MG.custoRamo(n)&&(this.t>>4)%3)U.ret(x+4,by+3+ap,3,3,T.ouro);});U.toca('efeitos',6,by-1,W-12,21);},
  // ---------- a página dos efeitos ----------
  ini_efeitos(){const l=MG.RAMOS[this.selC]||MG.RAMOS[this.selC='casca'],r=this.s.hab[this.selC]||0;if(MG.RAMO[this.ramoC]?.h!==this.selC)this.ramoC=(l.find((q,i)=>r>=MG.ABRE[i]&&!(this.s.ra?.[q[0]]|0))||l[0])[0];},
  passa_efeitos(){},
  des_efeitos(){const U=this.U,{W,H}=this,s=this.s,h=G.HAB.find(q=>q.id===this.selC),r=s.hab[h.id]||0,cor=COR[h.id],ac=MG.ativosDe(s.ra,s.at).filter(q=>MG.RAMO[q].h===h.id);this.fundoO();this.pagina_(this.topo+22,H,ro=>{let y=this.topo+28-ro;
    const n0=U.z.length;// a parte do corpo, grande, com o quanto ela já cresceu
    if(H-this.topo>=232){const cy=y+14;for(let i=0;i<14;i++){const a=i*.449+this.t*.03;U.ret(60+Math.cos(a)*18,cy+Math.sin(a)*18,1,1,cor,.35+.35*Math.sin(this.t*.1+i));}this.medalha(60,cy,13,r?T.ouro:cor.map(v=>v*.6),r?[74,46,22]:[30,21,38]);U.icone(h.ic,49,cy-11,[255,226,170],{e:2});
      // os dois lugares, um de cada lado: o que está aceso agora
      for(let z=0;z<MG.ATIVOS;z++){const x=z?95:25,id=ac[z],i=id?MG.RAMO[id].q:-1;for(let g=0;g<12;g++)U.ret(z?79+g*.5:36+g*.5,cy,1,1,id?T.ouro:[70,54,78],(g+(this.t>>2))%4<2?.9:.3);for(let j=-9;j<=9;j++)for(let k=-9;k<=9;k++){const d=Math.abs(j)+Math.abs(k);if(d<=9)U.ret(x+k,cy+j,1,1,d>8?T.esc:d>7?id?T.ouro:[92,74,100]:id?[66,42,34]:[20,14,27]);}if(id)this.ramo_(h.id,i,x,cy,1);}y+=35;}
    MG.RAMOS[h.id].forEach(([id,n,x,v,le],i)=>{const q=MG.ABRE[i],k=s.ra?.[id]|0,ab=r>=q,on=this.ramoC===id,li=ac.includes(id),c=MG.custoRamo(k),pode=ab&&s.pts>=c,t=on?U.quebra(x+'.',W-20).slice(0,3):[],alt=on?20+t.length*9+(ab?31:16):19;
      U.painel(3,y,W-6,alt,{b:on?[255,250,232]:li?T.ouro:k?[112,94,112]:ab?cor.map(z=>z*.5):[54,42,62],f:on?[42,29,42]:[22,15,30]});this.ramo_(h.id,i,13,y+9,li?1:ab?.6:.3);U.txt(n,22,y+6,li?T.ouro:ab?T.claro:[122,102,130]);
      if(k)U.txt(''+k,W-9-U.larg(''+k),y+6,li?T.ouro:T.fraco);else if(ab){const z=pode?T.ouro:T.fraco;U.ret(W-15,y+9,7,1,z);U.ret(W-12,y+6,1,7,z);}else U.icone('cad',W-20,y+3,[104,86,114]);
      if(on){let Y=y+18;t.forEach(z=>{U.txt(z,10,Y,ab?T.claro:[150,130,156]);Y+=9;});if(ab){const b=le(v(k+1));let X=10;if(k){const a=le(v(k));U.txt(a,X,Y+1,T.fraco);X+=U.larg(a)+4;this.seta_(X,Y+1);X+=8;}U.txt(b,X,Y+1,T.ouro);const bt='mais:'+id,m=k?62:W-16,q=pode?T.ouro:T.fraco,ap=U.aperta===bt?1:0;U.botao(bt,8,y+alt-18,m,15,'',{pri:pode,des:!pode});if(k){const w=U.larg('+1')+18+U.larg(''+c),X=8+Math.round((m-w)/2);U.txt('+1',X,y+alt-14+ap,pode?T.claro:T.fraco);U.icone('alma',X+U.larg('+1')+3,y+alt-15+ap,q);U.txt(''+c,X+U.larg('+1')+16,y+alt-14+ap,q);U.botao('acende:'+id,72,y+alt-18,W-80,15,li?'Tirar':'Usar',{pri:!li});}else this.preco_('Abrir',c,y+alt-19,pode,ap);}else{/* quanto a parte já cresceu e até onde precisa ir */U.icone(h.ic,9,Y+1,[214,170,150]);const w=W-52-U.larg(q+'');U.barra(23,Y+4,w,r/q,T.ouro,{h:5});U.txt(r+'/'+q,W-9-U.larg(r+'/'+q),Y+2,T.claro);}}
      U.z.splice(n0,0,{id:'ramo:'+id,x:3,y,w:W-6,h:alt});y+=alt+3;});return y;});
    this.cabecalho(h.n[0]);},
});
window.Ramos={SINAL};
})();
