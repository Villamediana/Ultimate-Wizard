// a sala do vídeo das magias (e qualquer outra) é refeita quando volta depois de outras cinco
const test=require('node:test'),A=require('node:assert'),fs=require('node:fs'),path=require('node:path');
test('mostrar uma sala sempre a monta antes',()=>{const s=fs.readFileSync(path.join(__dirname,'..','jogo','vista.js'),'utf8');A.match(s,/\n  sala\(M,ceu\)\{M\.monta\?\.\(\);/);});
