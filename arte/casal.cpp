// O casal dançando: os dois na mesma cena, com as mãos se tocando de verdade.
// quadros: 0-23 valsa (uma volta inteira), 24-27 mãos dadas parados, 28-43 rodopio dela debaixo do braço dele, 44-47 inclinada
#include "gente.hpp"
int EYE;static f Z=.569f;extern bool PIXT;static int gPe=0;
static V gira(f y,V p){return mul(rotY(y),p);}
// ponta da mão no mundo, com as mesmas contas do corpo em gente.hpp
static V mao(V pos,f yaw,const Pose&P,const Look&L,int s,f a,f out,f el){M3 Ry=rotY(yaw),Tl=rotX(P.tilt);f H=L.H,th=.235f*H,sh=.235f*H;auto leg=[&](f x,f y){return th*cosf(x)+sh*cosf(x-y);};f hip=std::max(leg(P.hipL,P.kneeL),leg(P.hipR,P.kneeR))+.03f*H+P.lift;M3 Rl=rotZ(-P.lean),Rt=rotY(P.twist);f tor=.30f*H;
  V sP{0,tor*(L.mant>=0?.76f:.88f),s*(L.mant>=0?.116f:.108f)*H};f up=.155f*H,lo=.15f*H;V d1{sinf(a)*cosf(out),-cosf(a)*cosf(out),s*sinf(out)};V e=sP+d1*up;f a2=a+el;V d2{sinf(a2)*cosf(out*.6f),-cosf(a2)*cosf(out*.6f),s*sinf(out*.5f)};V h=e+d2*lo+d2*((L.bottom==2?.075f:.03f)*H);
  V q=mul(Rl,mul(Rt,h));V w=mul(Tl,V{q.x,q.y+hip,q.z});return pos+mul(Ry,w);}
// acha ombro, abertura e cotovelo que levam a mão até o ponto
static void alcanca(V pos,f yaw,Pose&P,const Look&L,int s,V T){f b=1e9,A=0,O=0,E=.3f;auto t=[&](f a,f o,f e){V h=mao(pos,yaw,P,L,s,a,o,e)-T;f d=dot(h,h)+.0006f*(e*e)+.0004f*o*o;if(d<b){b=d;A=a;O=o;E=e;}};
  for(f a=-1.2f;a<=3.1f;a+=.2f)for(f o=-.5f;o<=1.5f;o+=.2f)for(f e=0;e<=2.2f;e+=.25f)t(a,o,e);for(f p=.1f;p>.008f;p*=.6f){f a=A,o=O,e=E;for(int i=-2;i<=2;i++)for(int j=-2;j<=2;j++)for(int k=-2;k<=2;k++){f z=e+k*p;if(z<0)z=0;t(a+i*p,o+j*p,z);}}
  if(s<0){P.shL=A;P.outL=O;P.elL=E;}else{P.shR=A;P.outR=O;P.elR=E;}}
static void olhos(Img&I,const Cam&C){f sp=sinf(C.pitch),cp=cosf(C.pitch);for(auto&o:OLHOS){f fr=o.n.y*sp+o.n.z*cp;if(fr<.22f)continue;V d=o.p-C.c;int x=floorf(C.w*.5f+d.x*C.ppm),y=floorf(C.h*.5f-(d.y*cp-d.z*sp)*C.ppm);int ok=0;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){int a=x+i,b=y+j;if(a<0||b<0||a>=I.w||b>=I.h)continue;int m=I.mid[b*I.w+a];if(m>=0&&MT[m].pele)ok++;}if(ok<3)continue;
    for(int j=0;j<2;j++){int b=y-1+j;if(x<0||b<0||x>=I.w||b>=I.h)continue;unsigned char*q=&I.d[(b*I.w+x)*9];if(!q[7])continue;V c=MT[o.m].c;q[0]=c.x*255;q[1]=c.y*255;q[2]=c.z*255;q[5]=190;q[6]=0;q[7]=255;}}}
