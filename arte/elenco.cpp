// Elenco visto de cima: cada personagem em 5 direções (as outras 3 são espelhadas).
#include "gente.hpp"
int EYE;
const f PIT=.74f;static f Z=.569f;static int gPe=0;extern bool PIXT; // câmera do boneco
void salva(const std::string&n,const std::vector<Img>&v){FILE*o=fopen(("bin/"+n+".bin").c_str(),"wb");int h[4]={v[0].w,v[0].h,(int)v.size(),gPe};fwrite(h,4,4,o);for(auto&i:v)fwrite(i.d.data(),1,i.d.size(),o);fclose(o);printf("%s %dx%d x%d\n",n.c_str(),h[0],h[1],h[2]);}
void olhos(Img&I,const Cam&C){f sp=sinf(C.pitch),cp=cosf(C.pitch);for(auto&o:OLHOS){f fr=o.n.y*sp+o.n.z*cp;if(fr<.22f)continue;V d=o.p-C.c;f X=C.w*.5f+d.x*C.ppm,Y=C.h*.5f-(d.y*cp-d.z*sp)*C.ppm;int x=floorf(X),y=floorf(Y),al=C.ppm>26?3:2;
    int ok=0;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){int a=x+i,b=y+j;if(a<0||b<0||a>=I.w||b>=I.h)continue;int m=I.mid[b*I.w+a];if(m>=0&&MT[m].pele)ok++;}if(ok<3)continue;
    for(int j=0;j<al;j++)for(int i=0;i<(C.ppm>26?2:1);i++){int a=x+i,b=y-1+j;if(a<0||b<0||a>=I.w||b>=I.h)continue;unsigned char*q=&I.d[(b*I.w+a)*9];if(!q[7])continue;V c=MT[o.m].c;q[0]=c.x*255;q[1]=c.y*255;q[2]=c.z*255;q[5]=190;q[6]=MT[o.m].emis>0?255:0;q[7]=255;if(C.ppm>26&&j==0&&i==0&&MT[o.m].emis<=0){q[0]=q[1]=q[2]=250;}}}}
