'use strict';
// cópia do banco, num processo à parte para não parar o jogo. node copia.js banco.db pasta
const {DatabaseSync}=require('node:sqlite'),fs=require('fs'),path=require('path'),[,,DBF,PASTA]=process.argv;
fs.mkdirSync(PASTA,{recursive:true,mode:0o700});const n=path.join(PASTA,path.basename(DBF,'.db')+'-'+new Date(Date.now()-7*3600e3).toISOString().slice(0,10)+'.db');
if(!fs.existsSync(n)){const t=n+'.indo';fs.rmSync(t,{force:true});const db=new DatabaseSync(DBF);db.exec('PRAGMA busy_timeout=8000');db.prepare('VACUUM INTO ?').run(t);db.close();fs.chmodSync(t,0o600);fs.renameSync(t,n);console.log('cópia do banco',n);}
for(const v of fs.readdirSync(PASTA).filter(f=>f.endsWith('.db')).sort().slice(0,-7))fs.unlinkSync(path.join(PASTA,v));
