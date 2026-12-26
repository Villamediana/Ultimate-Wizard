// Cenas de dois: beijo, abraço de despedida, abraço da Dona Berta. E os gestos do garoto depois que ele volta.
// beijo: 0-1 chegam perto, 2-5 beijo, 6-7 testa com testa | abraco: 0-1 braços abertos, 2-7 abraçados | abraco_b: 0-1 chega, 2-7 abraçados
// garoto_g: 5 direções de 4 gestos: estende a mão, ergue a mão, olha as mãos, segura junto do peito
#include "gente.hpp"
int EYE;static f Z=.569f;extern bool PIXT;static int gPe=0;
static V gira(f y,V p){return mul(rotY(y),p);}
static V mao(V pos,f yaw,const Pose&P,const Look&L,int s,f a,f out,f el){M3 Ry=rotY(yaw),Tl=rotX(P.tilt);f H=L.H,th=.235f*H,sh=.235f*H;auto leg=[&](f x,f y){return th*cosf(x)+sh*cosf(x-y);};f hip=std::max(leg(P.hipL,P.kneeL),leg(P.hipR,P.kneeR))+.03f*H+P.lift;M3 Rl=rotZ(-P.lean),Rt=rotY(P.twist);f tor=.30f*H;
  V sP{0,tor*(L.mant>=0?.76f:.88f),s*(L.mant>=0?.116f:.108f)*H};f up=.155f*H,lo=.15f*H;V d1{sinf(a)*cosf(out),-cosf(a)*cosf(out),s*sinf(out)};V e=sP+d1*up;f a2=a+el;V d2{sinf(a2)*cosf(out*.6f),-cosf(a2)*cosf(out*.6f),s*sinf(out*.5f)};V h=e+d2*lo+d2*((L.bottom==2?.075f:.03f)*H);
  V q=mul(Rl,mul(Rt,h));V w=mul(Tl,V{q.x,q.y+hip,q.z});return pos+mul(Ry,w);}
static void alcanca(V pos,f yaw,Pose&P,const Look&L,int s,V T){f b=1e9,A=0,O=0,E=.3f;auto t=[&](f a,f o,f e){V h=mao(pos,yaw,P,L,s,a,o,e)-T;f d=dot(h,h)+.0006f*(e*e)+.0004f*o*o;if(d<b){b=d;A=a;O=o;E=e;}};
  for(f a=-1.2f;a<=3.1f;a+=.2f)for(f o=-.5f;o<=1.5f;o+=.2f)for(f e=0;e<=2.2f;e+=.25f)t(a,o,e);for(f p=.1f;p>.008f;p*=.6f){f a=A,o=O,e=E;for(int i=-2;i<=2;i++)for(int j=-2;j<=2;j++)for(int k=-2;k<=2;k++){f z=e+k*p;if(z<0)z=0;t(a+i*p,o+j*p,z);}}
  if(s<0){P.shL=A;P.outL=O;P.elL=E;}else{P.shR=A;P.outR=O;P.elR=E;}}
static void olhos(Img&I,const Cam&C){f sp=sinf(C.pitch),cp=cosf(C.pitch);for(auto&o:OLHOS){f fr=o.n.y*sp+o.n.z*cp;if(fr<.22f)continue;V d=o.p-C.c;int x=floorf(C.w*.5f+d.x*C.ppm),y=floorf(C.h*.5f-(d.y*cp-d.z*sp)*C.ppm);int ok=0;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){int a=x+i,b=y+j;if(a<0||b<0||a>=I.w||b>=I.h)continue;int m=I.mid[b*I.w+a];if(m>=0&&MT[m].pele)ok++;}if(ok<3)continue;
    for(int j=0;j<2;j++){int b=y-1+j;if(x<0||b<0||x>=I.w||b>=I.h)continue;unsigned char*q=&I.d[(b*I.w+x)*9];if(!q[7])continue;V c=MT[o.m].c;q[0]=c.x*255;q[1]=c.y*255;q[2]=c.z*255;q[5]=190;q[6]=0;q[7]=255;}}}
