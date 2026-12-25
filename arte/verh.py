from ver import *
folha([A('garoto',[0,2,8,12,22,24,32,42])[:, :],A('garoto_runa',[0,3,5,7,9]),A('homem1',[0,10,18,26,34]),A('homem2',[0,10,18,26,34]),A('mulher1',[0,10,18,26,34]),A('mulher2',[0,10,18,26,34]),A('velho',[0,10,18,26,34]),A('crianca',[0,10,18,26,34]),A('vende1',[0,2,4])],'h1.png',5)
folha([A(f'mago{i}',[0,6,14,20,26,34,40,46,54,60,80]) for i in range(4)]+[A('soldado',[0,7,13,19,25,30]),A('arquimago',[0,6,13]),A('irmao',[0,9,16])],'h2.png',4)
folha([A('ficha',range(0,5)),A('ficha',range(5,10)),A('ficha',range(15,20))],'h3.png',4)
D=lambda n,k=(1.45,1.14,.76),a=(.36,.32,.50),b=(.05,.04,.08):s.luz(s.le('bin/'+n+'.bin')[0],sprite=False,key=k,amb=a,bg=b)
m=D('mercado');v=D('vila')[:245];v2=D('beco',(1.1,1,.85),(.36,.34,.46))[:245];g(np.concatenate([m[:245],m[245:],v,v2],1),'h4.png',3)
g(D('arena',(1.05,.95,.85),(.36,.34,.46)),'h5.png',3)
