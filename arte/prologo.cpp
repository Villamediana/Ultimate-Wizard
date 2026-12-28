// Gente das cenas: seu Bento preso, a escolta que leva ele, e quem passa na rua de 1958. Todos de lado, virados para a direita.
// preso: 0-7 anda de mãos amarradas, 8-9 parado, 10-11 vira e grita | escolta: 0-7 marcha de lança em pé, 8-15 marcha segurando a corda, 16-17 parado, 18-19 parado com a corda
// homem58, mulher58, casal58: 0-7 andando
#include "gente.hpp"
int EYE;static f Z=.569f;extern bool PIXT;static int gPe=0;
static V maoDe(f yaw,const Pose&P,const Look&L,int s){M3 Ry=rotY(yaw),Tl=rotX(P.tilt);f H=L.H,th=.235f*H,sh=.235f*H;f a=s<0?P.shL:P.shR,out=s<0?P.outL:P.outR,el=s<0?P.elL:P.elR;auto leg=[&](f x,f y){return th*cosf(x)+sh*cosf(x-y);};f hip=std::max(leg(P.hipL,P.kneeL),leg(P.hipR,P.kneeR))+.03f*H+P.lift;M3 Rl=rotZ(-P.lean),Rt=rotY(P.twist);f tor=.30f*H;
  V sP{0,tor*(L.mant>=0?.76f:.88f),s*(L.mant>=0?.116f:.108f)*H};f up=.155f*H,lo=.15f*H;V d1{sinf(a)*cosf(out),-cosf(a)*cosf(out),s*sinf(out)};V e=sP+d1*up;f a2=a+el;V d2{sinf(a2)*cosf(out*.6f),-cosf(a2)*cosf(out*.6f),s*sinf(out*.5f)};V h=e+d2*lo+d2*((L.bottom==2?.075f:.03f)*H);
  V q=mul(Rl,mul(Rt,h));V w=mul(Tl,V{q.x,q.y+hip,q.z});return mul(Ry,w);}
static void olhos(Img&I,const Cam&C){f sp=sinf(C.pitch),cp=cosf(C.pitch);for(auto&o:OLHOS){f fr=o.n.y*sp+o.n.z*cp;if(fr<.22f)continue;V d=o.p-C.c;int x=floorf(C.w*.5f+d.x*C.ppm),y=floorf(C.h*.5f-(d.y*cp-d.z*sp)*C.ppm);int ok=0;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){int a=x+i,b=y+j;if(a<0||b<0||a>=I.w||b>=I.h)continue;int m=I.mid[b*I.w+a];if(m>=0&&MT[m].pele)ok++;}if(ok<3)continue;
    for(int j=0;j<2;j++){int b=y-1+j;if(x<0||b<0||x>=I.w||b>=I.h)continue;unsigned char*q=&I.d[(b*I.w+x)*9];if(!q[7])continue;V c=MT[o.m].c;q[0]=c.x*255;q[1]=c.y*255;q[2]=c.z*255;q[5]=190;q[6]=MT[o.m].emis>0?255:0;q[7]=255;}}}
