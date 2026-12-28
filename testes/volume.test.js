const test=require('node:test'),A=require('node:assert'),fs=require('fs'),vm=require('vm');
const le=f=>fs.readFileSync(__dirname+'/../jogo/'+f,'utf8');
const no=()=>new Proxy({},{get:(o,k)=>k in o?o[k]:(o[k]=/^(connect|start|stop|resume)$/.test(k)?()=>{}:{value:0,setTargetAtTime(v){this.value=v;},cancelScheduledValues(){},setValueAtTime(){}})});
const ctx=()=>({currentTime:0,sampleRate:8000,state:'running',destination:{},createGain:no,createDynamicsCompressor:no,createDelay:no,createBiquadFilter:no,createBufferSource:no,createBuffer:(c,n)=>({getChannelData:()=>new Float32Array(n)}),resume(){return Promise.resolve();}});
test('música e efeitos têm volumes separados, e 50 soa como metade',()=>{const w={};vm.runInNewContext(le('som.js'),{window:w,Math,Object,Float32Array,Musica:function(){this.monta=()=>{};this.passo=()=>{};},document:{hidden:false}});const S=new w.Som();S.monta(ctx());
  S.volume(100,0);A.equal(S.gm.gain.value,.8,'no máximo toca como sempre tocou');A.equal(S.g.gain.value,0);A.ok(!S.v&&S.vm);S.volume(0,50);A.equal(S.gm.gain.value,0);A.ok(S.g.gain.value>.25&&S.g.gain.value<.32);});
test('sem ajuste feito começa em 50 nos dois; quem tinha desligado o som continua sem som',()=>{const src=le('app.js'),f=src.match(/vol_\(k\)\{([^\n]*)\}\n/)[1],vol=(cfg,k)=>new Function('k',f).call({s:{cfg}},k);
  A.equal(vol({som:1},'mus'),50);A.equal(vol({som:1},'efe'),50);A.equal(vol({som:0},'mus'),0);A.equal(vol({som:0,mus:70},'mus'),70);A.equal(vol({som:1,efe:0},'efe'),0);});
test('a música só entra quando a pedra vira fogo, sem precisar tocar na tela',()=>{A.match(le('app.js'),/this\.abre_&&!this\.abre_\.fogo/);A.match(le('capa.js'),/preparaCapa\(\)\{this\.som\?\.prepara\(\)/);});
