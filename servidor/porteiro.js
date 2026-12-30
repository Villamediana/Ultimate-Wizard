'use strict';
/* O porteiro: quem entra, de onde e com que pressa. Muita gente de operadora de celular sai pelo mesmo endereço, por isso os limites por endereço são largos.
   Se o proxy da frente não disser o endereço de cada um, essa parte fica desligada, para ninguém pagar pelos outros. */
module.exports=({agora,PORIP=+process.env.PORIP||120})=>{
const ligados=new Map(),conta=new Map();
const local=a=>!a||a==='::1'||a.startsWith('127.')||a.startsWith('::ffff:127.');
// só acredita no cabeçalho quando a ligação vem do proxy desta máquina
function de(rq){const a=rq.socket.remoteAddress||'';if(!local(a))return a;const h=rq.headers,x=String(h['cf-connecting-ip']||h['x-real-ip']||String(h['x-forwarded-for']||'').split(',').pop()||'').trim();return x.length>2&&x.length<46?x:null;}
// no máximo n vezes por hora, por endereço e por assunto
function pode(ip,k,n){if(!ip)return true;const c=k+ip,t=agora();let o=conta.get(c);if(!o||t>o.ate)conta.set(c,o={n:0,ate:t+3600e3});return++o.n<=n;}
const usou=(ip,k)=>{const o=ip&&conta.get(k+ip);return o&&agora()<o.ate?o.n:0;};
setInterval(()=>{const t=agora();for(const [k,o] of conta)if(t>o.ate)conta.delete(k);},300e3).unref();
return{de,pode,usou,entra(ip){if(!ip)return true;const n=(ligados.get(ip)||0)+1;if(n>PORIP)return false;ligados.set(ip,n);return true;},sai(ip){if(!ip)return;const n=(ligados.get(ip)||1)-1;if(n>0)ligados.set(ip,n);else ligados.delete(ip);},
  // quanto cada pedido pesa: 40 por segundo por pessoa
  PESO:{ranking:5,clas:5,barracas:4,solo:4,prova:4,folha:2,cofre:8,ficha:2,jornal:2,claCria:4,poeB:3,compraB:3,amigos:4,amigoAcha:5,cartas:3,socorro:4,evs:3,evSala:3,criancas:3}};
};
