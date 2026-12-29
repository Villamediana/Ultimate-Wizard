// COFRE — um espelho do jogo no servidor. O jogo mora no celular e funciona sem internet; quando há rede, o que mudou sobe sozinho.
// Quem troca de celular digita o código e recebe tudo de volta: as três partidas, o mago do Cooperativo, os ajustes e a chave da bolsa.
// O servidor também pode mandar um conserto para uma partida, e o jogo aplica sem precisar de versão nova.
(function(){
'use strict';
const A=window.App.prototype,G=window.Progresso,{T}=window.Tema,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x;
const CHAVES=['uw_jogo3','uw_jogo3_1','uw_jogo3_2','uw_mago','uw_viu','uw_cfg','uw_fez','uw_vaga','uw_online','uw_infinito','uw_recorde'],ONDE='uw_cofre',ABC='ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const le=k=>{try{return localStorage[k];}catch{return undefined;}},lej=(k,d)=>{try{return JSON.parse(localStorage[k]||'null')??d;}catch{return d;}},poe=(k,v)=>{try{if(v==null)delete localStorage[k];else localStorage[k]=typeof v==='string'?v:JSON.stringify(v);return true;}catch{return false;}};
const limpo=c=>String(c||'').toUpperCase().replace(/[^A-Z0-9]/g,''),bonito=c=>limpo(c).replace(/(.{4})(?=.)/g,'$1-');
// uma soma curta do conteúdo, só para saber se mudou
const soma=t=>{let a=5381,b=52711;for(let i=0;i<t.length;i++){const c=t.charCodeAt(i);a=(a*33^c)|0;b=(b*31+c)|0;}return(a>>>0).toString(36)+(b>>>0).toString(36)+t.length;};
const ESPERA=[12,30,60,120,300,600]; // segundos entre tentativas quando não dá certo
class Cofre{
  constructor(app){this.app=app;this.c=lej(ONDE,{});if(!this.c.ap)this.c.ap=Date.now().toString(36)+Math.random().toString(36).slice(2,8);this.falhas=0;this.tm=0;this.ult=0;this.st='';
    addEventListener('online',()=>{this.falhas=0;this.marca(1500);});document.addEventListener('visibilitychange',()=>{if(document.hidden)this.sobe();});this.marca(9000);}
  guarda(){poe(ONDE,this.c);}
  dados(){const k={};for(const n of CHAVES){const v=le(n);if(v!=null)k[n]=v;}return k;}
  // só vale a pena guardar quem já começou alguma coisa
  temJogo(k=this.dados()){return!!k.uw_mago||['uw_jogo3','uw_jogo3_1','uw_jogo3_2'].some(n=>{try{return JSON.parse(k[n]||'null')?.hist;}catch{return false;}});}
  resumo(k){const v=['uw_jogo3','uw_jogo3_1','uw_jogo3_2'].map((n,i)=>{try{const g=JSON.parse(k[n]||'null');return g&&g.hist?{v:i,nv:g.nivel,t:g.tempo||0,f:g.fim||0,s:g.sala}:null;}catch{return null;}}).filter(Boolean);let m=null;try{const g=JSON.parse(k.uw_mago||'null');if(g)m={n:g.nome,nv:g.nivel,h:g.melhor||0};}catch{}return{v,m};}
  // algo mudou: sobe daqui a pouco, juntando o que vier no meio do caminho
  marca(ms=8000){if(this.tm)return;const falta=Math.max(ms,this.ult+40000-Date.now());this.tm=setTimeout(()=>{this.tm=0;this.sobe();},falta);}
  adia(){const s=ESPERA[Math.min(this.falhas,ESPERA.length-1)];this.falhas++;clearTimeout(this.tm);this.tm=setTimeout(()=>{this.tm=0;this.sobe();},s*1000*(.8+Math.random()*.4));}
  // uma conversa curta com o servidor: abre, pergunta, ouve e fecha
  async fala(o,ms=15000){if(navigator.onLine===false)throw Error('rede');const url=await this.url();if(!url)throw Error('rede');return new Promise((ok,no)=>{let w,fim=0;const acaba=(f,v)=>{if(fim)return;fim=1;clearTimeout(t);try{w&&w.close();}catch{}f(v);},t=setTimeout(()=>acaba(no,Error('demorou')),ms);try{w=new WebSocket(url);}catch(e){return acaba(no,e);}w.onopen=()=>w.send(JSON.stringify({t:'cofre',...o}));w.onmessage=e=>{let m;try{m=JSON.parse(e.data);}catch{return;}if(m.t==='cofre')acaba(ok,m);};w.onerror=()=>acaba(no,Error('rede'));w.onclose=()=>acaba(no,Error('rede'));});}
  async url(){const r=this.r_=this.r_||new window.Rede(()=>{});return r.url||await r.endereco();}
  async sobe(forca){if(this.indo||this.c.velho&&!forca)return;const k=this.dados();if(!this.temJogo(k))return;const t=JSON.stringify(k),s=soma(t);if(s===this.c.s&&!forca){this.falhas=0;return;}this.indo=1;
    try{const m=await this.fala({op:'guarda',codigo:this.c.codigo||null,n:this.c.n||0,ap:this.c.ap,forca:forca?1:0,dados:t,resumo:this.resumo(k),feitos:this.c.feitos||[]});this.ult=Date.now();
      if(m.velho){this.c.velho=1;this.c.de=m.quando;this.guarda();}else if(m.ok){this.falhas=0;Object.assign(this.c,{codigo:m.codigo||this.c.codigo,n:m.n,s,quando:Date.now(),velho:0,feitos:[]});this.guarda();if(m.conf)poe('uw_conf',m.conf);if(m.ajustes?.length)this.aplica(m.ajustes);}else throw Error(m.erro||'não');}
    catch(e){this.ult=Date.now();this.erro=e.message;this.adia();}finally{this.indo=0;}}
  // conserto que veio do servidor: muda só os campos pedidos, na partida pedida
  aplica(l){const A_=this.app;for(const a of l){const n='uw_jogo3'+(a.vaga?'_'+a.vaga:''),alvo=a.mago?'uw_mago':n,vivo=a.mago?(A_.s.on?A_.s:null):!A_.s.on&&(A_.vaga|0)===(a.vaga|0)?A_.s:A_.sH&&(A_.vaga|0)===(a.vaga|0)?A_.sH:null,g=vivo||lej(alvo,null);if(g&&a.poe&&typeof a.poe==='object'){Object.assign(g,a.poe);poe(alvo,g);if(vivo&&a.poe.fim&&A_.tela==='jogo'&&!A_.s.on){A_.Jn=null;A_.vai('titulo');}}(this.c.feitos=this.c.feitos||[]).push(a.id);}this.guarda();if(A_.tela==='partidas')A_.ini_partidas();this.marca(1500);}
  async busca(codigo){const c=limpo(codigo);if(c.length!==12)throw Error('codigo');const m=await this.fala({op:'pega',codigo:c});if(!m.ok)throw Error(m.erro||'codigo');return{...m,codigo:c};}
  // troca o jogo deste celular pelo do cofre
  recebe(m){const k=JSON.parse(m.dados);for(const n of CHAVES)poe(n,k[n]??null);this.c={ap:this.c.ap,codigo:m.codigo,n:m.n,s:soma(m.dados),quando:Date.now(),velho:0,feitos:[]};this.guarda();location.reload();}
}
Object.assign(A,{
  conf(k,d){const c=lej('uw_conf',null);return c&&c[k]!=null?c[k]:d;},
  ini_cofre(){this.cofT='';this.cofM=null;this.cofE='';this.certeza=0;this.cofre?.sobe();},passa_cofre(){},
  des_cofre(){const U=this.U,P=this.P,{W,H}=this,c=this.cofre?.c||{},y0=this.topo+4;P.Hy=H;P.alt=0;P.cam=[0,0];P.chapado([14,9,21]);U.novo();this.volta_(y0);U.txt('Seu jogo',W/2,y0+2,T.claro,{meio:1});if(this.cofT==='digita'&&!this.cofM)return this.desDigita_(y0+30);this.pagina_(y0+18,H,ro=>this.corpoCof_(c,y0+30-ro,ro));},
  desDigita_(y){const U=this.U,{W}=this;U.txt('Código',W/2,y,T.fraco,{meio:1});if(this.cofE)U.txt(this.cofE,W/2,y+44,this.cofE==='Procurando'?T.fraco:T.mal,{meio:1});},
  corpoCof_(c,y,ro){const U=this.U,{W,H}=this;
    if(this.cofM){const r=this.cofM.resumo||{},l=[...(r.v||[]).map(v=>'Nível '+v.nv+(v.f?', completa':'')+', '+tempo(v.t)),...(r.m?[r.m.n+', nível '+r.m.nv]:[])];U.txt('Achei',W/2,y,T.ouro,{meio:1});y+=14;l.forEach(t=>{U.txt(t,W/2,y,T.claro,{meio:1});y+=11;});y+=6;if(this.cofre.temJogo()){y+=U.bloco('O jogo que está neste celular vai sair.',10,y,W-20,T.mal,{meio:1})+6;}U.botao('cofSim',10,y,W-20,20,this.certeza||!this.cofre.temJogo()?'Trazer para cá':'Trazer mesmo assim',{pri:1});U.botao('cofNao',10,y+25,W-20,17,'Agora não');return y+46;}
    if(c.codigo){U.txt('Código de recuperação',W/2,y,T.fraco,{meio:1});U.painel(8,y+12,W-16,44,{b:T.ouro});bonito(c.codigo).split('-').forEach((q,i)=>this.P.texto(q,W/2,y+(i<1?17:0)+0,[255,226,150],{meio:1,...(i?{a:0}:{})}));const p=bonito(c.codigo).split('-');U.ret(10,y+14,W-20,40,[22,15,30]);p.forEach((q,i)=>U.txt(q.split('').join(' '),W/2,y+18+i*12,[255,226,150],{meio:1}));y+=62;U.botao('cofCopia',22,y,W-44,16,this.copiou>0?'Copiado':'Copiar');if(this.copiou>0)this.copiou--;y+=26;}
    else{U.txt(this.cofre?.temJogo()?'Ainda não subiu':'Nada para guardar ainda',W/2,y+8,T.fraco,{meio:1});y+=30;}
    if(c.velho){y+=U.bloco('Outro celular guardou um jogo mais novo.',10,y,W-20,T.mal,{meio:1})+5;U.botao('cofTraz',10,y,W-20,17,'Trazer o de lá');U.botao('cofForca',10,y+21,W-20,17,this.certeza?'Certeza?':'Ficar com este',{c:this.certeza?T.mal:undefined});y+=46;}
    else if(c.quando){U.txt(this.cofre.indo?'Guardando':navigator.onLine===false?'Sem internet. Sobe depois.':'Guardado '+ha(c.quando),W/2,y,T.fraco,{meio:1});y+=18;}
    const Y=Math.max(y+6,H-34-ro);U.botao('cofTem',14,Y,W-28,18,'Tenho um código');return Y+22;},
  clicaCofre(a){if(a==='cofre'){this.vai('cofre',{de:this.tela,d0:this.d});return true;}if(this.tela!=='cofre')return false;const f=this.cofre;
    if(a==='cofCopia'){const t=bonito(f.c.codigo);try{navigator.clipboard?.writeText(t).catch(()=>{});}catch{}try{window.Ponte?.copia?.(t);}catch{}this.copiou=50;return true;}
    if(a==='cofTem'){this.cofT='digita';this.cofE='';this.tt=0;this.poeCampo_(10,this.topo+46,this.W-20,20,'',14,'XXXX-XXXX-XXXX',v=>{if(limpo(v).length===12)this.cofPede_(v);});const i=document.querySelector('input[type=text]:last-of-type');if(i){i.setAttribute('autocapitalize','characters');i.style.textTransform='uppercase';i.oninput=()=>{const v=limpo(i.value).slice(0,12);i.value=bonito(v);if(v.length===12)this.cofPede_(v);};i.focus();}return true;}
    if(a==='cofTraz'){this.cofPede_(f.c.codigo);return true;}if(a==='cofForca'){if(!this.certeza){this.certeza=1;return true;}this.certeza=0;f.c.velho=0;f.sobe(1);return true;}
    if(a==='cofSim'){if(f.temJogo()&&!this.certeza){this.certeza=1;return true;}f.recebe(this.cofM);return true;}if(a==='cofNao'){this.cofM=null;this.cofT='';this.certeza=0;return true;}
    if(a==='volta'){this.tiraCampo_();if(this.cofM||this.cofT){this.cofM=null;this.cofT='';return true;}this.vai(this.d.de||'titulo',this.d.d0||{});return true;}return false;},
  async cofPede_(v){if(this.cofI)return;this.cofI=1;this.tiraCampo_();this.cofT='digita';this.cofE='Procurando';try{this.cofM=await this.cofre.busca(v);this.certeza=0;}catch(e){this.cofE=e.message==='codigo'?'Código não encontrado':'Sem conexão';this.tt=0;setTimeout(()=>{if(this.cofT==='digita'&&!this.cofM){this.cofT='';}},1800);}this.cofI=0;},
});
const tempo=t=>{const m=Math.round((t||0)/1800);return m<60?m+' min':(m/60|0)+' h '+m%60+' min';},ha=q=>{const s=(Date.now()-q)/1000;return s<90?'agora':s<5400?'há '+Math.round(s/60)+' min':s<129600?'há '+Math.round(s/3600)+' h':'há '+Math.round(s/86400)+' dias';};
Object.assign(Cofre,{limpo,bonito,soma,CHAVES,tempo});window.Cofre=Cofre;void G;void cl;
})();
