// carrega o motor do jogo sem tela: o servidor usa os mesmos arquivos que vão no app
'use strict';
const path=require('path'),J=f=>require(path.join(__dirname,'..','jogo',f));
globalThis.Magias=J('magias.js');const N=J('nucleo.js');globalThis.Nucleo=N;
module.exports={Motor:J('motor.js'),N,Mago:J('mago.js'),Infinitos:J('infinito.js'),Duelos:J('duelo.js'),Bolsa:J('bolsa.js'),Objetos:J('objetos.js'),Cidades:J('cidades.js'),Leva:J('leva.js'),Eventos:J('eventos.js')};