static void salva(const char*n,const std::vector<Img>&v){FILE*o=fopen((std::string("bin/")+n+".bin").c_str(),"wb");int h[4]={v[0].w,v[0].h,(int)v.size(),gPe};fwrite(h,4,4,o);for(auto&i:v)fwrite(i.d.data(),1,i.d.size(),o);fclose(o);printf("%s %dx%d x%d pe %d\n",n,h[0],h[1],h[2],gPe);}
int main(){PIXT=true;mt(0,0,PLAIN);EYE=mt(0x180e12,0x180e12,PLAIN);
  int skin=mt(0xe8ac84,0xcc8c60,PLAIN),shade=mt(0x4c3a34,0x342824,PLAIN),shoe=mt(0x54321f,0x341f18,PLAIN),leather=mt(0x7c4826,0x482818,PLAIN),brass=mt(0xf0c058,0xac7c30,METAL),steel=mt(0xacb8c8,0x647088,METAL),wine=mt(0x9c3c40,0x642430),trou=mt(0x645a54,0x443c3a),robeD=mt(0x4c2834,0x301a26),corda=mt(0xd8b878,0xa08048,PLAIN),eyeG=mt(0xffd890,0xffd890,GLOW,1,0,1);
  int robe=mt(0xc8c8c8,0x747474),robeT=mt(0xd8d8d8,0x949494);MT[robe].sw=1;MT[robeT].sw=2;MT[EYE].pr=MT[eyeG].pr=3.2f;MT[robeT].pr=1.7f;MT[leather].pr=MT[steel].pr=1.35f;MT[corda].pr=2.2f;MT[skin].pele=MT[shade].pele=true;
  // o mesmo Bento do jogo (elenco.cpp): relojoeiro, de bigode e avental
  int linen=mt(0xe8d8b0,0xbca074);Look b;b.H=1.66f;b.headS=1.74f;b.fat=1.36f;b.skin=skin;b.hair=b.bigode=mt(0xf0e8dc,0xb4aca0,HAIR);b.hairT=9;b.top=mt(0x4c6c74,0x344c54);b.sleeve=linen;b.legs=trou;b.shoe=shoe;b.belt=leather;b.apron=mt(0xa8703c,0x744824,PLAIN);b.pouch=leather;
  Look s;s.headS=1.66f;s.fat=1.36f;s.skin=skin;s.top=steel;s.sleeve=wine;s.legs=trou;s.shoe=shoe;s.belt=leather;s.hatT=7;s.hatM=steel;s.trim=brass;s.spear=steel;s.staff=-1;s.shield=wine;s.hairT=0;Look sc=s;sc.shield=-1;
  std::vector<Img> v;const f PI=3.14159265f;
  auto foto=[&](const Look&L,Pose p,f yaw,int W,int H,int modo,const Look*L2=nullptr,Pose p2={}){OLHOS.clear();QUAD=true;QR=rotY(-yaw);Scene S;p.headP-=.22f;V o2{.0f,0,-.46f};human(S,L2?V{0,0,.30f}:V{0,0,0},yaw,p,L);if(L2){p2.headP-=.22f;human(S,o2+V{.10f,0,0},yaw,p2,*L2);}
    if(modo==1){V a=maoDe(yaw,p,L,-1),c=maoDe(yaw,p,L,1),m=(a+c)*.5f;QUAD=false;S.open();S.cap(a+(m-a)*.2f,c+(m-c)*.2f,.052f,.052f,corda,0);S.open();S.cap(m,m+V{-.02f,-.22f,.02f},.026f,.022f,corda,0);QUAD=true;}
    S.seal();f ppm=27*Z,cy=.72f,pitch=.74f;gPe=lrintf(H*.5f+cy*cosf(pitch)*ppm);Cam C{{0,cy,0},pitch,ppm,W,H};Opt O;O.pix=true;O.edge=.09f;O.sil=.50f;O.edgeK=.55f;O.aoR=.05f;O.maxd=14;O.ss=5;Img I=render(S,C,O);olhos(I,C);v.push_back(I);};
  auto amarra=[&](Pose&p){p.shL=.62f;p.shR=.62f;p.elL=.95f;p.elR=.95f;p.outL=p.outR=-.30f;};
  for(int i=0;i<8;i++){f u=i/8.f,q=sinf(u*2*PI),c=cosf(u*2*PI);Pose p=walk(u,.36f);p.lean=.17f;p.headP=.20f+.05f*c;amarra(p);p.shL+=.05f*q;p.shR+=.05f*q;p.twist=.06f*q;p.sway=-.30f+.35f*c;p.lift=.018f*fabsf(q);p.tilt=.035f*q;foto(b,p,0,44,42,1);}
  for(int i=0;i<2;i++){Pose p;amarra(p);p.lean=.12f;p.headP=.10f;p.lift=-.012f*i;p.hipL=.06f;p.hipR=-.06f;foto(b,p,0,44,42,1);}
  for(int i=0;i<2;i++){Pose p;amarra(p);p.lean=.10f+.08f*i;p.headP=-.16f-.06f*i;p.headY=0;p.twist=.10f;p.hipL=.18f;p.hipR=-.14f;p.sway=.3f;p.shL=p.shR=.80f;foto(b,p,-PI/2+.55f,44,42,1);}
  salva("preso",v);v.clear();
  auto marcha=[&](int i,bool cd){f u=i/8.f,q=sinf(u*2*PI);Pose p=walk(u,.44f);p.lean=.07f;p.twist=.08f*q;p.lift=.022f*fabsf(q);p.shR=.50f+.06f*q;p.elR=1.35f;p.outR=.30f;if(cd){p.shL=1.02f+.05f*q;p.elL=.30f;p.outL=.02f;}else{p.shL=.30f-.30f*q;p.elL=.95f;p.outL=.35f;}return p;};
  for(int i=0;i<8;i++)foto(s,marcha(i,false),0,46,52,0);for(int i=0;i<8;i++)foto(sc,marcha(i,true),0,46,52,0);
  for(int k=0;k<2;k++)for(int i=0;i<2;i++){Pose p;p.lean=.04f;p.lift=-.010f*i;p.hipL=.05f;p.hipR=-.05f;p.shR=.50f;p.elR=1.35f;p.outR=.30f;if(k){p.shL=1.02f;p.elL=.30f;p.outL=.02f;}else{p.shL=.35f;p.elL=.95f;p.outL=.35f;}foto(k?sc:s,p,0,46,52,0);}
  salva("escolta",v);v.clear();
  // 1958: chapéu e sobretudo, vestido rodado e lenço, e um casal de braço dado
  int terno=mt(0x5c6480,0x3c4460),sobre=mt(0x9c7c5c,0x6c5440),chap=mt(0x4c4050,0x342c3a),fita=mt(0xc84850,0x8c3038),vest=mt(0xd85868,0x9c3448),bolinha=mt(0xf4e4c8,0xc8b090),lenco=mt(0xf0c868,0xb88c3c),hcast=mt(0x5c3a28,0x3c241a,HAIR),hloiro=mt(0xd4a450,0x94682c,HAIR),preto=mt(0x342c34,0x201a24,PLAIN),azul=mt(0x5c94c0,0x386890);
  Look h;h.H=1.76f;h.headS=1.62f;h.fat=1.28f;h.skin=skin;h.hair=hcast;h.hairT=4;h.top=h.sleeve=sobre;h.legs=terno;h.shoe=preto;h.belt=chap;h.trim=fita;h.hatT=6;h.hatM=chap;h.brilho=-1;Look h2=h;h2.top=h2.sleeve=terno;h2.legs=chap;h2.hatM=sobre;
  Look m;m.H=1.64f;m.headS=1.66f;m.fat=1.16f;m.skin=skin;m.hair=hloiro;m.hairT=2;m.top=vest;m.sleeve=skin;m.trim=bolinha;m.legs=vest;m.shoe=preto;m.bottom=1;m.belt=bolinha;m.brilho=-1;m.barra=1.16f;Look m2=m;m2.hatT=4;m2.hatM=lenco;m2.top=azul;m2.legs=azul;m2.sleeve=azul;m2.barra=.92f;
  auto passo=[&](int i,f A){Pose p=walk(i/8.f,A);p.lean=.07f;p.outL=p.outR=.16f;return p;};
  for(int i=0;i<8;i++){Pose p=passo(i,.46f);p.shR=.35f;p.elR=1.0f;foto(h,p,0,40,42,0);}salva("homem58",v);v.clear();for(int i=0;i<8;i++){Pose p=passo(i,.34f);p.shL=.35f;p.elL=1.1f;foto(m2,p,0,40,42,0);}salva("mulher58",v);v.clear();
  for(int i=0;i<8;i++){Pose p=passo(i,.40f),q=passo((i+4)&7,.34f);p.shR=.30f;p.elR=1.2f;p.outR=.3f;q.shL=.5f;q.elL=1.2f;q.outL=.3f;foto(m,q,0,46,46,0,&h2,p);}salva("casal58",v);}
