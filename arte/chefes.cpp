// CHEFES — os que vieram depois, só do Cooperativo (12 quadros por direção: 0-3 anda, 4-5 prepara, 6-7 bate, 8 leva, 9-11 cai)
#include "gente.hpp"
int EYE;
const f PIT=.74f;static f Z=.569f;static int gPe=0;extern bool PIXT; // câmera do boneco
void salva(const std::string&n,const std::vector<Img>&v){FILE*o=fopen(("bin/"+n+".bin").c_str(),"wb");int h[4]={v[0].w,v[0].h,(int)v.size(),gPe};fwrite(h,4,4,o);for(auto&i:v)fwrite(i.d.data(),1,i.d.size(),o);fclose(o);printf("%s %dx%d x%d\n",n.c_str(),h[0],h[1],h[2]);}
void olhos(Img&I,const Cam&C){f sp=sinf(C.pitch),cp=cosf(C.pitch);for(auto&o:OLHOS){f fr=o.n.y*sp+o.n.z*cp;if(fr<.22f)continue;V d=o.p-C.c;f X=C.w*.5f+d.x*C.ppm,Y=C.h*.5f-(d.y*cp-d.z*sp)*C.ppm;int x=floorf(X),y=floorf(Y),al=C.ppm>26?3:2;
    int ok=0;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){int a=x+i,b=y+j;if(a<0||b<0||a>=I.w||b>=I.h)continue;int m=I.mid[b*I.w+a];if(m>=0&&MT[m].pele)ok++;}if(ok<3)continue;
    for(int j=0;j<al;j++)for(int i=0;i<(C.ppm>26?2:1);i++){int a=x+i,b=y-1+j;if(a<0||b<0||a>=I.w||b>=I.h)continue;unsigned char*q=&I.d[(b*I.w+a)*9];if(!q[7])continue;V c=MT[o.m].c;q[0]=c.x*255;q[1]=c.y*255;q[2]=c.z*255;q[5]=190;q[6]=MT[o.m].emis>0?255:0;q[7]=255;if(C.ppm>26&&j==0&&i==0&&MT[o.m].emis<=0){q[0]=q[1]=q[2]=250;}}}}
