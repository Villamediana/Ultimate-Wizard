const test=require('node:test'),A=require('node:assert'),{marca}=require('./robos/marca.js');
test('o número do motor acompanha as regras da luta',()=>{A.equal(require('../jogo/motor.js').marca,marca(),'a luta mudou: rode node testes/robos/marca.js');});
