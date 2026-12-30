// VIVA — a horda de cada um. A pessoa tem a sua, onde está viva, e o grupo tem a dele, que começa na de quem está mais atrás.
// Enquanto a do grupo é menor que a dela, ela está ajudando: nada do que acontece ali mexe na sua horda nem nas suas bênçãos.
// Quando o grupo chega na horda dela, passa a valer: vencer sobe, cair volta à primeira. Só regras, sem tela nem rede.
(raiz=>{
const onde=g=>g?.ini?.horda||1,ajuda=(g,h)=>onde(g)>h;
// o grupo venceu a horda h. g: o que está guardado, sem: a semente da partida, ini: a folha da próxima só com a parte dela, tinha: as bênçãos com que ela entrou na horda.
// devolve o que guardar, ou nulo se ela só estava ajudando. chamada de novo na mesma horda (a bênção mudou, ou o celular caiu e voltou), parte do que havia antes dela: ant
function soma(g,h,sem,ini,tinha={}){const ant=g?.ant&&g.ant.h===h&&g.ant.sem===sem?g.ant:{h,sem,ini:g?.ini||null},H=onde(ant);if(H>h)return null;const e=ini.jog[0];if(H<h)return{ini,ant};
  // as bênçãos que ganhou ajudando ficam naquela partida: na sua entram as que já eram dela e a desta horda
  const bon={...(ant.ini?.jog?.[0]?.bon||{})};for(const k in e.bon||{}){const d=e.bon[k]-(tinha[k]||0);if(d>0)bon[k]=(bon[k]||0)+d;}return{ini:{...ini,jog:[{...e,bon}]},ant};}
const api={onde,ajuda,soma};if(typeof module!=='undefined')module.exports=api;raiz.Viva=api;
})(typeof globalThis!=='undefined'?globalThis:this);
