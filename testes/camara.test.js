const test=require('node:test'),A=require('node:assert'),fs=require('fs'),vm=require('vm');
test('a entrada rápida da Câmara do Tempo também passa pela queda, sem fala e em poucos segundos',()=>{const w={},H=240,px=()=>new Uint8ClampedArray(120*H*4),foto=pri=>({px:px(),sem:px(),x:60,y:90,nx:60,ny:110,h:170,pri});vm.runInNewContext(fs.readFileSync(__dirname+'/../jogo/descida.js','utf8'),{window:w,Arte:{ruido:()=>.5,a:{s:{}}},Math,Uint8Array,Uint8ClampedArray});
  const cenas=pri=>w.Descida({foto:foto(pri),vibra(){}},H,'mago',0,'nico'),dura=l=>l.reduce((a,c)=>a+c.d,0),cheia=cenas(1),rapida=cenas(0);A.equal(cheia.length,3);A.equal(rapida.length,3);A.ok(cheia.some(c=>c.falas));A.ok(rapida.every(c=>!c.falas));A.ok(dura(rapida)<4,dura(rapida)+' s');
  // do começo ao fim, sem pular para trás
  const q=rapida[2],P={L:[],px:px(),cam:[0,0],H,W:120,clima(){},ponto(){}},s={};q.ini(P,s);let z=0;for(let t=0;t<q.d;t+=1/30){q.anda(P,t,s,{v:t},false);A.ok(s.z>=z);z=s.z;}A.ok(z>2,'caiu '+z);});