Img boneco(const Pose&P,const Look&L,f yaw,f ppm,int w,int h,f cy=.72f,f pitch=PIT){OLHOS.clear();QUAD=true;QR=rotY(-yaw);Scene S;human(S,{0,0,0},yaw,P,L);S.seal();ppm*=Z;w=(int)(w*Z)/2*2+4;h=(int)(h*Z)/2*2+4;gPe=lrintf(h*.5f+cy*cosf(pitch)*ppm);Cam C{{0,cy,0},pitch,ppm,w,h};Opt O;O.pix=true;O.edge=.09f;O.sil=.50f;O.edgeK=.55f;O.aoR=.05f;O.maxd=14;O.ss=5;Img I=render(S,C,O);olhos(I,C);return I;}
f dir(int k){return -1.5708f+k*.7854f;}
Pose olha(Pose p,f a=.24f){p.headP-=a;return p;}
int main(int ac,char**av){PIXT=true;
  std::string q=ac>1?av[1]:"all";auto on=[&](const char*s){return q=="all"||q==s;};
  mt(0,0,PLAIN);EYE=mt(0x180e12,0x180e12,PLAIN);
  int skin=mt(0xe8ac84,0xcc8c60,PLAIN),skin2=mt(0xcc8c60,0xa86c44,PLAIN),skin3=mt(0x8c5c40,0x6c4430,PLAIN),pale=mt(0xc0b0a0,0x988878,PLAIN);
  int hbrown=mt(0x74462a,0x40241a,HAIR),hblond=mt(0xd4a450,0x94682c,HAIR),hgrey=mt(0xccc4b8,0x8c847c,HAIR),hred=mt(0xb04c24,0x682a18,HAIR),hblack=mt(0x342830,0x1c141c,HAIR);
  int linen=mt(0xe8d8b0,0xbca074),vest=mt(0x8c5630,0x5c3820),trou=mt(0x645a54,0x443c3a),shoe=mt(0x54321f,0x341f18,PLAIN),leather=mt(0x7c4826,0x482818,PLAIN),brass=mt(0xf0c058,0xac7c30,METAL);
  int blue=mt(0x4c74a4,0x304c74),green=mt(0x688850,0x425c38),wine=mt(0x9c3c40,0x642430),ochre=mt(0xd4983f,0x9c682c),grey=mt(0x8c8884,0x605c5a),white=mt(0xf0e8d4,0xc4b69c),brown=mt(0x7c5634,0x523624),straw=mt(0xe8c068,0xa47c34,STRAW),teal=mt(0x448880,0x2c5c58),rust=mt(0xbc6030,0x7c3c1c),plum=mt(0x84507c,0x583458);
  int robe=mt(0xc8c8c8,0x747474),robeT=mt(0xd8d8d8,0x949494),robeD=mt(0x4c2834,0x301a26),steel=mt(0xacb8c8,0x647088,METAL),bone=mt(0xe0d0a8,0xa49068,PLAIN);MT[robe].sw=1;MT[robeT].sw=2;
  int dark=mt(0x44294c,0x24162c),darkT=mt(0xc48c38,0x7c5420),wood=mt(0x7c5230,0x48301e,PLAIN),crim=mt(0x7c2430,0x481420);
  int gemF=mt(0xffc060,0xffc060,GLOW,1,0,1),eyeG=mt(0xffd890,0xffd890,GLOW,1,0,1),blade=mt(0xe8f0ff,0xb0c0e0,GLOW,1,0,.6f),shade=mt(0x4c3a34,0x342824,PLAIN),brl=mt(0xfff8e8,0xfff8e8,PLAIN);
  for(int e:{EYE,eyeG,brl})MT[e].pr=3.2f;for(int e:{robeT,brass,darkT,gemF})MT[e].pr=1.7f;for(int e:{leather,blade,wood,steel})MT[e].pr=1.35f;
  const int N=8;
  Look boy;boy.brilho=brl;boy.H=1.42f;boy.headS=1.86f;boy.fat=1.34f;boy.skin=skin;boy.hair=hbrown;boy.top=vest;boy.sleeve=linen;boy.legs=trou;boy.shoe=shoe;boy.belt=leather;boy.trim=brass;boy.pouch=leather;

  for(int e:{skin,skin2,skin3,pale,shade})MT[e].pele=true;
  // folha padrão de gente que briga de perto ou de longe
  struct Mov{f arma,bate,alcance;};
  auto folha12=[&](const std::string&nome,const Look&L,f passo,std::function<void(Pose&,int)> mod,int w=60,int h=60,f cy=.70f){std::vector<Img> v;for(int k=0;k<5;k++)for(int i=0;i<12;i++){Pose p;if(i<4){p=walk(i/4.f,passo);p.outL=p.outR=.28f;p.elL=p.elR=.6f;p.lean=.14f;}else if(i<6){p.lean=-.16f;p.shR=2.5f+.2f*(i-4);p.elR=.7f;p.shL=.7f;p.elL=1.0f;p.hipL=.35f;p.hipR=-.35f;p.kneeL=.4f;}else if(i<8){p.lean=.42f;p.shR=1.35f-.75f*(i-6);p.elR=.05f;p.outR=.1f;p.shL=.3f;p.elL=.9f;p.hipL=.75f;p.kneeL=.6f;p.hipR=-.6f;p.kneeR=.25f;p.sway=-.8f;}else if(i==8){p.lean=-.34f;p.headP=-.3f;p.outL=p.outR=.9f;p.shL=p.shR=-.2f;}else{int q=i-9;p.lean=.5f+.5f*q;p.hipL=.9f-1.1f*(q>1);p.kneeL=1.6f-1.4f*(q>1);p.hipR=.2f-1.5f*(q>1);p.kneeR=1.6f-1.4f*(q>1);p.shL=p.shR=.8f+.4f*q;p.headP=.4f;}
      mod(p,i);v.push_back(boneco(olha(p),L,dir(k),25,w,h,cy));}salva(nome,v);};
  int preto=mt(0x3a3444,0x221e2c),terra=mt(0x5c4a3c,0x38291f),ferro=mt(0x98a2b4,0x545e74,METAL),bronze=mt(0xd09a48,0x80561f,METAL),ouro=mt(0xffd060,0xc08828,METAL),verde=mt(0xa0ffb0,0xa0ffb0,GLOW,1,0,1),roxo=mt(0x6c3c80,0x40204e),seda=mt(0xe8dcf0,0xb8a4c8),casco=mt(0x2c2234,0x18121e,PLAIN),rosa=mt(0xff70c0,0xff70c0,GLOW,1,0,1),azul=mt(0x34506c,0x1e3048),ciano=mt(0x90f0ff,0x90f0ff,GLOW,1,0,1),
   solM=mt(0xe88830,0xa04c18),solP=mt(0xffcc80,0xe09848,PLAIN),solG=mt(0xffe890,0xffe890,GLOW,1,0,.9f),luaM=mt(0x5870a8,0x34446c),luaP=mt(0xc0d0f0,0x8ca0cc,PLAIN),luaG=mt(0xe0f0ff,0xe0f0ff,GLOW,1,0,.9f),couro=mt(0x4c3058,0x2c1a36,PLAIN),goela=mt(0xc02848,0x601024,PLAIN),dente=mt(0xf4e8d0,0xc4b090,PLAIN),brasa=mt(0xffb040,0xffb040,GLOW,1,0,1);
  for(int e:{verde,rosa,ciano,brasa})MT[e].pr=3.2f;for(int e:{ferro,bronze,ouro,solG,luaG,dente})MT[e].pr=1.7f;for(int e:{solP,luaP})MT[e].pele=true;
  auto folhaC=[&](const std::string&nome,const Look&L,f passo,std::function<void(Pose&,int)> mod,f ppm,int w,int h){std::vector<Img> v;for(int k=0;k<5;k++)for(int i=0;i<12;i++){Pose p;
      if(i<4){p=walk(i/4.f,passo);p.outL=p.outR=.28f;p.elL=p.elR=.6f;p.lean=.10f;}else if(i<6){p.lean=-.14f;p.shR=2.4f+.2f*(i-4);p.elR=.6f;p.shL=1.6f;p.elL=.8f;p.outL=.5f;p.hipL=.3f;p.hipR=-.3f;p.kneeL=.35f;p.sway=.3f*(i-4);}else if(i<8){p.lean=.40f;p.shR=1.3f-.7f*(i-6);p.elR=.05f;p.outR=.1f;p.shL=.4f;p.elL=.9f;p.hipL=.7f;p.kneeL=.6f;p.hipR=-.6f;p.kneeR=.25f;p.sway=-.8f;}
      else if(i==8){p.lean=-.32f;p.headP=-.3f;p.outL=p.outR=.9f;p.shL=p.shR=-.2f;}else{int q=i-9;p.lean=.45f+.42f*q;p.hipL=.9f;p.kneeL=1.6f;p.hipR=.5f;p.kneeR=1.7f;p.headP=.3f;p.shL=.5f;p.shR=.6f;p.lift=-.05f*q;}
      mod(p,i);v.push_back(boneco(olha(p),L,dir(k),ppm,w,h,.78f));}salva(nome,v);};
  auto nada=[](Pose&,int){};
  if(on("coveiro")){Look c;c.H=2.05f;c.headS=1.38f;c.fat=1.05f;c.skin=shade;c.top=c.sleeve=terra;c.legs=preto;c.shoe=leather;c.belt=wood;c.trim=bronze;c.bottom=2;c.hatT=2;c.hatM=preto;c.hairT=0;c.eye=verde;c.pa=ferro;c.cloak=preto;c.beard=hgrey;c.pouch=leather;folhaC("coveiro",c,.42f,nada,33,112,112);}
  if(on("sineiro")){Look c;c.H=1.95f;c.headS=1.42f;c.fat=1.55f;c.skin=shade;c.top=c.sleeve=mt(0x6c5a4c,0x40342c);c.legs=preto;c.shoe=leather;c.belt=wood;c.trim=ouro;c.bottom=2;c.hairT=0;c.eye=brasa;c.sino=bronze;c.malho=ferro;c.mant=crim;c.mangaW=1.3f;folhaC("sineiro",c,.36f,nada,33,116,120);}
  if(on("tecela")){Look c;c.H=1.80f;c.headS=1.52f;c.fat=.96f;c.skin=pale;c.hair=hblack;c.hairT=5;c.top=c.sleeve=roxo;c.legs=preto;c.shoe=preto;c.belt=seda;c.trim=seda;c.bottom=2;c.eye=rosa;c.patas=casco;c.mant=seda;c.barra=.9f;folhaC("tecela",c,.40f,nada,33,132,112);}
  if(on("relojoeiro")){Look c;c.H=2.0f;c.headS=1.42f;c.fat=1.0f;c.skin=pale;c.hair=hgrey;c.hairT=9;c.top=azul;c.sleeve=white;c.legs=preto;c.shoe=leather;c.belt=leather;c.trim=ouro;c.bottom=2;c.hatT=6;c.hatM=preto;c.eye=ciano;c.roda=ouro;c.staff=bronze;c.gem=ciano;c.bigode=hgrey;c.apron=leather;folhaC("relojoeiro",c,.40f,nada,33,120,124);}
  if(on("sol")){Look c;c.H=1.90f;c.headS=1.48f;c.fat=1.08f;c.skin=solP;c.hair=hred;c.hairT=1;c.top=c.sleeve=solM;c.legs=solM;c.shoe=leather;c.belt=ouro;c.trim=ouro;c.bottom=2;c.eye=solG;c.halo=solG;c.haloT=1;c.mant=ouro;c.staff=wood;c.gem=solG;folhaC("sol",c,.42f,nada,31,112,116);}
  if(on("lua")){Look c;c.H=1.90f;c.headS=1.48f;c.fat=1.0f;c.skin=luaP;c.hair=mt(0xdce4f8,0xa0acd0,HAIR);c.hairT=2;c.top=c.sleeve=luaM;c.legs=luaM;c.shoe=preto;c.belt=steel;c.trim=steel;c.bottom=2;c.eye=luaG;c.halo=luaG;c.haloT=2;c.mant=steel;c.staff=steel;c.gem=luaG;folhaC("lua",c,.42f,nada,31,112,116);}
  // devorador: um corpo redondo que é quase só boca
  if(on("devorador")){std::vector<Img> v;for(int k=0;k<5;k++){f yw=dir(k);for(int i=0;i<12;i++){OLHOS.clear();QUAD=true;QR=rotY(-yw);M3 R=rotY(yw);Scene S;f s=i<4?sinf(i*1.5708f):0,boca=i<4?.34f+.05f*s:i==4?.62f:i==5?.80f:i==6?.95f:i==7?.12f:i==8?.50f:.16f,cai=i>8?(i-8)/3.f:0,av=i==6?.16f:i==7?.24f:0,y=.92f-.42f*cai+(i<4?.05f*fabsf(s):0),ach=1-.45f*cai;auto T=[&](V p){return mul(R,p);};auto iv=M3{{R.a.x,R.b.x,R.c.x},{R.a.y,R.b.y,R.c.y},{R.a.z,R.b.z,R.c.z}};
      S.open();S.ell(T({av,y,0}),{.86f,.80f*ach,.88f},couro,.05f,iv);for(int q=-1;q<=1;q+=2)S.cap(T({av-.1f,y+.55f*ach,q*.45f}),T({av-.25f,y+1.02f*ach,q*.66f}),.16f,.03f,couro,.08f);S.sph(T({av-.72f,y+.1f,0}),.46f,couro,.12f);S.cap(T({av-.9f,y,0}),T({av-1.35f,y-.35f+.1f*s,.12f*s}),.22f,.05f,couro,.1f);
      {Pr&p=S.ell(T({av+.62f,y-.06f,0}),{.55f,.62f*boca,.60f},goela,.02f,iv);p.sub=true;}S.open();S.ell(T({av+.18f,y-.08f,0}),{.34f,.50f*std::max(.25f,boca),.52f},goela,0,iv);
      for(int q=-3;q<=3;q++){f z=q*.155f,b=.56f*boca*sqrtf(std::max(.05f,1-z*z/.36f)),x=av+.84f-.55f*z*z;for(int u=-1;u<=1;u+=2){S.open();S.cap(T({x,y-.06f+u*b,z}),T({x+.03f,y-.06f+u*b*.52f,z*.96f}),.075f,.014f,dente,0);}}
      for(int q=0;q<3;q++){S.open();S.sph(T({av+.52f-.10f*(q==1?0:1),y+.62f*ach+(q==1?.10f:0),(q-1)*.30f}),q==1?.13f:.095f,brasa);}
      for(int q=-1;q<=1;q+=2){f w=i<4?sinf(i*1.5708f+q)*.18f:0;S.open();S.cap(T({.05f+w,y-.55f*ach,q*.42f}),T({.18f+w,.06f,q*.50f}),.20f,.17f,couro,0);S.open();S.cap(T({av+.12f,y+.05f,q*.80f}),T({av+.55f+.2f*(i==4||i==5),y-.38f+.5f*(i==4||i==5),q*1.02f}),.13f,.10f,couro,.03f);S.open();for(int g=0;g<3;g++)S.cap(T({av+.55f+.2f*(i==4||i==5),y-.38f+.5f*(i==4||i==5),q*1.02f+(g-1)*.07f}),T({av+.74f+.2f*(i==4||i==5),y-.46f+.5f*(i==4||i==5),q*1.02f+(g-1)*.10f}),.035f,.008f,dente,0);}
      S.seal();f ppm=30*Z;int w=62,h=58;gPe=lrintf(h*.5f+.80f*cosf(PIT)*ppm);Cam C{{0,.80f,0},PIT,ppm,w,h};Opt O;O.pix=true;O.edge=.10f;O.sil=.50f;O.edgeK=.55f;O.aoR=.10f;O.maxd=16;O.ss=5;v.push_back(render(S,C,O));}}salva("devorador",v);}
  return 0;}
