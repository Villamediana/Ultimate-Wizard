const test=require('node:test'),A=require('node:assert'),fs=require('fs'),vm=require('vm');const w={};vm.runInNewContext(fs.readFileSync(__dirname+'/../jogo/ui.js','utf8'),{window:w,performance,Math,Object,Arte:{},document:{}});
test('o joystick só vale dentro do painel; o resto da tela é para desenhar, com as duas mãos',()=>{for(const H of [200,240,276])for(const can of [0,1]){const C=new w.Controle(),M=C.medidas(120,H,66,can),mx=x=>can?120-x:x;
  for(let x=2;x<=118;x+=4)for(let y=2;y<M.y;y+=4){C.zera();A.equal(C.baixa(1,x,y,M),'tr','em '+x+','+y+' de '+H);}
  C.zera();A.equal(C.baixa(1,M.pad.x,M.pad.y,M),'pad');A.equal(C.baixa(2,mx(20),M.y-8,M),'tr');C.move(2,mx(40),M.y-30);C.move(1,M.pad.x+9,M.pad.y);A.equal(C.d[1].t,'pad');A.equal(C.pad.x-C.pad.x0,9);A.ok(C.tr.len>15);
  /* quem já estava no joystick pode subir o dedo sem perder o passo */C.solta(2);C.move(1,M.pad.x,M.y-20);A.ok(C.pad.y<C.pad.y0);}});