Img boneco(const Pose&P,const Look&L,f yaw,f ppm,int w,int h,f cy=.72f,f pitch=PIT){OLHOS.clear();QUAD=true;QR=rotY(-yaw);Scene S;human(S,{0,0,0},yaw,P,L);S.seal();ppm*=Z;w=(int)(w*Z)/2*2+4;h=(int)(h*Z)/2*2+4;gPe=lrintf(h*.5f+cy*cosf(pitch)*ppm);Cam C{{0,cy,0},pitch,ppm,w,h};Opt O;O.pix=true;O.edge=.09f;O.sil=.50f;O.edgeK=.55f;O.aoR=.05f;O.maxd=14;O.ss=5;Img I=render(S,C,O);olhos(I,C);return I;}
int shade_(int c){int r=(c>>16&255)*7/10,g=(c>>8&255)*7/10,b=(c&255)*3/4;return r<<16|g<<8|b;}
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
  auto anda=[&](Look l,int k,f A,f ppm,int w,int h,std::vector<Img>&v,std::function<void(Pose&,int)> mod=nullptr){for(int i=0;i<N;i++){Pose p=walk(i/(f)N,A);p.lean=.09f;p.outL=p.outR=.18f;if(mod)mod(p,i);v.push_back(boneco(olha(p),l,dir(k),ppm,w,h));}};
  for(int e:{skin,skin2,skin3,pale,shade})MT[e].pele=true;
  if(on("garoto")){std::vector<Img> v;for(int k=0;k<5;k++){anda(boy,k,.52f,27,44,50,v);for(int i=0;i<2;i++){Pose p;p.outL=p.outR=.2f;p.elL=p.elR=.35f;p.lift=-.008f*i;p.hipL=.05f;p.hipR=-.05f;p.headY=i?.18f:0;v.push_back(boneco(olha(p),boy,dir(k),27,44,50));}}salva("garoto",v);
    v.clear();auto pose=[&](f k,f reach){Pose p;p.lean=.05f+.62f*k;p.hipL=.12f+1.15f*k;p.kneeL=.12f+1.75f*k;p.hipR=-.08f+.45f*k;p.kneeR=.12f+1.95f*k;p.shR=.1f+(.2f+1.05f*reach);p.elR=.3f-.12f*reach;p.shL=.1f+.35f*k;p.elL=.35f+.5f*k;p.outL=p.outR=.18f;p.headP=-.24f+.30f*k-.1f*reach;return p;};
    f ks[6]={0,.3f,.65f,.9f,1,1},rs[6]={0,0,.1f,.4f,.8f,1};for(int i=0;i<6;i++)v.push_back(boneco(pose(ks[i],rs[i]),boy,dir(3)-.35f,27,48,50));
    for(int i=0;i<4;i++){Pose r;f a=i*1.5708f;r.lift=.10f+.05f*i;r.lean=-.30f-.05f*i;r.headP=-.6f;r.outL=1.0f+.12f*sinf(a);r.outR=1.0f-.12f*sinf(a);r.shL=r.shR=-.2f;r.elL=r.elR=.35f;r.hipL=.2f+.1f*sinf(a);r.hipR=-.2f;r.kneeL=.5f;r.kneeR=.35f;v.push_back(boneco(r,boy,dir(1),27,48,50,.85f));}salva("garoto_runa",v);}
  // o garoto quando cai no Avesso, com a mesma roupa: 0 ajoelhado, 1 apoiado nas mãos, 2 deitado (mesma ordem do manto cinza)
  if(on("garoto_d")){std::vector<Img> v;for(int k=0;k<5;k++){auto P=[&](Pose p){v.push_back(boneco(olha(p),boy,dir(k),27,60,58,.70f));};Pose p;p.lean=.50f;p.hipL=.9f;p.kneeL=1.7f;p.hipR=.2f;p.kneeR=1.7f;p.shL=p.shR=.9f;p.headP=.5f;P(p);p.lean=1.0f;p.shL=p.shR=1.5f;P(p);p.lean=1.5f;p.hipL=-1.45f;p.hipR=-1.35f;p.kneeL=p.kneeR=.1f;p.lift=.04f;p.shL=p.shR=1.9f;p.outL=.6f;p.outR=.4f;p.headP=0;P(p);}salva("garoto_d",v);}
  if(on("povo")){struct T{const char*n;Look l;f A;};std::vector<T> t;Look a;a.headS=1.66f;a.fat=1.32f;a.skin=skin;a.hair=hbrown;a.top=blue;a.sleeve=linen;a.legs=trou;a.shoe=shoe;a.belt=leather;a.pouch=leather;a.hatT=3;a.hatM=wine;a.beard=hbrown;t.push_back({"homem1",a,.46f});
    a.top=green;a.sleeve=green;a.hatT=2;a.hatM=straw;a.beard=-1;a.legs=brown;a.carry=2;a.carryM=linen;a.pouch=-1;a.fat=1.40f;t.push_back({"homem2",a,.44f});
    Look w;w.H=1.64f;w.headS=1.70f;w.fat=1.2f;w.skin=skin;w.hair=hred;w.hairT=2;w.top=wine;w.sleeve=linen;w.trim=white;w.legs=wine;w.shoe=shoe;w.bottom=1;w.hatT=4;w.hatM=white;w.apron=white;w.carry=1;w.carryM=straw;t.push_back({"mulher1",w,.34f});
    w.top=teal;w.trim=ochre;w.sleeve=teal;w.apron=-1;w.hatT=0;w.hair=hblond;w.hairT=2;w.belt=leather;w.carry=0;w.mant=ochre;w.fat=1.24f;t.push_back({"mulher2",w,.34f});
    Look o;o.H=1.68f;o.headS=1.66f;o.fat=1.24f;o.skin=skin3;o.hair=hgrey;o.hairT=4;o.beard=hgrey;o.top=plum;o.sleeve=plum;o.trim=grey;o.legs=grey;o.shoe=shoe;o.bottom=2;o.belt=leather;o.staff=wood;o.mant=grey;t.push_back({"velho",o,.30f});
    Look c=boy;c.H=1.10f;c.headS=2.05f;c.hair=hblond;c.top=rust;c.sleeve=rust;c.legs=brown;c.pouch=-1;t.push_back({"crianca",c,.56f});
    for(auto&k:t){std::vector<Img> v;for(int d=0;d<5;d++)anda(k.l,d,k.A,27,56,60,v,[&](Pose&p,int i){f u=i/(f)N;if(k.l.carry==1){p.shL=.35f;p.elL=.9f;}if(k.l.carry==2){p.shR=2.5f;p.elR=.9f;p.lean=.16f;}if(k.l.staff>=0){p.shR=.55f+.2f*sinf(u*6.283f);p.elR=.8f;p.lean=.16f;}});salva(k.n,v);}
    int j=0;for(auto k:{0,2,1}){Look l=t[k].l;l.carry=0;if(k==0){l.apron=linen;l.hatT=0;l.fat=1.55f;l.pouch=-1;}if(k==1){l.beard=hgrey;l.hair=hgrey;l.hairT=4;l.hatT=0;l.top=ochre;l.sleeve=linen;l.belt=leather;}std::vector<Img> v;for(int i=0;i<6;i++){Pose p;f s=sinf(i*1.0472f),c=cosf(i*1.0472f);p.shR=1.35f+.55f*s;p.elR=.7f+.3f*c;p.outR=.45f+.15f*c;p.shL=.7f-.15f*s;p.elL=.95f;p.outL=.3f;p.headY=.3f*s;p.lean=.06f;v.push_back(boneco(olha(p,.3f),l,dir(0)+.15f*(j-1),27,56,60));}salva("vende"+std::to_string(++j),v);}
    // multidão com tochas
    Look m=t[0].l;m.hatT=0;m.torch=wood;m.gem=gemF;m.top=brown;m.pouch=-1;std::vector<Img> v;for(int d=0;d<5;d++)anda(m,d,.5f,27,56,60,v,[&](Pose&p,int){p.shR=2.1f;p.elR=.7f;});salva("tocha",v);
  }
  if(on("soldado")){Look s;s.headS=1.66f;s.fat=1.36f;s.skin=skin;s.top=steel;s.sleeve=wine;s.legs=trou;s.shoe=shoe;s.belt=leather;s.hatT=7;s.hatM=steel;s.trim=brass;s.spear=steel;s.staff=-1;s.shield=wine;s.hairT=0;std::vector<Img> v;for(int d=0;d<5;d++)for(int i=0;i<6;i++){Pose p=walk(i/6.f,.55f);p.lean=.24f;p.shR=1.1f;p.elR=.5f;p.shL=.9f;p.elL=.8f;p.outL=.4f;v.push_back(boneco(olha(p),s,dir(d),27,64,64));}
    for(int d=0;d<5;d++){Pose p;p.lift=.25f;p.lean=-.6f;p.shL=-.4f;p.shR=-.5f;p.outL=p.outR=1.1f;p.hipL=.7f;p.hipR=.3f;p.kneeL=.6f;v.push_back(boneco(p,s,dir(d),27,64,64));}salva("soldado",v);}
  if(on("cavalo")){HorseL h{mt(0x9c6238,0x6c4028,PLAIN),mt(0x3a2420,0x201416,HAIR),mt(0x34282a,0x1c1618,PLAIN),mt(0x543830,0x3a2626,PLAIN),leather};CartL c{mt(0xa07444,0x684628,WOOD,.14f),mt(0x684426,0x442a1a,WOOD,.12f),mt(0x5c5c66,0x3a3a44,METAL),straw};
    Look d;d.headS=1.6f;d.fat=1.3f;d.skin=skin2;d.hair=hbrown;d.top=brown;d.sleeve=linen;d.legs=trou;d.shoe=shoe;d.hatT=2;d.hatM=straw;d.beard=hbrown;d.belt=leather;std::vector<Img> v;
    QUAD=true;QR=M3{};QK=.58f;QK2=.71f;for(int i=0;i<N;i++){Scene S;f t=i/(f)N;horse(S,{1.75f,0,0},t,h);cart(S,{-1.35f,0,0},3.14159f*t,c);Pose p;p.sit=1;p.hipL=1.45f;p.hipR=1.3f;p.kneeL=1.3f;p.kneeR=1.25f;p.shL=p.shR=.85f+.05f*sinf(t*12.566f);p.elL=p.elR=.55f;p.lean=.08f+.03f*sinf(t*12.566f);p.headP=-.2f;human(S,{-.35f,1.02f,.05f},0,p,d);S.seal();gPe=30+lrintf(1.0f*cosf(.82f)*15.36f);Cam C{{.32f,1.0f,0},.82f,15.36f,108,60};Opt O;O.pix=true;O.edge=.14f;O.sil=.5f;O.edgeK=.55f;O.aoR=.07f;O.maxd=16;O.ss=5;v.push_back(render(S,C,O));}salva("carroca",v);QK=.545f;QK2=.63f;}
  if(on("grandes")){
    Look a;a.H=2.05f;a.headS=1.52f;a.fat=1.36f;a.skin=pale;a.hair=hgrey;a.hairT=2;a.beard=hgrey;a.top=dark;a.sleeve=dark;a.trim=darkT;a.legs=dark;a.shoe=shoe;a.bottom=2;a.belt=darkT;a.hatT=8;a.hatM=dark;a.cloak=crim;a.staff=wood;a.gem=gemF;a.eye=eyeG;a.mant=dark;a.tab=crim;
    Look b=a;b.H=1.96f;b.hatT=9;b.hatM=brass;b.beard=hblack;b.hair=hblack;b.skin=skin;b.top=mt(0x5470a0,0x34486c);b.sleeve=steel;b.legs=b.top;b.trim=mt(0xe0e4f0,0xa0a8bc,METAL);b.belt=leather;b.cloak=mt(0x4468a0,0x284068);b.staff=-1;b.gem=-1;b.sword=blade;b.bottom=0;b.eye=EYE;b.mant=steel;b.tab=-1;
    std::vector<Img> v;auto P=[&](Pose p,Look&L,f y){v.push_back(boneco(p,L,y,33,112,104,1.0f));};
    for(int i=0;i<6;i++){Pose p;f s=sinf(i*1.0472f);p.shL=.25f;p.outL=1.45f+.08f*s;p.elL=.35f;p.shR=.35f;p.outR=1.05f+.05f*s;p.elR=.5f;p.headP=-.45f;p.sway=.4f*s;P(p,a,dir(0)+.1f);}
    for(int i=0;i<6;i++){Pose p;f s=sinf(i*1.0472f);p.shL=1.55f;p.elL=.1f;p.shR=.6f;p.elR=.9f;p.outR=.85f;p.lean=.14f;p.hipL=.35f;p.hipR=-.3f;p.sway=-.7f+.25f*s;p.headP=-.15f;P(p,a,dir(0)+.25f);}
    for(int i=0;i<4;i++){Pose p;f k=i/3.f;p.lean=-.12f-.40f*k;p.headP=-.5f-.35f*k;p.shL=-.35f-.4f*k;p.shR=-.35f-.4f*k;p.outL=p.outR=.9f;p.lift=.2f*k;p.kneeL=.3f+.5f*k;p.kneeR=.2f+.4f*k;p.sway=.9f;P(p,a,dir(0)+.25f);}salva("arquimago",v);
    v.clear();for(int i=0;i<8;i++){Pose p=walk(i/8.f,.5f);p.lean=.14f;p.shR=.7f;p.elR=.5f;p.outR=.35f;p.headP=-.1f;P(p,b,dir(4)-.25f);}
    for(int i=0;i<6;i++){Pose p;f s=sinf(i*1.0472f);p.shR=1.5f;p.elR=.12f;p.shL=.4f;p.elL=.7f;p.outL=.5f;p.lean=.18f;p.hipL=-.38f;p.hipR=.42f;p.kneeR=.3f;p.sway=-.8f+.25f*s;P(p,b,dir(4)-.25f);}
    for(int i=0;i<3;i++){Pose p;f k=i/2.f;p.shR=1.2f+.45f*k;p.elR=.3f-.25f*k;p.lean=.3f+.25f*k;p.hipL=-.6f;p.hipR=.75f;p.kneeR=.6f;p.shL=-.4f;p.elL=.6f;p.sway=-1.1f;P(p,b,dir(4)-.25f);}salva("irmao",v);
    // rosto do Arquimago olhando para cima, direto para nós
    v.clear();{QUAD=true;QR=rotY(-dir(0));Look g=a;g.staff=-1;g.gem=-1;g.headS=1.25f;g.olho=.62f;Pose p;p.headP=-.42f;p.outL=p.outR=.35f;Scene S;human(S,{0,0,0},dir(0),p,g);S.seal();Cam C{{0,1.70f,.12f},.80f,68,104,92};Opt O;O.pix=true;O.edge=.05f;OLHOS.clear();O.sil=.5f;O.edgeK=.6f;O.aoR=.05f;O.maxd=14;v.push_back(render(S,C,O));}salva("rosto",v);}
  if(on("duelo")||on("capa")||on("roupas")||on("jato")||q=="criancas"||q=="rostosp"||q=="solto"||q=="solto_n"||q=="bento"||q=="soltos"||q=="cidade"){const bool SJ=q=="jato";
    Look m;m.brilho=brl;m.H=1.60f;m.headS=2.02f;m.skin=skin;m.top=m.sleeve=robe;m.trim=robeT;m.legs=robeD;m.shoe=shoe;m.bottom=2;m.belt=leather;m.fat=1.56f;m.cloak=robeD;m.mant=robe;m.tab=robeT;m.pouch=leather;
    Look a=m;a.hair=hbrown;a.hairT=1;Look b=m;b.hatT=1;b.hatM=robe;b.beard=hgrey;b.hair=hgrey;b.hairT=4;Look c=m;c.hatT=5;c.hatM=robe;c.hairT=0;c.eye=eyeG;c.skin=shade;c.mant=-1;c.brilho=-1;Look d=m;d.hatT=8;d.hatM=robe;d.hairT=0;d.beard=hgrey;d.eye=eyeG;d.skin=pale;d.mant=-1;d.brilho=-1;
    // caindo de costas, de manto cinza: corpo dobrado, braços e pernas ficando para cima. aqui ele está em pé e de lado; quem deita é a cena. no dobro do tamanho porque na queda ele aparece de perto
    auto cai=[&](const std::string&n,Look L){std::vector<Img> v;for(int i=0;i<8;i++){Pose p;f u=i*.7854f,s=sinf(u),c=cosf(u);p.lean=-.05f+.04f*s;p.headP=.04f+.06f*c;p.twist=.08f*s;p.shR=1.62f+.18f*s;p.outR=.22f;p.elR=.10f+.10f*c;p.shL=2.0f+.20f*c;p.outL=.45f;p.elL=.35f-.12f*s;
        p.hipL=1.30f+.14f*s;p.hipR=1.02f-.16f*s;p.kneeL=.70f+.18f*c;p.kneeR=.85f-.18f*c;p.abre=.12f;p.solto=.80f;p.sway=u;p.lift=.42f;v.push_back(boneco(p,L,dir(2)-.30f+.05f*s,50,140,140,.92f,.22f));}salva(n,v);};
    if(q=="solto"||q=="all"){Look b=a;b.mant=-1;cai("solto",b);if(q=="solto")return 0;}
    // o Nico na primeira queda, com a roupa que ele tinha no beco. deitada ela pega luz demais: usa o tom que tem de pé
    if(q=="solto_n"||q=="all"){Look n=boy;n.top=mt(0x6e4426,0x4a2e1a);n.sleeve=mt(0xc0b090,0x948464);n.legs=mt(0x544a46,0x3a3432);cai("solto_n",n);if(q=="solto_n")return 0;}
    // moradores da cidade do Cooperativo, nas mesmas poses do Bento. rosto_x é o retrato
    if(q=="cidade"||q=="all"){auto mora=[&](const std::string&n,const Look&L){std::vector<Img> v;for(int k=0;k<5;k++){auto P=[&](Pose p){v.push_back(boneco(olha(p),L,dir(k),25,60,62,.72f));};for(int i=0;i<4;i++){Pose p;f s=sinf(i*1.5708f);p.outL=p.outR=.24f;p.elL=p.elR=.42f+.05f*s;p.hipL=.05f;p.hipR=-.05f;p.lift=-.010f*(1+cosf(i*1.5708f));P(p);}for(int i=0;i<8;i++){Pose p=walk(i/8.f,.44f);p.outL=p.outR=.20f;p.lean=.10f;P(p);}
        {Pose p;p.lean=.12f;p.shR=1.30f;p.elR=.20f;p.outR=.08f;p.outL=.25f;p.elL=.5f;P(p);}{Pose p;p.lean=.10f;p.shR=2.25f;p.elR=.75f;p.outR=.15f;p.outL=.25f;p.elL=.5f;P(p);}}salva(n,v);
      {std::vector<Img> w;Pose p;p.outL=p.outR=.25f;p.elL=p.elR=.4f;w.push_back(boneco(olha(p,.30f),L,dir(0),52,104,120,1.0f));salva("rosto_"+n,w);}};
      Look g;g.brilho=brl;g.H=1.66f;g.headS=1.74f;g.fat=1.36f;g.skin=skin;g.legs=trou;g.shoe=shoe;g.belt=leather;
      {Look b=g;b.H=1.78f;b.fat=1.86f;b.headS=1.62f;b.skin=b.sleeve=skin2;b.hair=b.beard=hblack;b.hairT=1;b.top=mt(0x6c4a3c,0x443028);b.apron=mt(0x54382c,0x342018,PLAIN);b.bracel=leather;b.bota=leather;mora("ferreiro",b);}
      {Look b=g;b.H=1.60f;b.fat=1.22f;b.hair=hred;b.hairT=3;b.top=b.sleeve=plum;b.legs=plum;b.bottom=2;b.trim=brass;b.echarpe=mt(0xb48cdc,0x7c58a8);b.pouch=brass;mora("cristaleira",b);}
      {Look b=g;b.fat=1.30f;b.skin=skin3;b.hair=hblack;b.hairT=2;b.top=green;b.sleeve=linen;b.legs=green;b.bottom=2;b.apron=linen;b.pouch=leather;mora("boticaria",b);}
      {Look b=g;b.H=1.72f;b.fat=1.46f;b.hair=hblond;b.hairT=3;b.top=wine;b.sleeve=steel;b.mant=steel;b.trim=brass;b.sword=blade;b.bota=leather;b.legs=mt(0x54343c,0x342028);mora("capita",b);}
      {Look b=g;b.fat=1.42f;b.skin=skin2;b.hair=b.beard=hgrey;b.hairT=4;b.hatT=2;b.hatM=straw;b.top=blue;b.sleeve=linen;b.bota=brown;mora("pescador",b);}
      {Look b=g;b.H=1.62f;b.fat=1.30f;b.hair=hgrey;b.hairT=2;b.top=b.sleeve=mt(0x54648c,0x343f60);b.legs=b.top;b.bottom=2;b.trim=white;b.echarpe=white;b.pouch=leather;mora("bibliotecaria",b);}
      if(q=="cidade")return 0;}
    // seu Bento, o relojoeiro: gente comum, sem capuz nem manto: careca de tufos brancos, bigode e avental de couro. 5 direções de 14: 0-3 parado, 4-11 andando, 12 estende a mão, 13 ajoelhado. rosto_b é o retrato
    if(q=="bento"||q=="all"){Look bt;bt.H=1.66f;bt.headS=1.74f;bt.fat=1.36f;bt.skin=skin;bt.hair=bt.bigode=mt(0xf0e8dc,0xb4aca0,HAIR);bt.hairT=9;bt.top=mt(0x4c6c74,0x344c54);bt.sleeve=linen;bt.legs=trou;bt.shoe=shoe;bt.belt=leather;bt.apron=mt(0xa8703c,0x744824,PLAIN);bt.pouch=leather;bt.brilho=brl;
    {std::vector<Img> v;for(int k=0;k<5;k++){auto P=[&](Pose p){v.push_back(boneco(olha(p),bt,dir(k),25,60,58,.70f));};for(int i=0;i<4;i++){Pose p;f s=sinf(i*1.5708f);p.outL=p.outR=.24f;p.elL=p.elR=.42f+.05f*s;p.hipL=.05f;p.hipR=-.05f;p.lift=-.010f*(1+cosf(i*1.5708f));P(p);}for(int i=0;i<8;i++){Pose p=walk(i/8.f,.44f);p.outL=p.outR=.20f;p.lean=.10f;P(p);}
      {Pose p;p.lean=.12f;p.shR=1.30f;p.elR=.20f;p.outR=.08f;p.outL=.25f;p.elL=.5f;P(p);}{Pose p;p.lean=.25f;p.hipL=1.35f;p.kneeL=1.45f;p.hipR=-.05f;p.kneeR=1.55f;p.shL=p.shR=.7f;p.elL=p.elR=.6f;p.headP=.15f;P(p);}}salva("bento",v);}
      {std::vector<Img> v;Pose p;p.outL=p.outR=.25f;p.elL=p.elR=.4f;v.push_back(boneco(olha(p,.30f),bt,dir(0),52,104,120,1.0f));salva("rosto_b",v);}if(q=="bento")return 0;}
    // quadros por direção: 0-3 parado, 4-11 andando, 12 arma, 13-15 conjura, 16 golpe, 17-19 cai, 20-22 esquiva
    int pedra=mt(0xa89888,0x7c6c64,PLAIN),pano=mt(0xe8f4ec,0xb0ccc4,PLAIN),couro=mt(0x5c3a28,0x3c241a,PLAIN);
    auto veste=[&](Look L,int e){
      if(e==0){L.mant=-1;L.cloak=robeT;L.bracel=brass;L.mangaW=.62f;L.barra=.92f;L.fat*=.94f;}                 // fogo: capa curta e bracelete
      if(e==1){L.mangaW=1.75f;L.barra=1.14f;L.cloak=-1;}                                                        // água: mangas e barra largas
      if(e==2){L.mant=-1;L.cloak=-1;L.echarpe=pano;L.barra=.78f;L.fat*=.88f;L.mangaW=.8f;}                     // ar: fino, com cachecol
      if(e==3){L.mant=-1;L.cloak=-1;L.bottom=0;L.legs=couro;L.pad=pedra;L.bota=pedra;L.bracel=pedra;L.fat*=1.10f;L.tab=-1;L.mangaW=1.3f;} // terra: ombreira e bota
      return L;};
    auto folha=[&](Look L,int e,f ppm,int w,int h){std::vector<Img> v;for(int k=0;k<5;k++){f y=dir(k);auto P=[&](Pose p,f yy=0){v.push_back(boneco(olha(p),L,y+yy,ppm,w,h,.70f));};
        f voa=e==2?.13f:0;
        for(int i=0;i<4;i++){Pose p;f s=sinf(i*1.5708f),c=cosf(i*1.5708f);
          if(e==0){p.lean=.12f;p.hipL=.28f;p.hipR=-.26f;p.shL=.95f+.06f*s;p.elL=1.35f;p.shR=.55f-.06f*s;p.elR=1.55f;p.outL=p.outR=.25f;p.twist=.22f;p.sway=-.3f+.4f*s;p.lift=-.012f*(1+c);}
          if(e==1){p.shL=.55f+.22f*s;p.shR=.55f-.22f*s;p.elL=p.elR=.45f;p.outL=p.outR=.60f;p.sway=.45f*s;p.lift=-.012f*(1+c);}
          if(e==2){p.lift=voa+.035f*s;p.shL=p.shR=-.15f;p.outL=p.outR=.85f+.12f*c;p.elL=p.elR=.35f;p.sway=.8f*s;p.hipL=.22f;p.kneeL=.65f;p.hipR=-.08f;p.kneeR=.35f;}
          if(e==3){p.abre=.115f;p.hipL=.16f;p.hipR=-.12f;p.kneeL=.35f;p.kneeR=.30f;p.shL=.35f;p.shR=.35f;p.elL=p.elR=1.05f+.08f*s;p.outL=p.outR=.55f;p.lean=.08f;p.lift=-.010f*(1+c);}
          P(p);}
        for(int i=0;i<8;i++){f u=i/8.f,s=sinf(u*6.283f),c=cosf(u*6.283f);Pose p=walk(u,e==0?.72f:e==1?.34f:e==3?.50f:.1f);p.outL=p.outR=.32f;p.lean=.13f;
          if(e==0){p.lean=.34f;p.elL=p.elR=1.25f;p.twist=.24f*s;p.lift=.02f*fabsf(s);}
          if(e==1){p.lean=.04f;p.shL=.50f+.45f*s;p.shR=.50f-.45f*s;p.elL=p.elR=.40f;p.outL=p.outR=.72f;p.sway=-.55f+.35f*c;p.twist=.20f*s;}
          if(e==2){p=Pose{};p.lift=voa+.04f+.03f*s;p.lean=.42f;p.hipL=-.55f+.06f*s;p.hipR=-.70f-.06f*s;p.kneeL=.35f;p.kneeR=.55f;p.shL=p.shR=-.75f;p.outL=p.outR=.55f+.08f*c;p.elL=p.elR=.15f;p.sway=-1.1f+.35f*s;}
          if(e==3){p.abre=.075f;p.lean=.16f;p.outL=p.outR=.62f;p.elL=p.elR=.95f;p.twist=.34f*s;p.lift=-.035f*fabsf(c);p.kneeL+=.12f;p.kneeR+=.12f;}
          P(p);}
        {Pose p; // arma o golpe
          if(e==0){p.shR=-.9f;p.elR=1.7f;p.outR=.35f;p.shL=1.2f;p.elL=.5f;p.twist=-.6f;p.lean=.02f;p.hipL=.4f;p.hipR=-.3f;}
          if(e==1){p.shL=2.5f;p.shR=2.1f;p.elL=.5f;p.elR=.7f;p.outL=.55f;p.outR=.2f;p.twist=.45f;p.lean=-.12f;p.sway=.6f;}
          if(e==2){p.lift=voa+.08f;p.shL=p.shR=2.6f;p.outL=p.outR=.7f;p.elL=p.elR=.2f;p.lean=-.22f;p.hipL=-.3f;p.hipR=-.45f;p.kneeL=.8f;p.kneeR=.6f;p.sway=1.0f;}
          if(e==3){p.abre=.09f;p.hipL=1.05f;p.kneeL=1.25f;p.hipR=-.12f;p.shL=p.shR=2.7f;p.elL=p.elR=.35f;p.outL=p.outR=.35f;p.lean=-.10f;}
          P(p);}
        for(int i=0;i<3;i++){Pose p;f s=sinf(i*2.094f); // conjura
          if(e==0){bool d=i%2==0;p.lean=.36f;p.twist=d?.40f:-.30f;p.shR=d?1.55f:.7f;p.elR=d?.05f:1.7f;p.shL=d?.7f:1.55f;p.elL=d?1.7f:.05f;p.outL=p.outR=.12f;p.hipL=.62f;p.hipR=-.55f;p.kneeL=.55f;p.sway=-.9f+.3f*s;}
          if(e==1){p.lean=.14f;p.shR=1.45f+.22f*s;p.shL=1.05f-.35f*s;p.elR=.15f;p.elL=.35f;p.outR=.10f;p.outL=.55f+.2f*s;p.twist=.25f+.12f*s;p.hipL=-.25f;p.hipR=.32f;p.sway=-.6f+.5f*s;}
          if(e==2){p.lift=voa+.06f+.02f*s;p.lean=.20f;p.shL=p.shR=1.45f;p.outL=p.outR=.62f+.18f*s;p.elL=p.elR=.05f;p.hipL=-.5f;p.hipR=-.65f;p.kneeL=.5f;p.kneeR=.7f;p.sway=-1.2f+.4f*s;}
          if(e==3){p.abre=.13f;p.lift=-.03f;p.lean=.20f;p.hipL=.45f;p.kneeL=.75f;p.hipR=-.25f;p.kneeR=.25f;p.shL=p.shR=1.25f+.20f*s;p.elL=p.elR=.75f-.35f*s;p.outL=p.outR=.40f;}
          P(p);}
        {Pose p;p.lean=-.35f;p.headP=-.3f;p.outL=p.outR=1.05f;p.shL=p.shR=-.3f;p.sway=.9f;p.lift=voa;P(p);}
        {Pose p;p.lean=.55f;p.hipL=.9f;p.kneeL=1.7f;p.hipR=.2f;p.kneeR=1.7f;p.shL=p.shR=.9f;p.headP=.5f;P(p);p.lean=1.0f;p.shL=p.shR=1.5f;P(p);p.lean=1.5f;p.hipL=-1.45f;p.hipR=-1.35f;p.kneeL=p.kneeR=.1f;p.lift=.04f;p.shL=p.shR=1.9f;p.outL=.6f;p.outR=.4f;p.headP=0;P(p);}
        for(int i=0;i<3;i++){Pose p;f s=sinf(i*2.094f),yy=0; // esquiva
          if(e==0){p.lean=.70f;p.hipL=.95f-.5f*i;p.hipR=-.95f+.3f*i;p.kneeL=.5f;p.kneeR=.35f;p.shL=p.shR=-1.15f;p.outL=p.outR=.35f;p.elL=p.elR=.15f;p.sway=-1.4f+.2f*s;}
          if(e==1){p.lean=-.22f;p.hipL=.62f;p.hipR=.30f;p.kneeL=.25f;p.kneeR=.55f;p.lift=-.03f;p.shL=1.2f+.2f*s;p.shR=-.7f;p.outL=p.outR=.95f;p.elL=p.elR=.3f;p.twist=.5f;p.sway=1.1f;}
          if(e==2){p.lift=voa+.30f;yy=i*2.094f;p.hipL=.85f;p.hipR=.55f;p.kneeL=1.5f;p.kneeR=1.3f;p.shL=p.shR=.4f;p.outL=p.outR=1.35f;p.elL=p.elR=.1f;p.sway=-1.0f;}
          if(e==3){p.lean=.66f;p.twist=.95f;p.hipL=.85f-.3f*i;p.hipR=-.75f;p.kneeL=.8f;p.kneeR=.3f;p.shL=.9f;p.elL=1.7f;p.shR=.5f;p.elR=1.5f;p.outL=.7f;p.outR=.3f;p.lift=-.04f;}
          P(p,yy);}
        // 23-26 descanso respirando, 27-28 olha em volta, 29 estende a mão, 30 ergue o que achou
        for(int i=0;i<6;i++){Pose p;f s=sinf(i*1.5708f),c=cosf(i*1.5708f);p.outL=p.outR=.24f+.02f*s;p.elL=.42f+.05f*s;p.elR=.36f-.05f*s;p.shL=.10f;p.shR=.04f;p.hipL=.05f;p.hipR=-.04f;p.sway=.22f*s;p.lift=-.011f*(1+c);
          if(e==1){p.outL=p.outR=.34f;p.elL=p.elR=.30f;}if(e==2){p.lift=voa*.45f+.022f*s;p.outL=p.outR=.40f+.05f*c;p.sway=.45f*s;p.hipL=.12f;p.kneeL=.35f;}if(e==3){p.abre=.085f;p.outL=p.outR=.40f;p.elL=p.elR=.42f;p.kneeL=p.kneeR=.12f;}
          if(i>3){p.lift=e==2?voa*.45f:0;p.sway=0;p.headY=i==4?.75f:-.75f;p.twist=i==4?.12f:-.12f;}P(p);}
        {Pose p;p.lean=.34f;p.shR=1.15f;p.elR=.25f;p.outR=.10f;p.shL=.2f;p.elL=.5f;p.outL=.3f;p.hipL=.22f;p.hipR=-.22f;p.headP=.10f;p.lift=e==2?voa*.4f:0;P(p);}
        {Pose p;p.shL=p.shR=2.75f;p.elL=p.elR=.25f;p.outL=p.outR=.16f;p.lean=-.06f;p.headP=-.30f;p.lift=e==2?voa:0;P(p);}
      }
      return v;};
    // segurando o jato: pés firmes, os dois braços na frente e só o pano balança. 0-3 parado, 4-11 andando sem baixar os braços (só o Nico)
    auto folhaJ=[&](Look L,int e,f ppm,int w,int h,bool anda){std::vector<Img> v;for(int k=0;k<5;k++){auto P=[&](Pose p){v.push_back(boneco(olha(p),L,dir(k),ppm,w,h,.70f));};f voa=e==2?.13f:0;
        auto braco=[&](Pose&p){p.shL=p.shR=1.50f;p.elL=p.elR=.06f;p.outL=p.outR=-.17f;if(e==1){p.shR=1.56f;p.shL=1.40f;}if(e==3){p.shL=p.shR=1.38f;p.elL=p.elR=.28f;p.outL=p.outR=.06f;}};
        for(int i=0;i<4;i++){Pose p;f s=sinf(i*1.5708f);braco(p);
          if(e==0){p.lean=.24f;p.hipL=.55f;p.hipR=-.50f;p.kneeL=.50f;p.kneeR=.05f;p.sway=-1.0f+.26f*s;}
          if(e==1){p.lean=.16f;p.hipL=.34f;p.hipR=-.32f;p.kneeL=.25f;p.sway=-.7f+.28f*s;}
          if(e==2){p.lift=voa+.05f+.010f*s;p.lean=.16f;p.hipL=-.42f;p.hipR=-.58f;p.kneeL=.5f;p.kneeR=.7f;p.sway=-1.1f+.32f*s;}
          if(e==3){p.abre=.13f;p.lift=-.03f;p.lean=.18f;p.hipL=.45f;p.kneeL=.75f;p.hipR=-.25f;p.kneeR=.25f;}
          P(p);}
        if(anda)for(int i=0;i<8;i++){f u=i/8.f,s=sinf(u*6.2832f),c=cosf(u*6.2832f);Pose p=walk(u,e==0?.46f:e==1?.30f:e==3?.42f:.1f);braco(p);p.lean=.19f;p.twist=.05f*s;p.sway=-.85f+.22f*c;
          if(e==0)p.lift=.010f*fabsf(s);if(e==2){Pose z;braco(z);z.lift=voa+.05f+.018f*s;z.lean=.26f;z.hipL=-.50f+.05f*s;z.hipR=-.66f-.05f*s;z.kneeL=.4f;z.kneeR=.6f;z.sway=-1.15f+.32f*s;p=z;}if(e==3){p.abre=.075f;p.lift=-.025f*fabsf(c);p.kneeL+=.12f;p.kneeR+=.12f;}
          P(p);}}
      return v;};
    auto guarda=[&](const std::string&n,Look L,int e,int w,int h,bool anda){if(!SJ)salva("mago"+n,folha(L,e,25,w,h));if(SJ||q=="all")salva("jato"+n,folhaJ(L,e,25,w,h,anda));};
    // quem joga no cooperativo: três meninos e três meninas, com o manto de cada elemento, e a roupa de praia de antes
    if(q=="criancas"||q=="rostosp"||q=="soltos"||q=="all"){std::vector<Img> ro,ro2;struct C{int pele,cab,tipo;bool m;};C cs[6]={{skin,hbrown,1,false},{skin3,hblack,7,false},{skin2,hblack,8,false},{skin3,hblack,5,true},{skin2,hblack,2,true},{skin,hred,6,true}};
      int cam[6]={mt(0x44a8d0,0x3490b8),mt(0xf4b840,0xe0a034),mt(0xf06c50,0xd85844),mt(0xf8d850,0xe8c040),mt(0xf484a4,0xe06c8c),mt(0x60c494,0x4cac7c)},cal[6]={mt(0xf08048,0xb05028),mt(0x3c6cb4,0x284878),mt(0x486458,0x304438),mt(0xe85c74,0xa83c50),mt(0xf4f0e0,0xc0b8a0),mt(0xf0e0b8,0xb8a47c)};
      for(int i=0;i<6;i++){Look k=m;k.H=1.50f;k.headS=2.10f;k.skin=cs[i].pele;k.hair=cs[i].cab;k.hairT=cs[i].tipo;k.fat=cs[i].m?1.46f:1.52f;for(int e=0;e<4;e++){Look v=veste(k,e);{Pose p;p.outL=p.outR=.3f;p.elL=p.elR=.5f;ro2.push_back(boneco(olha(p,.30f),v,dir(0),52,104,120,.94f));}if(q=="rostosp"||q=="soltos")continue;std::string n=std::to_string(8+i)+"_"+std::to_string(e);salva("mago"+n,folha(v,e,25,66,64));salva("jato"+n,folhaJ(v,e,25,66,64,false));}
        Look p=boy;p.H=1.32f;p.headS=1.92f;p.fat=1.20f;p.skin=cs[i].pele;p.hair=cs[i].cab;p.hairT=cs[i].tipo;p.top=cam[i];p.sleeve=cs[i].pele;p.legs=cal[i];p.canela=cs[i].pele;p.shoe=cs[i].pele;p.belt=0;p.trim=0;p.pouch=-1;if(cs[i].m){p.bottom=1;p.legs=cam[i];p.barra=.54f;p.trim=cal[i];}
        if(q=="soltos"||q=="all"){/* deitada, a roupa pega luz demais: usa o tom que ela tem de pé */static const int RT[6]={0x408078,0xa07438,0x963241,0xa48644,0x985470,0x487868},RC[6]={0xb05c38,0x34588c,0x40544c,0xb04a5c,0xb8b0a0,0xb4a88c};Look z=p;z.top=mt(RT[i],shade_(RT[i]));z.legs=cs[i].m?z.top:mt(RC[i],shade_(RC[i]));if(cs[i].m)z.trim=mt(RC[i],shade_(RC[i]));cai("cai"+std::to_string(i),z);}if(q=="soltos")continue;
        {Pose o;o.outL=o.outR=.25f;o.elL=o.elR=.4f;ro.push_back(boneco(olha(o,.30f),p,dir(0),54,104,120,.86f));}if(q=="rostosp")continue;
        std::vector<Img> v;for(int d=0;d<5;d++){anda(p,d,.60f,27,42,48,v);for(int z=0;z<2;z++){Pose o;o.outL=o.outR=.22f;o.elL=o.elR=.35f;o.lift=-.008f*z;o.hipL=.05f;o.hipR=-.05f;o.headY=z?.18f:0;v.push_back(boneco(olha(o),p,dir(d),27,42,48));}}
        for(int z=0;z<4;z++){Pose o;f u=z/3.f;o.lean=.25f+.45f*u;o.hipL=.6f+.9f*u;o.kneeL=.7f+.9f*u;o.hipR=.5f+.8f*u;o.kneeR=.7f+.9f*u;o.shL=.4f+.4f*u;o.shR=.6f+.5f*u;o.elL=.5f;o.elR=.2f;o.headP=.25f*u;v.push_back(boneco(olha(o,.1f),p,dir(4),27,42,48));}
        for(int z=0;z<2;z++){Pose o;o.shL=o.shR=1.15f+.05f*z;o.elL=o.elR=.75f;o.outL=o.outR=.06f;o.headP=.12f;v.push_back(boneco(olha(o,.05f),p,dir(0),27,42,48));}
        salva("praia"+std::to_string(i),v);}
      if(q=="soltos")return 0;
      // retratos: 0-5 de praia, 6-29 de manto (seis crianças vezes quatro elementos), 30-35 mãe e pai em três tons
      {int mai=mt(0xf48464,0xe0705a),cmp=mt(0xfcf6e4,0xe4d8c0),pal=mt(0xf0cc74,0xc8a04c,STRAW);for(int t=0;t<3;t++){int pl=t==0?skin:t==1?skin2:skin3;Look a1;a1.H=1.62f;a1.headS=1.62f;a1.fat=1.16f;a1.skin=pl;a1.hair=t?hblack:hbrown;a1.hairT=2;a1.top=mai;a1.sleeve=pl;a1.legs=pl;a1.shoe=pl;a1.hatT=2;a1.hatM=pal;a1.brilho=brl;Look b1=a1;b1.H=1.74f;b1.headS=1.56f;b1.fat=1.30f;b1.hairT=1;b1.hatT=0;b1.top=b1.sleeve=cmp;for(Look*L:{&a1,&b1}){Pose p;p.outL=p.outR=.25f;p.elL=p.elR=.4f;ro2.push_back(boneco(olha(p,.30f),*L,dir(0),52,104,120,1.02f));}}}
      ro.insert(ro.end(),ro2.begin(),ro2.end());salva("rosto_praia",ro);
      if(q!="all")return 0;}
    int j=0;for(Look*L:{&a,&b,&c,&d}){for(int e=0;e<4;e++)guarda(std::to_string(j)+"_"+std::to_string(e),veste(*L,e),e,66,64,j==0);j++;}
    // Bianca (chapéu e cabelo comprido) e Ysolda (lenço)
    Look bi=m;bi.hatT=1;bi.hatM=robe;bi.hair=hblond;bi.hairT=2;Look ys=m;ys.hatT=4;ys.hatM=linen;ys.hair=hred;ys.hairT=2;
    guarda("4_0",veste(bi,0),0,66,64,false);guarda("4_2",veste(bi,2),2,66,64,false);guarda("5_1",veste(ys,1),1,66,64,false);
    // Nico adulto, e o mestre que ele vira
    Look ad=m;ad.H=1.84f;ad.headS=1.62f;ad.fat=1.38f;ad.hair=hbrown;ad.hairT=2;Look me=ad;me.hatT=1;me.hatM=robe;me.hairT=2;
    // roupas da loja: cada uma continua mudando de forma com o elemento
    {int ourop=mt(0xf4c44c,0xa87424,METAL),pel=mt(0xf4ece0,0xc4b8a8,HAIR),pen=mt(0x4c4460,0x282238,HAIR),aco=mt(0xb4c0d4,0x646e88,METAL);MT[ourop].pr=1.6f;
      auto traje=[&](Look b,int n,int e){if(n==1){b.hatT=1;b.hatM=robe;}if(n==2){b.hatT=5;b.hatM=robe;b.hairT=0;}b=veste(b,e);if(n==1){b.mant=e==3?-1:robeT;b.barra*=1.06f;}if(n==2){b.penas=pen;b.mant=-1;b.cloak=robeD;b.bracel=leather;}if(n==3){b.pad=aco;b.bracel=aco;b.bota=aco;b.tab=robeT;b.cloak=e==0?robeT:-1;b.fat*=1.06f;}if(n==4){b.pelo=pel;b.hatT=3;b.hatM=robe;b.echarpe=robeT;b.mant=-1;b.fat*=1.08f;b.bracel=pel;}if(n==5){b.hatT=9;b.hatM=ourop;b.cloak=robe;b.pelo=pel;b.trim=ourop;b.bracel=ourop;b.barra*=1.08f;}return b;};
      if(on("duelo")||on("roupas"))for(int n=1;n<=5;n++)for(int e=0;e<4;e++){salva("veste"+std::to_string(n)+"_"+std::to_string(e),folha(traje(a,n,e),e,25,68,70));salva("vesta"+std::to_string(n)+"_"+std::to_string(e),folha(traje(ad,n,e),e,25,72,76));}
      if(on("duelo")||on("roupas")){std::vector<Img> v;for(int n=0;n<=5;n++)for(int e=0;e<4;e++){Look L=n?traje(a,n,e):veste(a,e);Pose p;p.outL=p.outR=.34f;p.elL=p.elR=.5f;if(e==2){p.lift=.10f;p.outL=p.outR=.8f;}v.push_back(boneco(olha(p),L,dir(0),46,104,112,.80f));}salva("provador",v);}}
    for(int e=0;e<4;e++)guarda("6_"+std::to_string(e),veste(ad,e),e,70,70,true);guarda("7_0",veste(me,0),0,72,76,true);if(SJ)return 0;
    // Lia: casaco vermelho, boina, calça e um cachecol amarelo, de um tempo que ninguém ali conhece. 0-3 parada, 4-11 andando, 12 estende a mão, 13 ajoelha, 14-17 dança
    Look li;li.H=1.68f;li.headS=1.68f;li.fat=1.16f;li.skin=skin;li.hair=hblack;li.hairT=2;li.top=li.sleeve=mt(0xc8443c,0x8c2430);li.trim=mt(0xf0d890,0xb89850);li.legs=mt(0x3c4460,0x262a40);li.shoe=shoe;li.hatT=3;li.hatM=mt(0x3c4460,0x262a40);li.echarpe=mt(0xf4c850,0xb88428,PLAIN);li.belt=leather;li.pouch=leather;li.brilho=-1;
    {std::vector<Img> v;for(int k=0;k<5;k++){auto P=[&](Pose p){v.push_back(boneco(olha(p),li,dir(k),25,60,60,.70f));};for(int i=0;i<4;i++){Pose p;f s=sinf(i*1.5708f);p.outL=p.outR=.22f;p.elL=.5f+.06f*s;p.elR=.4f;p.lift=-.010f*(1+cosf(i*1.5708f));p.sway=.25f*s;P(p);}for(int i=0;i<8;i++){Pose p=walk(i/8.f,.50f);p.outL=p.outR=.24f;p.lean=.10f;P(p);}
        {Pose p;p.lean=.20f;p.shR=1.35f;p.elR=.15f;p.outR=.08f;p.outL=.25f;p.elL=.5f;P(p);}{Pose p;p.lean=.25f;p.hipL=1.35f;p.kneeL=1.45f;p.hipR=-.05f;p.kneeR=1.55f;p.shL=p.shR=.7f;p.elL=p.elR=.6f;p.headP=.15f;P(p);}
        for(int i=0;i<4;i++){Pose p;f s=sinf(i*1.5708f),c=cosf(i*1.5708f);p.shL=1.5f+.5f*s;p.shR=1.5f-.5f*s;p.outL=p.outR=.9f;p.elL=p.elR=.3f;p.twist=.5f*c;p.hipL=.25f*s;p.hipR=-.25f*s;p.kneeL=.3f+.2f*s;p.kneeR=.3f-.2f*s;p.lift=.04f*fabsf(s);p.sway=-.8f*c;P(p);}}salva("lia",v);}
    // manto cinza de quem ainda não tem elemento (história)
    {std::vector<Img> v;for(int k=0;k<5;k++){auto P=[&](Pose p){v.push_back(boneco(olha(p),a,dir(k),25,60,58,.70f));};for(int i=0;i<4;i++){Pose p;f s=sinf(i*1.5708f);p.elL=p.elR=.5f+.08f*s;p.outL=p.outR=.34f;p.sway=.3f*s;p.lift=-.010f*(1+cosf(i*1.5708f));P(p);}for(int i=0;i<8;i++){Pose p=walk(i/8.f,.52f);p.outL=p.outR=.32f;p.lean=.13f;P(p);}{Pose p;p.lean=.55f;p.hipL=.9f;p.kneeL=1.7f;p.hipR=.2f;p.kneeR=1.7f;p.shL=p.shR=.9f;p.headP=.5f;P(p);p.lean=1.0f;p.shL=p.shR=1.5f;P(p);p.lean=1.5f;p.hipL=-1.45f;p.hipR=-1.35f;p.kneeL=p.kneeR=.1f;p.lift=.04f;p.shL=p.shR=1.9f;p.outL=.6f;p.outR=.4f;p.headP=0;P(p);}}salva("cinza",v);}
    // sombra: farrapo que flutua, braços compridos, olhos acesos. 0-3 parado/andando, 4-5 arma, 6-7 bote, 8 golpe, 9-11 some
    {int breu=mt(0x3c2c54,0x221836),fum=mt(0x5c4480,0x3a2858),olhoS=mt(0xe8c8ff,0xe8c8ff,GLOW,1,0,1),garra=mt(0x2a1c40,0x180e28,PLAIN);MT[garra].pele=true;MT[olhoS].pr=3.2f;
      Look q;q.H=1.52f;q.headS=1.9f;q.fat=1.25f;q.skin=garra;q.eye=olhoS;q.hatT=5;q.hatM=breu;q.top=q.sleeve=breu;q.trim=fum;q.legs=breu;q.shoe=garra;q.bottom=2;q.barra=.72f;q.mangaW=.8f;q.hairT=0;q.belt=0;std::vector<Img> v;
      for(int k=0;k<5;k++){auto P=[&](Pose p){v.push_back(boneco(olha(p),q,dir(k),25,60,60,.70f));};for(int i=0;i<4;i++){Pose p;f w=sinf(i*1.5708f);p.lift=.16f+.035f*w;p.lean=.24f;p.shL=.75f+.12f*w;p.shR=.75f-.12f*w;p.elL=p.elR=.35f;p.outL=p.outR=.5f;p.hipL=p.hipR=-.55f;p.kneeL=p.kneeR=.4f;p.sway=-.7f+.4f*w;P(p);}
        for(int i=0;i<2;i++){Pose p;p.lift=.22f;p.lean=-.18f;p.shL=p.shR=2.5f+.2f*i;p.elL=p.elR=.3f;p.outL=p.outR=.55f;p.hipL=p.hipR=-.4f;p.sway=.6f;P(p);}for(int i=0;i<2;i++){Pose p;p.lift=.10f;p.lean=.62f;p.shL=p.shR=1.5f-.7f*i;p.elL=p.elR=.05f;p.outL=p.outR=.35f;p.hipL=p.hipR=-.9f;p.kneeL=p.kneeR=.2f;p.sway=-1.3f;P(p);}
        {Pose p;p.lift=.18f;p.lean=-.45f;p.headP=-.3f;p.outL=p.outR=1.2f;p.shL=p.shR=-.2f;p.sway=.9f;P(p);}for(int i=0;i<3;i++){Pose p;p.lift=.06f-.10f*i;p.lean=.2f+.4f*i;p.shL=p.shR=.4f;p.outL=p.outR=.9f;p.headP=.3f*i;p.hipL=p.hipR=-.3f;P(p);}}salva("sombra",v);}
    // guardiões: chifrudos e bem maiores. 0-3 parado, 4-7 andando, 8 arma, 9-11 conjura, 12 golpe, 13-15 cai
    {Look g=d;g.H=2.25f;g.headS=1.55f;g.fat=1.7f;int pedra2=mt(0x8c7c84,0x5c4c58,PLAIN);for(int e=0;e<4;e++){Look L=veste(g,e);if(e!=3){L.cloak=crim;L.pad=e==1?-1:pedra2;}std::vector<Img> v;for(int k=0;k<5;k++){auto P=[&](Pose p){v.push_back(boneco(olha(p),L,dir(k),25,84,84,1.02f));};f voa=e==2?.13f:0;
          for(int i=0;i<4;i++){Pose p;f w=sinf(i*1.5708f);p.lift=voa+.02f*w;p.shL=.35f;p.shR=.35f;p.outL=p.outR=.62f+.05f*w;p.elL=p.elR=.75f;p.sway=.4f*w;p.abre=e==3?.11f:0;P(p);}
          for(int i=0;i<4;i++){Pose p=walk(i/4.f,e==3?.45f:.40f);p.lift=voa;p.outL=p.outR=.55f;p.elL=p.elR=.8f;p.lean=.14f;p.abre=e==3?.07f:0;P(p);}
          {Pose p;p.lift=voa;p.shL=p.shR=2.6f;p.elL=p.elR=.4f;p.outL=p.outR=.45f;p.lean=-.14f;p.sway=.6f;P(p);}
          for(int i=0;i<3;i++){Pose p;f w=sinf(i*2.094f);p.lift=voa;p.lean=.22f;p.shL=1.45f-.1f*w;p.shR=1.5f+.1f*w;p.elL=p.elR=.12f;p.outL=p.outR=.22f+.08f*w;p.hipL=-.3f;p.hipR=.35f;p.sway=-.8f+.3f*w;P(p);}
          {Pose p;p.lean=-.32f;p.headP=-.3f;p.outL=p.outR=1.0f;p.shL=p.shR=-.3f;p.sway=.9f;P(p);}
          for(int i=0;i<3;i++){Pose p;p.lean=.45f+.25f*i;p.hipL=.9f;p.kneeL=1.7f;p.hipR=.2f;p.kneeR=1.7f;p.shL=p.shR=.7f+.2f*i;p.headP=.5f;P(p);}}salva("guarda_"+std::to_string(e),v);}}
    // golem: pedras empilhadas com musgo e uma brasa no peito. 0-3 parado/andando, 4-5 arma, 6-7 pancada, 8 golpe, 9-11 desmonta
    {int pg=mt(0x9c9088,0x5c5458,PLAIN),pg2=mt(0x7c7074,0x484048,PLAIN),mus=mt(0x7ca054,0x44683c,LEAF),miolo=mt(0xffc070,0xff8c30,GLOW,1,0,1);std::vector<Img> v;for(int k=0;k<5;k++){f yw=dir(k);auto P=[&](f arm,f arm2,f lean,f bob,f cai,f passo){OLHOS.clear();QUAD=true;QR=rotY(-yw);Scene S;M3 R=rotY(yw);auto pd=[&](V p,V r,int m,f rot=0){S.open();V q=mul(R,p);Pr&b=S.box({q.x,q.y,q.z},r,m,.10f,.05f,mm(R,rotY(rot)));b.disp=.05f;b.dsc=4;};f y=bob*(1-cai);
            pd({.02f+passo*.18f,.24f*(1-cai*.5f),.30f},{.22f,.26f*(1-cai*.5f),.20f},pg2);pd({.02f-passo*.18f,.24f*(1-cai*.5f),-.30f},{.22f,.26f*(1-cai*.5f),.20f},pg2);
            pd({lean*.30f,.86f*(1-cai*.7f)+y,0},{.40f,.40f*(1-cai*.4f),.52f},pg,.12f);pd({lean*.55f+.05f,1.34f*(1-cai*.8f)+y,.02f},{.36f,.22f,.46f},pg,-.1f);S.open();{V q=mul(R,V{lean*.4f+.40f,.98f*(1-cai*.7f)+y,0});S.sph(q,.13f,miolo);}
            f hx=lean*.8f+.18f,hy=1.72f*(1-cai*.85f)+y;pd({hx,hy,0},{.24f,.20f,.26f},pg2,.2f);if(cai<.5f)for(int z=-1;z<=1;z+=2){S.open();S.sph(mul(R,V{hx+.24f,hy+.02f,z*.10f}),.055f,miolo);}
            for(int z=-1;z<=1;z+=2){f a=z>0?arm:arm2;f sx=lean*.5f+sinf(a)*.42f,sy=1.22f*(1-cai*.8f)+y-cosf(a)*.34f;pd({lean*.4f+.02f,1.30f*(1-cai*.8f)+y,z*.62f},{.22f,.20f,.20f},pg2,z*.3f);pd({sx,std::max(.14f,sy),z*.70f},{.20f,.28f,.20f},pg,z*.2f);pd({lean*.5f+sinf(a)*.80f,std::max(.16f,1.18f*(1-cai*.8f)+y-cosf(a)*.74f),z*.68f},{.25f,.22f,.24f},pg2,z*.5f);}
            S.open();for(int i=0;i<3;i++){Pr&m=S.ell(mul(R,V{lean*.5f-.12f+.14f*i,1.54f*(1-cai*.8f)+y,-.28f+.24f*i}),{.17f,.06f,.15f},mus);m.disp=.03f;m.dsc=9;}
            S.seal();f ppm=25*Z;int w=60,h=56;gPe=lrintf(h*.5f+.80f*cosf(PIT)*ppm);Cam C{{0,.80f,0},PIT,ppm,w,h};Opt O;O.pix=true;O.edge=.09f;O.sil=.50f;O.edgeK=.55f;O.aoR=.05f;O.maxd=14;O.ss=5;v.push_back(render(S,C,O));};
          for(int i=0;i<4;i++){f s=sinf(i*1.5708f);P(.15f+.35f*s,.15f-.35f*s,.12f,.03f*fabsf(s),0,s);}P(2.7f,2.7f,-.15f,.08f,0,0);P(2.9f,2.9f,-.2f,.12f,0,0);P(1.3f,1.3f,.5f,0,0,0);P(.9f,.9f,.6f,-.06f,0,0);P(-.5f,-.5f,-.35f,0,0,0);P(.6f,.6f,.3f,0,.35f,0);P(.8f,.8f,.4f,0,.7f,0);P(1.0f,1.0f,.4f,0,1.0f,0);}salva("golem",v);}
    // a mascate: velha de capuz com uma trouxa enorme. 0-3 parada
    {Look q=m;q.H=1.44f;q.headS=1.9f;q.fat=1.5f;q.skin=skin3;q.hatT=5;q.hatM=mt(0x7c5c3c,0x50381f);q.hair=hgrey;q.hairT=2;q.top=q.sleeve=mt(0x7c5c3c,0x50381f);q.trim=brass;q.legs=brown;q.cloak=-1;q.mant=-1;q.tab=-1;q.belt=leather;q.pouch=brass;q.carry=2;q.carryM=mt(0xb48c5c,0x7c5c38);q.brilho=-1;q.bottom=2;std::vector<Img> v;for(int i=0;i<4;i++){Pose p;f s=sinf(i*1.5708f);p.shR=2.4f;p.elR=.9f;p.shL=.5f+.06f*s;p.elL=1.1f;p.outL=.2f;p.lean=.20f;p.lift=-.010f*(1+cosf(i*1.5708f));p.headY=.2f*s;v.push_back(boneco(olha(p),q,dir(0),25,64,66,.72f));}salva("mascate",v);}
    // Elias, o irmão: coroa, manto azul e a espada. 0-3 parado, 4-7 andando, 8 arma, 9-11 golpe, 12 atingido, 13-15 cai, 16 ajoelhado
    int azE=mt(0x5470a0,0x34486c),capaE=mt(0x4468a0,0x284068),coroaE=mt(0xf0c058,0xac7c30,METAL),laminaE=mt(0xe8f0ff,0xb0c0e0,GLOW,1,0,.6f),prataE=mt(0xe0e4f0,0xa0a8bc,METAL);
    Look el;el.H=1.86f;el.headS=1.72f;el.fat=1.42f;el.skin=skin;el.hair=hgrey;el.hairT=2;el.beard=hgrey;el.hatT=9;el.hatM=coroaE;el.top=azE;el.sleeve=steel;el.legs=azE;el.trim=prataE;el.belt=leather;el.cloak=capaE;el.mant=steel;el.shoe=shoe;el.bottom=0;
    {Look L=el;L.sword=laminaE;std::vector<Img> v;for(int k=0;k<5;k++){auto P=[&](Pose p){v.push_back(boneco(olha(p),L,dir(k),25,84,76,.86f));};for(int i=0;i<4;i++){Pose p;f w=sinf(i*1.5708f);p.shR=.55f+.04f*w;p.elR=.5f;p.outR=.4f;p.outL=.3f;p.elL=.4f;p.sway=.3f*w;p.hipL=.08f;p.hipR=-.08f;P(p);}for(int i=0;i<4;i++){Pose p=walk(i/4.f,.46f);p.shR=.7f;p.elR=.5f;p.outR=.35f;p.lean=.12f;P(p);}
        {Pose p;p.shR=2.5f;p.elR=.4f;p.outR=.4f;p.twist=-.5f;p.lean=-.08f;p.hipL=.4f;p.hipR=-.3f;P(p);}for(int i=0;i<3;i++){Pose p;p.shR=1.7f-.45f*i;p.elR=.05f;p.outR=.15f;p.twist=.3f+.2f*i;p.lean=.34f;p.hipL=-.5f;p.hipR=.6f;p.kneeR=.5f;p.shL=-.4f;p.sway=-1.0f;P(p);}{Pose p;p.lean=-.32f;p.headP=-.3f;p.outL=p.outR=.9f;p.sway=.8f;P(p);}
        for(int i=0;i<3;i++){Pose p;p.lean=.45f+.3f*i;p.hipL=.9f;p.kneeL=1.7f;p.hipR=.2f;p.kneeR=1.7f;p.shL=p.shR=.8f;p.headP=.5f;P(p);}{Pose p;p.lean=.30f;p.hipL=1.35f;p.kneeL=1.45f;p.hipR=-.05f;p.kneeR=1.55f;p.shR=1.0f;p.elR=.4f;p.shL=.9f;p.elL=.5f;p.headP=.25f;P(p);}}salva("elias",v);}
    // rostos da história: garoto, vendedora, guarda, preso, moça, velho
    {std::vector<Img> v;Look g=boy;Look ve;ve.H=1.64f;ve.headS=1.70f;ve.fat=1.3f;ve.skin=skin;ve.hair=hred;ve.hairT=2;ve.top=wine;ve.sleeve=linen;ve.trim=white;ve.legs=wine;ve.shoe=shoe;ve.bottom=1;ve.hatT=4;ve.hatM=white;ve.apron=white;Look gu;gu.headS=1.66f;gu.fat=1.36f;gu.skin=skin;gu.top=steel;gu.sleeve=wine;gu.legs=trou;gu.shoe=shoe;gu.belt=leather;gu.hatT=7;gu.hatM=steel;gu.trim=brass;gu.hairT=0;gu.beard=hbrown;Look pr=c;pr.hatM=grey;pr.top=pr.sleeve=grey;pr.trim=grey;pr.tab=-1;pr.cloak=-1;Look mo=ve;mo.top=teal;mo.trim=ochre;mo.sleeve=teal;mo.apron=-1;mo.hatT=0;mo.hair=hblond;mo.mant=ochre;Look ma=d;ma.H=1.9f;ma.fat=1.4f;ma.headS=1.62f;ma.top=ma.sleeve=ma.hatM=ma.mant=dark;ma.trim=darkT;ma.cloak=crim;ma.tab=crim;ma.belt=darkT;Look an;an.H=1.68f;an.headS=1.66f;an.fat=1.24f;an.skin=skin3;an.hair=hgrey;an.hairT=4;an.beard=hgrey;an.top=an.sleeve=plum;an.trim=grey;an.bottom=2;an.belt=leather;an.mant=grey;an.shoe=shoe;
      Look ms=an;ms.hatT=5;ms.hatM=mt(0x7c5c3c,0x50381f);ms.top=ms.sleeve=ms.hatM;ms.beard=-1;Look mE=boy;mE.hair=hblond;mE.top=blue;Look mM=boy;mM.hair=hblack;mM.top=mt(0x6c5470,0x443048);for(Look*L:{&g,&ve,&gu,&pr,&mo,&el,&ma,&an,&li,&ms,&mE,&mM}){Pose p;p.outL=p.outR=.25f;p.elL=p.elR=.4f;v.push_back(boneco(olha(p,.30f),*L,dir(0),52,104,120,1.0f));}salva("rostos",v);}
    // retratos para diálogo e ficha: cada mago com cada elemento
    {std::vector<Img> v;Look*T[4]={&a,&b,&c,&d};for(int m=0;m<4;m++)for(int e=0;e<4;e++){Look L=veste(*T[m],e);Pose p;p.outL=p.outR=.34f;p.elL=p.elR=.5f;if(e==2){p.lift=.10f;p.outL=p.outR=.8f;p.hipL=.2f;p.kneeL=.6f;}if(e==3){p.abre=.115f;p.hipL=.1f;p.hipR=-.1f;p.elL=p.elR=1.0f;p.outL=p.outR=.5f;}v.push_back(boneco(olha(p),L,dir(0),44,104,116,.86f));}salva("retrato",v);v.clear();for(int m=0;m<4;m++)for(int e=0;e<4;e++){Look L=veste(*T[m],e);Pose p;p.outL=p.outR=.3f;p.elL=p.elR=.5f;v.push_back(boneco(olha(p,.30f),L,dir(0),52,104,120,1.0f));}for(Look*q:{&bi,&ys,&ad,&me})for(int e=0;e<4;e++){Look L=veste(*q,e);Pose p;p.outL=p.outR=.3f;p.elL=p.elR=.5f;v.push_back(boneco(olha(p,.30f),L,dir(0),52,104,120,1.0f));}salva("rosto_mago",v);}
    std::vector<Img> v;for(Look*L:{&a,&b,&c,&d})for(int k=0;k<5;k++){Pose p;p.outL=p.outR=.34f;p.elL=p.elR=.5f;v.push_back(boneco(olha(p),*L,dir(k),44,100,112,.86f));}salva("ficha",v);}
}
