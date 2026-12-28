const test=require('node:test'),A=require('node:assert'),fs=require('fs');
const le=f=>fs.readFileSync(__dirname+'/../jogo/'+f,'utf8');
test('na aventura a ampulheta segura o tempo por 6 segundos, e morrer solta o tempo',()=>{const s=le('jornada.js');A.equal(+s.match(/const PARADO=(\d+)/)[1]/30,6);A.match(s,/v\.t==='parou'\)this\.L\.parou=PARADO/);A.match(s,/L\.parou=0;this\.V\.tp=null/);});
test('a onda do tempo sai uma vez, volta pouco antes do fim e some',()=>{const s=le('vista.js'),ini=s.indexOf('const a=this.tp;if(a&&a.f==null'),fim=s.indexOf('\n',ini),VOLTA=+s.match(/VOLTA=(\d+)/)[1],E=1.625;
  const passo=new Function('L','eu','som','vibra','VOLTA','E',s.slice(ini,fim).replace(/\}$/,'')),V={t:0,tp:{v:0,t0:0,x:0,y:0,f:null}},toques=[];let volta=-1,some=-1;for(let k=0,p=180;k<300;k++){V.t+=1/30;if(p>0)p--;passo.call(V,{parou:p},{x:10,y:20},{toca:n=>toques.push(n)},()=>{},VOLTA,E);if(volta<0&&V.tp&&V.tp.f!=null)volta=p;if(some<0&&!V.tp)some=k;}
  A.equal(volta,VOLTA);A.deepEqual(toques,['ponto']);A.ok(some>180&&some<240,'sumiu em '+some);});
test('na história a câmera só passa do fim do chão enquanto alguém fala',()=>{const f=le('historia.js').match(/fundoCy\(h\)\{([^\n]*)\}\n/)[1],cy=(H,h,desce)=>new Function('h',f).call({H,desce},h);
  A.equal(cy(260,398,0)+260,398,'sem fala a vila vai até embaixo');A.equal(cy(260,398,1)+260,460);A.equal(cy(271,246,0),0,'cenário curto começa do alto');});
