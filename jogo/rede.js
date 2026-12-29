// REDE — liga o jogo ao servidor. Manda o meu comando a cada quadro e recebe a fita com o comando de todos.
// Sem conta e sem senha: o aparelho guarda uma chave própria. O endereço do servidor vem de online.json, no repositório do jogo.
(function(){
'use strict';
const N=window.Nucleo,CHAVE='uw_online',ENDERECO='https://raw.githubusercontent.com/Villamediana/Ultimate-Wizard/main/online.json',VERSAO=window.Motor.n;
const ls={get(k){try{return localStorage[k];}catch{}},set(k,v){try{localStorage[k]=v;}catch{}}};
class Rede{
  constructor(avisa){this.avisa=avisa;this.on=false;this.fita=[];this.trecho=-1;this.ult=0;this.tent=0;this.ping=0;this.eu={};this.ligado=0;try{this.eu=JSON.parse(ls.get(CHAVE)||'{}');}catch{}this.url=new URLSearchParams(location.search).get('srv')||ls.get('uw_srv')||'';
    // a rede voltou: não espera a próxima tentativa. e quem perdeu o lugar para outro celular só tenta de novo quando a pessoa volta para cá
    addEventListener('online',()=>{if(this.ligado&&!this.on&&!this.outro){this.tent=0;this.conecta();}});document.addEventListener('visibilitychange',()=>{if(!document.hidden&&this.ligado&&this.outro){this.outro=0;this.conecta();}});}
  async endereco(){const t=new URLSearchParams(location.search).get('srv');if(t)return this.url=t;try{const r=await fetch(ENDERECO+'?'+Math.floor(Date.now()/300000),{cache:'no-store'});if(r.ok){const u=(await r.json()).url||'';if(/^wss?:\/\//.test(u)||!u){this.url=u;ls.set('uw_srv',u);}}}catch{}return this.url;}
  // liga e fica ligado enquanto alguém precisar. ficha = função que devolve o personagem de agora
  async liga(ficha){this.ficha=ficha;if(this.ligado){if(this.outro){this.outro=0;this.conecta();}return;}this.ligado=1;this.outro=0;this.tent=0;await this.endereco();if(this.ligado)this.conecta();}
  desliga(){this.ligado=0;clearTimeout(this.tm);clearInterval(this.bt);const w=this.ws;this.ws=null;this.on=false;if(w)try{w.close();}catch{}}
  // troca de Wi-Fi para 4G deixa a ligação aberta e muda por minutos. quem não ouve nada pergunta, e se ninguém responde liga de novo
  bate(){clearInterval(this.bt);this.uv=this.tk=performance.now();this.bt=setInterval(()=>{const t=performance.now(),w=this.ws;if(!w||!this.on)return;/* o celular estava dormindo: começa a contar de agora */if(t-this.tk>12000)this.uv=t-7000;this.tk=t;if(t-this.uv>19000)this.solta(w);else if(t-this.uv>6000)this.manda({t:'ping',c:t});},4000);}
  solta(w){if(this.ws!==w)return;this.on=false;this.ws=null;try{w.close();}catch{}this.avisa({t:'estado',on:false});if(this.ligado){this.tent=0;this.agenda();}}
  conecta(){clearTimeout(this.tm);if(!this.url){this.semServidor=1;this.avisa({t:'estado',on:false});this.agenda();return;}this.semServidor=0;let w;try{w=new WebSocket(this.url);}catch{return this.agenda();}w.binaryType='arraybuffer';this.ws=w;const morre=setTimeout(()=>{if(this.ws===w&&!this.on)w.close();},9000);
    w.onopen=()=>this.ws!==w?w.close():w.send(JSON.stringify({t:'oi',v:VERSAO,id:this.eu.id,chave:this.eu.chave,ficha:this.ficha(),...(this.mais?.()||{})}));
    w.onmessage=e=>{if(this.ws!==w)return;this.uv=performance.now();if(typeof e.data!=='string')return this.recebeFita(new Uint8Array(e.data));let m;try{m=JSON.parse(e.data);}catch{return;}if(m.t==='pong'){const r=performance.now()-m.c;this.ping=this.ping?this.ping*.7+r*.3:r;return;}
      if(m.t==='velho'){this.velho=m.v>VERSAO?'Atualize o jogo':'Servidor desatualizado';this.avisa({t:'estado',on:false});return;}
      if(m.t==='erro'&&!this.on){this.negou=m.m;this.avisa({t:'negou'});return;}if(m.t==='oi'){this.on=true;this.velho=this.negou='';this.tent=0;if(m.id!==this.eu.id||m.chave){this.eu={id:m.id,chave:m.chave||this.eu.chave};ls.set(CHAVE,JSON.stringify(this.eu));}this.bate();this.avisa({t:'estado',on:true});}
      if(m.t==='partida'){this.fita=[];this.vez=0;this.trecho=m.trecho&65535;this.jog=m.ini.jog.length;this.ult=performance.now();}this.avisa(m);};
    w.onclose=e=>{clearTimeout(morre);if(this.ws!==w)return;const era=this.on;this.on=false;this.ws=null;this.outro=e.code===4001?1:0;if(era)this.avisa({t:'estado',on:false});if(this.ligado&&!this.outro)this.agenda();};w.onerror=()=>{};}
  agenda(){clearTimeout(this.tm);this.tent++;this.tm=setTimeout(async()=>{if(!this.ligado)return;if(this.tent%4===0||!this.url)await this.endereco();if(this.ligado)this.conecta();},Math.min(15000,800*Math.pow(1.6,Math.min(8,this.tent))));}
  manda(o){if(this.ws&&this.ws.readyState===1&&(this.on||o.t==='oi')){this.ws.send(JSON.stringify(o));return true;}return false;}
  comando(e){if(this.ws&&this.on&&this.ws.readyState===1&&this.ws.bufferedAmount<4096){const b=N.grava(e);this.ws.send(new Uint8Array([1,b[0],b[1],b[2]]));}if((this.np=(this.np||0)+1)%90===0)this.manda({t:'ping',c:performance.now()});}
  // [2, trecho u16, quadro u32, quantos quadros, quantos magos, três bytes por mago por quadro]
  recebeFita(b){if(b[0]!==2||(b[1]|b[2]<<8)!==this.trecho)return;const n=b[7],p=b[8],q0=(b[3]|b[4]<<8|b[5]<<16|b[6]<<24)>>>0;/* faltou um pedaço da fita: liga de novo e recebe ela inteira */if(q0!==this.vez){if(q0>this.vez&&this.ws)this.solta(this.ws);return;}this.vez+=n;let i=9;for(let k=0;k<n;k++){const l=[];for(let j=0;j<p;j++,i+=3)l.push(N.le([b[i],b[i+1],b[i+2]]));this.fita.push(l);}this.ult=performance.now();}
  get falta(){return this.velho||(this.outro?'Aberto em outro celular':'')||(navigator.onLine===false?'Sem internet':'')||this.negou||(this.semServidor?'Servidor fora do ar':this.tent>2?'O servidor não responde':'Conectando');}
  // há quantos quadros não chega nada
  parado(){return(performance.now()-this.ult)/33;}
}
window.Rede=Rede;
})();