static void salva(const char*n,const std::vector<Img>&v){FILE*o=fopen((std::string("bin/")+n+".bin").c_str(),"wb");int h[4]={v[0].w,v[0].h,(int)v.size(),gPe};fwrite(h,4,4,o);for(auto&i:v)fwrite(i.d.data(),1,i.d.size(),o);fclose(o);printf("%s %dx%d x%d pe %d\n",n,h[0],h[1],h[2],gPe);}
int main(){PIXT=true;mt(0,0,PLAIN);EYE=mt(0x180e12,0x180e12,PLAIN);
  int skin=mt(0xe8ac84,0xcc8c60,PLAIN),hbrown=mt(0x74462a,0x40241a,HAIR),hblack=mt(0x342830,0x1c141c,HAIR),hred=mt(0xb04c24,0x682a18,HAIR),shoe=mt(0x54321f,0x341f18,PLAIN),leather=mt(0x7c4826,0x482818,PLAIN);MT[skin].pele=true;
  int robe=mt(0xc8c8c8,0x747474),robeT=mt(0xd8d8d8,0x949494);MT[robe].sw=1;MT[robeT].sw=2;MT[EYE].pr=3.2f;MT[robeT].pr=1.7f;MT[leather].pr=1.35f;
  int linen=mt(0xe8d8b0,0xbca074),vest=mt(0x8c5630,0x5c3820),trou=mt(0x645a54,0x443c3a),brass=mt(0xf0c058,0xac7c30,METAL),wine=mt(0x9c3c40,0x642430),white=mt(0xf0e8d4,0xc4b69c),brl=mt(0xfff8e8,0xfff8e8,PLAIN);MT[brl].pr=3.2f;MT[brass].pr=1.7f;
  Look n;n.H=1.84f;n.headS=1.62f;n.fat=1.38f;n.skin=skin;n.hair=hbrown;n.hairT=2;n.top=n.sleeve=robe;n.trim=robeT;n.legs=robe;n.shoe=shoe;n.bottom=2;n.belt=leather;n.mant=robe;n.brilho=-1;
  Look l;l.H=1.68f;l.headS=1.68f;l.fat=1.16f;l.skin=skin;l.hair=hblack;l.hairT=2;l.top=l.sleeve=mt(0xc8443c,0x8c2430);l.trim=mt(0xf0d890,0xb89850);l.legs=mt(0x3c4460,0x262a40);l.shoe=shoe;l.hatT=3;l.hatM=mt(0x3c4460,0x262a40);l.echarpe=mt(0xf4c850,0xb88428,PLAIN);l.belt=leather;l.brilho=-1;
  Look boy;boy.brilho=brl;boy.H=1.42f;boy.headS=1.86f;boy.fat=1.34f;boy.skin=skin;boy.hair=hbrown;boy.top=vest;boy.sleeve=linen;boy.legs=trou;boy.shoe=shoe;boy.belt=leather;boy.trim=brass;boy.pouch=leather;
  Look w;w.H=1.64f;w.headS=1.70f;w.fat=1.2f;w.skin=skin;w.hair=hred;w.hairT=2;w.top=wine;w.sleeve=linen;w.trim=white;w.legs=wine;w.shoe=shoe;w.bottom=1;w.hatT=4;w.hatM=white;w.apron=white;w.brilho=-1;
  const f PI=3.14159265f;std::vector<Img> v;
  auto foto=[&](const Look&La,V pn,f yn,Pose a,const Look&Lb,V pl,f yl,Pose b,f giro,int W=64,int H=50){OLHOS.clear();QUAD=true;QR=rotY(-giro);Scene S;a.headP-=.20f;b.headP-=.20f;human(S,pn,yn,a,La);human(S,pl,yl,b,Lb);S.seal();f ppm=25*Z,cy=.72f,pitch=.74f;gPe=lrintf(H*.5f+cy*cosf(pitch)*ppm);Cam C{{0,cy,0},pitch,ppm,W,H};Opt O;O.pix=true;O.edge=.09f;O.sil=.50f;O.edgeK=.55f;O.aoR=.05f;O.maxd=14;O.ss=5;Img I=render(S,C,O);olhos(I,C);v.push_back(I);};
  // beijo: ele inclina a cabeça, ela sobe na ponta dos pés
  for(int i=0;i<8;i++){f k=i==0?.25f:i==1?.65f:i<6?1:.72f,s=sinf(i*PI/2),A=.10f;V u=gira(A,{1,0,0}),r=gira(A,{0,0,1});f d=.94f-.235f*k;V pn=u*(-d*.5f),pl=u*(d*.5f);Pose a,b;a.lean=.06f+.14f*k;b.lean=.04f+.10f*k;a.headP=.18f*k;b.headP=-.16f*k;b.lift=.07f*k;a.kneeL=a.kneeR=.12f;b.kneeL=.1f;b.kneeR=.1f+.5f*(i>1&&i<6);b.hipR=-.18f*(i>1&&i<6);a.sway=.15f*s;b.sway=-.15f*s;
    for(int q=-1;q<=1;q+=2){alcanca(pn,A,a,n,q,pl+u*-.10f+r*(q*.20f)+V{0,.86f,0});alcanca(pl,A+PI,b,l,-q,pn+u*.12f+r*(q*.22f)+V{0,1.20f,0});}foto(n,pn,A,a,l,pl,A+PI,b,A);}
  salva("beijo",v);v.clear();
  // abraço de despedida: apertado, balançando de leve
  for(int i=0;i<8;i++){f k=i==0?.2f:i==1?.6f:1,s=sinf((i-2)*PI/3),A=-.20f;V u=gira(A,{1,0,0}),r=gira(A,{0,0,1});f d=1.0f-.52f*k;V pn=u*(-d*.5f)+r*.05f,pl=u*(d*.5f)-r*.05f;Pose a,b;a.lean=.05f+.10f*k;b.lean=.04f+.08f*k;a.headP=.12f*k;b.headP=.05f*k;b.headY=.7f*k;a.headY=-.45f*k;a.tilt=.05f*s*k;b.tilt=-.05f*s*k;b.lift=.03f*k;a.kneeL=a.kneeR=b.kneeL=b.kneeR=.12f;
    if(k<1){for(int q=-1;q<=1;q+=2){V T=u*0.f+r*(q*(.62f-.3f*k))+V{0,1.05f,0};alcanca(pn,A,a,n,q,T);alcanca(pl,A+PI,b,l,-q,T);}}
    else for(int q=-1;q<=1;q+=2){alcanca(pn,A,a,n,q,pl+u*.16f+r*(q*.12f)+V{0,.98f+.12f*q,0});alcanca(pl,A+PI,b,l,-q,pn+u*-.14f+r*(q*.14f)+V{0,1.16f-.1f*q,0});}foto(n,pn,A,a,l,pl,A+PI,b,A);}
  salva("abraco",v);v.clear();
  // o garoto agarra a Dona Berta. ela primeiro estranha, depois abraça
  for(int i=0;i<8;i++){f k=i==0?.35f:1,m=i<2?0:i==2?.5f:1,s=sinf((i-2)*PI/3),A=.38f;V u=gira(A,{1,0,0}),r=gira(A,{0,0,1});f d=.96f-.44f*k;V pn=u*(-d*.5f),pl=u*(d*.5f);Pose a,b;a.lean=.10f+.10f*k;a.headP=.10f*k;a.headY=.5f*k;b.lean=.02f+.16f*m;b.headP=.34f*m;b.tilt=.03f*s*m;a.kneeL=a.kneeR=.15f;b.kneeL=b.kneeR=.08f;
    for(int q=-1;q<=1;q+=2){alcanca(pn,A,a,boy,q,pl+u*(-.02f)+r*(q*.24f)+V{0,.80f,0});if(m>0)alcanca(pl,A+PI,b,w,-q,q>0?pn+u*-.10f+r*.06f+V{0,.84f,0}:pn+u*-.06f+r*-.05f+V{0,1.18f,0});else{b.outL=b.outR=.9f;b.shL=b.shR=.35f;b.elL=b.elR=.5f;}}foto(boy,pn,A,a,w,pl,A+PI,b,A);}
  salva("abraco_b",v);v.clear();
  for(int k=0;k<5;k++)for(int g=0;g<4;g++){f yaw=-PI/2+k*PI/4;Pose p;p.outL=p.outR=.2f;p.elL=p.elR=.35f;p.hipL=.05f;p.hipR=-.05f;
    if(g==0){p.shR=1.25f;p.elR=.25f;p.outR=.05f;p.shL=1.05f;p.elL=.45f;p.outL=.05f;p.lean=.08f;}if(g==1){p.shR=2.55f;p.elR=.15f;p.outR=.25f;p.shL=-.2f;p.outL=.35f;p.lean=-.05f;p.headP=-.10f;}if(g==2){p.shR=p.shL=.85f;p.elR=p.elL=1.05f;p.outR=p.outL=.02f;p.headP=.42f;p.lean=.06f;}if(g==3){p.shR=p.shL=.55f;p.elR=p.elL=1.55f;p.outR=p.outL=-.12f;p.headP=.10f;}
    OLHOS.clear();QUAD=true;QR=rotY(-yaw);Scene S;p.headP-=.24f;human(S,{0,0,0},yaw,p,boy);S.seal();f ppm=27*Z;int W=(int)(44*Z)/2*2+4,H=(int)(50*Z)/2*2+4;f cy=.72f,pitch=.74f;gPe=lrintf(H*.5f+cy*cosf(pitch)*ppm);Cam C{{0,cy,0},pitch,ppm,W,H};Opt O;O.pix=true;O.edge=.09f;O.sil=.50f;O.edgeK=.55f;O.aoR=.05f;O.maxd=14;O.ss=5;Img I=render(S,C,O);olhos(I,C);v.push_back(I);}
  salva("garoto_g",v);}
