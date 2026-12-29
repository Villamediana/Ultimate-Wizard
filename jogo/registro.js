// REGISTRO — a memória interna da partida: toda vez que o jogo salva, guarda também como tudo estava naquele momento. Não aparece em tela nenhuma.
// É a base para voltar a qualquer ponto com o nível, os pontos e as magias que se tinha ali. Fica no IndexedDB, longe da partida salva:
// se faltar espaço ou der erro, o jogo segue sem perceber. Cada passo guarda só o que mudou desde o anterior; de tempos em tempos vai um inteiro.
(raiz=>{'use strict';
const SEP='\u0001',INTEIRO=40,MIUDO=new Set(['tempo','hp']); // o que muda o tempo todo e, sozinho, não merece um passo
const caixa=v=>v&&typeof v==='object'&&!Array.isArray(v);
// a partida desmontada em pedaços pequenos, para comparar; os ajustes de som e de mão ficam de fora, porque não pertencem a um momento
const desmonta=s=>{const o={},poe=(k,v)=>{const j=JSON.stringify(v);if(j!==undefined)o[k]=j;};for(const k in s){if(k==='cfg')continue;if(caixa(s[k])){o[k]='{}';for(const q in s[k])poe(k+SEP+q,s[k][q]);}else poe(k,s[k]);}return o;};
const monta=o=>{const s={},l=Object.keys(o);for(const k of l)if(!k.includes(SEP))s[k]=JSON.parse(o[k]);for(const k of l){const i=k.indexOf(SEP);if(i>0)s[k.slice(0,i)][k.slice(i+1)]=JSON.parse(o[k]);}return s;};
const nomes=r=>(r.mudou||[...Object.keys(r.m),...(r.x||[])]).map(k=>k.replace(SEP,'.'));

class Registro{
  constructor(banco,versao=''){this.b=banco;this.v=versao;this.fila=Promise.resolve();this.ns={};this.p=null;this.ant=null;this.k=0;this.falhou=0;}
  // s: a partida, com s.pid | eu: onde ele está | o.t: marca de um momento especial, que entra mesmo sem nada ter mudado
  anota(s,eu,o={}){if(!this.b)return;if(s.pid!==this.p){this.p=s.pid;this.ant=null;}const a=desmonta(s),ant=this.ant,m={},x=[];if(ant){for(const k in a)if(a[k]!==ant[k])m[k]=a[k];for(const k in ant)if(!(k in a))x.push(k);if(!o.t&&!x.length&&Object.keys(m).every(k=>MIUDO.has(k)))return;}
    const cheio=!ant||this.k>=INTEIRO;this.k=cheio?1:this.k+1;this.ant=a;const r={p:s.pid,q:Date.now(),v:this.v,sala:s.sala,nivel:s.nivel,eu:eu||null,...o,...(cheio?{cheio:1,m:a,mudou:ant?[...Object.keys(m),...x]:[]}:{m,x})};
    this.fila=this.fila.then(async()=>{if(this.falhou&&!cheio)return;/* sem o anterior, só um inteiro serve */try{if(this.ns[r.p]==null)this.ns[r.p]=await this.b.ultimo(r.p);r.n=++this.ns[r.p];await this.b.poe(r);this.falhou=0;}catch{this.falhou=1;this.ant=null;}});}
  // todos os passos de uma partida, do primeiro ao último, sem o conteúdo
  async lista(p){await this.fila;return(await this.b.le(p,Infinity)).map(({m,x,p:_,...r})=>({...r,mudou:nomes({m,x,...r})}));}
  // a partida inteira como estava no passo n
  async estado(p,n){await this.fila;const l=await this.b.le(p,n),u=l[l.length-1];if(!u||u.n!==n)return null;let i=l.length-1;while(i>0&&!l[i].cheio)i--;if(!l[i].cheio)return null;const o={...l[i].m};for(const r of l.slice(i+1)){for(const k of r.x)delete o[k];Object.assign(o,r.m);}return{s:monta(o),eu:u.eu,t:u.t,q:u.q,v:u.v};}
  apaga(p){if(!this.b||!p)return;if(this.p===p)this.p=this.ant=null;delete this.ns[p];this.fila=this.fila.then(()=>this.b.apaga(p)).catch(()=>{});}
}
Registro.banco=()=>{if(typeof indexedDB==='undefined')return null;let db;const abre=()=>db=db||new Promise((ok,no)=>{const q=indexedDB.open('uw_registro',1);q.onupgradeneeded=()=>q.result.createObjectStore('passos',{keyPath:['p','n']});q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error);}),
  faz=async(modo,f,tira=v=>v)=>{const d=await abre();return new Promise((ok,no)=>{const t=d.transaction('passos',modo),q=f(t.objectStore('passos'));let r;q.onsuccess=()=>{r=tira(q.result);};t.oncomplete=()=>ok(r);t.onerror=t.onabort=()=>no(t.error);});},ate=(p,n)=>IDBKeyRange.bound([p,0],[p,n]);
  return{ultimo:p=>faz('readonly',c=>c.openKeyCursor(ate(p,Infinity),'prev'),c=>c?c.key[1]:0),poe:r=>faz('readwrite',c=>c.put(r)),le:(p,n)=>faz('readonly',c=>c.getAll(ate(p,n))),apaga:p=>faz('readwrite',c=>c.delete(ate(p,Infinity)))};};
if(typeof module!=='undefined')module.exports=Registro;else raiz.Registro=Registro;
})(typeof window!=='undefined'?window:globalThis);
