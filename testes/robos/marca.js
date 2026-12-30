// node testes/robos/marca.js : o motor mudou, então sobe o número dele. celular e servidor só jogam juntos com o mesmo número
const fs=require('fs'),path=require('path'),J=path.join(__dirname,'../../jogo'),ARQ=['magias','conta','objetos','bolsa','nucleo','mentes','fusoes','pesos','evolui','juntos','trios','novas','progresso','campo','poderes','mago','leva','chefes','eventos','titas','infinito','duelo'];
const marca=()=>{const h=require('crypto').createHash('sha256');for(const a of ARQ)h.update(fs.readFileSync(path.join(J,a+'.js')));return h.digest('hex').slice(0,16);};
module.exports={marca,ARQ};
if(require.main===module){const f=path.join(J,'motor.js'),s=fs.readFileSync(f,'utf8'),n=+s.match(/n:(\d+)/)[1],m=marca();if(s.includes(m))console.log('motor',n,'já está certo');else{fs.writeFileSync(f,s.replace(/n:\d+,marca:'[^']*'/,`n:${n+1},marca:'${m}'`));console.log('motor',n+1,m);}}