int main(){PIXT=true;mt(0,0,PLAIN);EYE=mt(0x180e12,0x180e12,PLAIN);
  int skin=mt(0xe8ac84,0xcc8c60,PLAIN),hbrown=mt(0x74462a,0x40241a,HAIR),hblack=mt(0x342830,0x1c141c,HAIR),shoe=mt(0x54321f,0x341f18,PLAIN),leather=mt(0x7c4826,0x482818,PLAIN);MT[skin].pele=true;
  int robe=mt(0xc8c8c8,0x747474),robeT=mt(0xd8d8d8,0x949494);MT[robe].sw=1;MT[robeT].sw=2;MT[EYE].pr=3.2f;MT[robeT].pr=1.7f;MT[leather].pr=1.35f;
  Look n;n.H=1.84f;n.headS=1.62f;n.fat=1.38f;n.skin=skin;n.hair=hbrown;n.hairT=2;n.top=n.sleeve=robe;n.trim=robeT;n.legs=robe;n.shoe=shoe;n.bottom=2;n.belt=leather;n.mant=robe;n.brilho=-1;
  Look l;l.H=1.68f;l.headS=1.68f;l.fat=1.16f;l.skin=skin;l.hair=hblack;l.hairT=2;l.top=l.sleeve=mt(0xc8443c,0x8c2430);l.trim=mt(0xf0d890,0xb89850);l.legs=mt(0x3c4460,0x262a40);l.shoe=shoe;l.hatT=3;l.hatM=mt(0x3c4460,0x262a40);l.echarpe=mt(0xf4c850,0xb88428,PLAIN);l.belt=leather;l.brilho=-1;
  std::vector<Img> v;const f PI=3.14159265f;
  auto foto=[&](V pn,f yn,Pose a,V pl,f yl,Pose b,f giro){OLHOS.clear();QUAD=true;QR=rotY(-giro);Scene S;a.headP-=.20f;b.headP-=.20f;human(S,pn,yn,a,n);human(S,pl,yl,b,l);S.seal();f ppm=25*Z,cy=.72f,pitch=.74f;int w=64,h=50;gPe=lrintf(h*.5f+cy*cosf(pitch)*ppm);Cam C{{0,cy,0},pitch,ppm,w,h};Opt O;O.pix=true;O.edge=.09f;O.sil=.50f;O.edgeK=.55f;O.aoR=.05f;O.maxd=14;O.ss=5;Img I=render(S,C,O);olhos(I,C);v.push_back(I);};
  // valsa: posição fechada; mão com mão de um lado, a outra dele nas costas dela e a dela no ombro dele
  for(int i=0;i<24;i++){f A=-PI/2+i/24.f*2*PI,ph=i/4.f*2*PI/2;f s=sinf(ph),c=cosf(ph);V u=gira(A,{1,0,0}),r=gira(A,{0,0,1});f d=.80f;V pn=u*(-d*.5f),pl=u*(d*.5f);f sobe=.035f*fabsf(s);
    Pose a;a.lean=.05f;a.sway=.9f*c;a.twist=.10f*s;a.hipL=.30f*s;a.hipR=-.30f*s;a.kneeL=.2f+.15f*c;a.kneeR=.2f-.15f*c;a.lift=sobe;a.tilt=.05f*s;Pose b;b.lean=.04f;b.sway=-.9f*c;b.twist=-.10f*s;b.hipL=.34f*s;b.hipR=-.34f*s;b.kneeL=.25f+.2f*c;b.kneeR=.25f-.2f*c;b.lift=sobe;b.tilt=-.05f*s;
    V T=r*(-.60f)+V{0,1.12f+.05f*s,0};alcanca(pn,A,a,n,-1,T);alcanca(pl,A+PI,b,l,1,T);alcanca(pn,A,a,n,1,pl+u*(-.05f)+r*.20f+V{0,.86f,0});alcanca(pl,A+PI,b,l,-1,pn+u*.12f+r*.24f+V{0,1.16f,0});a.headY=0;foto(pn,A,a,pl,A+PI,b,A);}
  // parados de mãos dadas, um olhando para o outro, balançando de leve. ele à esquerda, ela à direita
  for(int i=0;i<4;i++){f s=sinf(i*PI/2),A=-.35f;V u=gira(A,{1,0,0}),r=gira(A,{0,0,1});V pn=u*-.52f,pl=u*.52f;Pose a,b;a.sway=.4f*s;b.sway=-.4f*s;a.tilt=.035f*s;b.tilt=-.035f*s;a.kneeL=a.kneeR=b.kneeL=b.kneeR=.12f;for(int k=-1;k<=1;k+=2){V T=r*(k*.22f)+V{0,.84f+.03f*s*k,0};alcanca(pn,A,a,n,k,T);alcanca(pl,A+PI,b,l,-k,T);}foto(pn,A,a,pl,A+PI,b,A);}
  // rodopio: ele de braço erguido, ela dá duas voltas por baixo
  for(int i=0;i<16;i++){f A=-.35f,k=i/16.f,y=A+PI+k*4*PI,s=sinf(k*8*PI);V u=gira(A,{1,0,0}),r=gira(A,{0,0,1});V pn=u*-.44f,pl=u*.36f;Pose a,b;a.lean=.04f;a.sway=.35f*s;a.kneeL=a.kneeR=.12f;b.lift=.05f;b.sway=.8f;b.hipL=.22f*s;b.hipR=-.22f*s;b.kneeL=.35f;b.kneeR=.15f;V T=pl+u*(-.20f)+r*.14f+V{0,1.70f,0};alcanca(pn,A,a,n,-1,T);alcanca(pl,y,b,l,1,T);a.shR=.3f;a.outR=.55f;a.elR=.5f;b.shL=.2f;b.outL=1.05f;b.elL=.25f;foto(pn,A,a,pl,y,b,A);}
  // inclinada: ela se deita no braço dele
  for(int i=0;i<4;i++){f k=(i+1)/4.f,A=-.35f;V u=gira(A,{1,0,0}),r=gira(A,{0,0,1});V pn=u*-.44f,pl=u*(.34f);Pose a,b;a.lean=.10f+.34f*k;a.kneeL=.2f+.3f*k;a.hipL=.25f*k;a.kneeR=.2f;b.lean=-.12f-.62f*k;b.headP=-.25f*k;b.kneeL=.3f+.5f*k;b.hipL=.35f*k;b.kneeR=.15f;b.hipR=-.05f;V C=pl+u*(.10f+.30f*k)+V{0,.98f-.12f*k,0};alcanca(pn,A,a,n,1,C+r*.10f);alcanca(pl,A+PI,b,l,-1,pn+u*.16f+r*.22f+V{0,1.12f-.05f*k,0});V T=u*(.05f+.15f*k)+r*-.46f+V{0,1.08f,0};alcanca(pn,A,a,n,-1,T);alcanca(pl,A+PI,b,l,1,T);foto(pn,A,a,pl,A+PI,b,A);}
  FILE*o=fopen("bin/casal.bin","wb");int h[4]={v[0].w,v[0].h,(int)v.size(),gPe};fwrite(h,4,4,o);for(auto&i:v)fwrite(i.d.data(),1,i.d.size(),o);fclose(o);printf("casal %dx%d x%d pe %d\n",h[0],h[1],h[2],gPe);}
