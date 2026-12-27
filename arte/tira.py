# tira desenhos do arte.json sem mexer nos outros. uso: python3 tira.py nome [nome…]  (nome* tira todos que começam assim)
import sys,json,zlib,base64
p='../jogo/arte.json';J=json.load(open(p));old=zlib.decompress(base64.b64decode(J['z']),-15);M=J['meta'];n0=len(old)
fora=[k for k in M if any(k==a or a.endswith('*') and k.startswith(a[:-1]) for a in sys.argv[1:])]
for k in fora:del M[k]
new=bytearray()
for k,m in M.items():
    c=4 if m.get('alt') else 3
    for f in m['f']:
        t=f[2]*f[3]*c
        if t:o=f[4];f[4]=len(new);new+=old[o:o+t]
for q in (J.get('titulos') or {}).values():t=q['w']*q['h'];o=q['o'];q['o']=len(new);new+=old[o:o+t]
resto=[k for k in J if k not in('meta','titulos','z','pal','fontes')]
J['z']=base64.b64encode(zlib.compress(bytes(new),9)[2:-4]).decode();o=json.dumps(J,separators=(',',':'),ensure_ascii=False);open(p,'w').write(o)
print('fora',len(fora),'|',n0//1024,'→',len(new)//1024,'KB |',len(o.encode())//1024,'KB no arquivo | outras chaves:',resto)
