import sys
from ver import *
D=lambda n,k=(1.25,1.08,.85),a=(.34,.35,.46),b=(.05,.04,.08):s.luz(s.le('bin/'+n+'.bin')[0],sprite=False,key=k,amb=a,bg=b)
m=D('mercado');g(np.concatenate([m[:350],m[350:]],1),'c1.png',3)
g(D('vila')[:480],'c2.png',3);g(np.concatenate([D('beco',(1.1,1,.85),(.36,.34,.46))[:215],D('beco',(1.1,1,.85),(.36,.34,.46))[215:]],1),'c3.png',4)
g(np.concatenate([D('arena')[:, :],D('campo')[20:308]],1),'c5.png',3);g(D('capa'),'c4.png',3)
