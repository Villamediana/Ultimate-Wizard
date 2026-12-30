// Bonecos: gente, magos, cavalo e carroça, montados por juntas.
#pragma once
#include "sdf.hpp"
inline V C3(int h){return{((h>>16)&255)/255.f,((h>>8)&255)/255.f,(h&255)/255.f};}
inline int mt(int a,int b,int tex=CLOTH,f sc=1,f bump=0,f emis=0){Mat m;m.c=C3(a);m.c2=C3(b);m.tex=tex;m.sc=sc;m.bump=bump;m.emis=emis;MT.push_back(m);return MT.size()-1;}
struct Pose{f lean=0,twist=0,headP=0,headY=0,hipL=0,kneeL=.08f,hipR=0,kneeR=.08f,shL=0,outL=.12f,elL=.25f,shR=0,outR=.12f,elR=.25f,sway=0,lift=0,sit=0,tilt=0,abre=0,solto=0;};/* solto: caindo, o manto acompanha as coxas e as canelas aparecem */
struct Look{f H=1.75f,headS=1.12f,fat=1;int skin=0,hair=0,top=0,sleeve=0,legs=0,shoe=0,hatM=0,belt=0,trim=0;int hairT=1,hatT=0,bottom=0,cloak=-1,apron=-1,beard=-1,staff=-1,gem=-1,carry=0,carryM=0,sword=-1,eye=-1,mant=-1,tab=-1,pouch=-1,spear=-1,shield=-1,torch=-1,brilho=-1;f olho=1;int pad=-1,echarpe=-1,bracel=-1,bota=-1;int pa=-1,malho=-1,patas=-1,roda=-1,halo=-1,sino=-1;/* dos chefes do Cooperativo: pá, malho, patas de aranha nas costas, roda de relógio, halo de sol (haloT 1) ou de lua (2), sino no lugar da cabeça */int haloT=1;int asa=-1;/* asas nas costas */f barra=1,mangaW=1;int penas=-1,pelo=-1,canela=-1,bigode=-1;};
extern int EYE;
struct Olho{V p,n;int m;};inline std::vector<Olho> OLHOS; // onde ficam os olhos, para carimbar em pixel exato
// frente do boneco = +x; yaw gira no eixo y
inline void human(Scene&S,V pos,f yaw,const Pose&P,const Look&L){
  M3 Ry=rotY(yaw),Tl=rotX(P.tilt);f H=L.H;f th=.235f*H,sh=.235f*H;
  auto leg=[&](f a,f b){return th*cosf(a)+sh*cosf(a-b);};
  f hip=P.sit?.5f*H*.5f:std::max(leg(P.hipL,P.kneeL),leg(P.hipR,P.kneeR))+.03f*H;hip+=P.lift;
  M3 Rl=rotZ(-P.lean);M3 Rt=rotY(P.twist);
  auto W=[&](V p){p=mul(Tl,p);return pos+mul(Ry,p);};
  auto U=[&](V p){V q=mul(Rl,mul(Rt,p));return W({q.x,q.y+hip,q.z});}; // tronco, origem no quadril
  M3 RY=mm(rotY(0),M3{});RY=M3{{Ry.a.x,Ry.b.x,Ry.c.x},{Ry.a.y,Ry.b.y,Ry.c.y},{Ry.a.z,Ry.b.z,Ry.c.z}}; // inversa
  auto inv=[&](M3 A){return M3{{A.a.x,A.b.x,A.c.x},{A.a.y,A.b.y,A.c.y},{A.a.z,A.b.z,A.c.z}};};
  M3 Wt=inv(mm(mm(Ry,Tl),mm(Rl,Rt)));M3 Wb=inv(mm(Ry,Tl));
  f F=L.fat;f tor=.30f*H;
  // pernas
  S.open();
  for(int s=-1;s<=1;s+=2){f a=s<0?P.hipL:P.hipR,b=s<0?P.kneeL:P.kneeR;f lz=L.bottom==0?.072f:.052f;V h{0,hip,s*lz*H};V k=h+V{sinf(a)*th,-cosf(a)*th,s*(.004f+P.abre*.5f)*H};V ft=k+V{sinf(a-b)*sh,-cosf(a-b)*sh,s*P.abre*.5f*H};
    int lm=L.bottom==0?L.legs:L.legs;S.cap(W(h),W(k),.052f*H*F,.038f*H,lm,.02f);S.cap(W(k),W(ft),.038f*H,.028f*H,L.canela>=0?L.canela:lm,.02f);
    f fa=a-b;V toe=ft+V{cosf(fa)*.055f*H,sinf(fa)*.055f*H*.6f,0};S.cap(W(ft+V{-.012f*H,.004f*H,0}),W(toe),.032f*H,.026f*H,L.shoe,0);S.cap(W(ft+V{0,.05f*H,0}),W(ft),.036f*H,.034f*H,L.shoe,0);if(L.bota>=0){S.cap(W(ft+V{0,.10f*H,0}),W(ft),.056f*H,.058f*H,L.bota,0);S.cap(W(ft+V{-.012f*H,.012f*H,0}),W(toe),.050f*H,.044f*H,L.bota,0);}}
  // tronco
  S.open();
  S.cap(U({0,.02f*H,0}),U({.005f*H,tor*.72f,0}),.082f*H*F,.088f*H*F,L.top,.05f);
  S.cap(U({0,tor*.86f,-.085f*H}),U({0,tor*.86f,.085f*H}),.052f*H,.052f*H,L.top,.05f);
  if(L.bottom==0){ // túnica curta
    S.con(U({0,-.055f*H,0}),.085f*H,.125f*H*F,.086f*H*F,L.top,.01f,.03f,Wt);}
  else if(P.solto>0){V h{0,hip,0},c{0,0,0};f co=P.solto*th;
    for(int s=-1;s<=1;s+=2){f a=s<0?P.hipL:P.hipR;V q{0,hip,s*.052f*H},k=q+V{sinf(a)*co,-cosf(a)*co,s*(.004f+P.abre*.5f)*H*P.solto};c=c+k*.5f;S.cap(W(q),W(k),.080f*H*F,.082f*H,L.top,.07f);}
    V d=norm(W(c)-W(h));f l=len(c-h);S.con(W(h+(c-h)*.62f),l*.40f,.098f*H*F,.112f*H*F,L.top,.03f,.03f,alignY(d));S.open();S.con(W(c),.012f*H,.132f*H*F,.134f*H*F,L.trim?L.trim:L.top,.004f,0,alignY(d));}
  else { // vestido / manto até o chão, com o movimento das pernas
    f bl=hip-.035f*H;V bot{P.sway*.10f*H-P.lean*.1f,-bl,0};V mid{P.sway*.03f*H,-bl*.45f,0};
    auto B=[&](V p){return W({p.x,p.y+hip,p.z});};
    f w0=(L.bottom==2?.155f:.150f)*L.barra;S.cap(B({0,.0f,0}),B(mid),.085f*H*F,.112f*H*F,L.top,.05f);S.cap(B(mid),B(bot+V{0,.10f*H,0}),.112f*H*F,w0*H*F*.93f,L.top,.05f);
    S.con(B(bot+V{0,.075f*H,0}),.045f*H,w0*H*F*1.03f,w0*H*F*.93f,L.top,.006f,.012f,Wb);S.open();S.con(B(bot+V{0,.018f*H,0}),.012f*H,w0*H*F*1.08f,w0*H*F*1.05f,L.trim?L.trim:L.top,.004f,0,Wb);S.open();S.sph(U({0,.1f*H,0}),.05f*H,L.top);
    for(int s=-1;s<=1;s+=2){f a=s<0?P.hipL:P.hipR,b=s<0?P.kneeL:P.kneeR;V h{0,hip,s*.052f*H};V k=h+V{sinf(a)*th*1.05f,-cosf(a)*th,0};V ft=k+V{sinf(a-b)*sh*.8f,-cosf(a-b)*sh*.8f,0};S.cap(W(h),W(k),.07f*H,.066f*H,L.top,.06f);S.cap(W(k),W(ft),.066f*H,.075f*H,L.top,.06f);}
  }
  if(L.belt){S.open();S.con(U({0,.045f*H,0}),.013f*H,.092f*H*F,.092f*H*F,L.belt,.008f,0,Wt);S.box(U({.095f*H*F,.045f*H,0}),{.012f*H,.02f*H,.02f*H},L.trim?L.trim:L.belt,0,0,Wt);}
  if(L.apron>=0&&L.bottom==0){/* avental de trabalho: peito, cintura e a aba por cima da túnica curta */S.open();S.box(U({.092f*H*F,.13f*H,0}),{.016f*H,.095f*H,.070f*H},L.apron,.010f,0,Wt);S.box(U({.118f*H*F,-.055f*H,0}),{.016f*H,.095f*H,.092f*H},L.apron,.012f,0,Wt);}
  else if(L.apron>=0){S.open();S.box(U({.082f*H*F,-.05f*H,0}),{.022f*H,.17f*H,.075f*H},L.apron,.015f,0,Wt);S.box(U({.080f*H*F,.16f*H,0}),{.02f*H,.06f*H,.05f*H},L.apron,.012f,0,Wt);}
  if(L.mant>=0){S.open();S.con(U({-.005f*H,tor*.87f,0}),.066f*H,.178f*H*F,.088f*H,L.mant,.014f,.02f,Wt);if(L.trim){S.open();S.con(U({-.005f*H,tor*.87f-.066f*H,0}),.009f*H,.190f*H*F,.186f*H*F,L.trim,.004f,0,Wt);}S.open();S.sph(U({.088f*H,tor*.93f,0}),.020f*H,L.trim?L.trim:L.mant);}
  if(L.tab>=0&&P.solto<=0){S.open();f bl=hip-.035f*H;auto B=[&](V p){return W({p.x,p.y+hip,p.z});};V a=U({.088f*H*F,.10f*H,0}),b=B({.105f*H*F+P.sway*.03f*H,-bl*.42f,0}),c=B({.150f*H*F+P.sway*.09f*H,-bl*.90f,0});for(int k=-1;k<=1;k++){V o=mul(Ry,V{0,0,k*.022f*H});S.cap(a+o,b+o,.018f*H,.020f*H,L.tab,.01f);S.cap(b+o,c+o,.020f*H,.022f*H,L.tab,.01f);}}
  if(L.pad>=0){for(int k=-1;k<=1;k+=2){S.open();S.box(U({0,tor*.86f,k*.205f*H}),{.095f*H,.060f*H,.082f*H},L.pad,.008f,0,Wt);S.open();S.box(U({0,tor*.86f+.075f*H,k*.225f*H}),{.055f*H,.028f*H,.045f*H},L.pad,.006f,0,Wt);}}
  if(L.echarpe>=0){S.open();S.con(U({0,tor*.99f,0}),.030f*H,.100f*H,.092f*H,L.echarpe,.01f,0,Wt);f v=P.sway;for(int k=-1;k<=1;k+=2){S.open();V a0=U({-.08f*H,tor*.97f,k*.04f*H}),a1=U({-.21f*H,tor*(.92f+.10f*v*k),k*.09f*H}),a2=U({-.36f*H,tor*(.86f-.22f*v*k),k*.06f*H+.05f*H*v});S.cap(a0,a1,.034f*H,.036f*H,L.echarpe,.02f);S.cap(a1,a2,.036f*H,.022f*H,L.echarpe,.02f);}}
  if(L.pouch>=0){S.open();S.ell(U({.03f*H,-.01f*H,.105f*H*F}),{.034f*H,.040f*H,.026f*H},L.pouch,.01f,Wt);S.open();S.cap(U({.03f*H,.028f*H,.112f*H*F}),U({.055f*H,.0f,.112f*H*F}),.010f*H,.008f*H,L.belt?L.belt:L.pouch,0);}
  // braços
  auto arm=[&](int s,f a,f out,f el){V sP{0,tor*(L.mant>=0?.76f:.88f),s*(L.mant>=0?.116f:.108f)*H};f up=.155f*H,lo=.15f*H;V d1{sinf(a)*cosf(out),-cosf(a)*cosf(out),s*sinf(out)};V e=sP+d1*up;f a2=a+el;V d2{sinf(a2)*cosf(out*.6f),-cosf(a2)*cosf(out*.6f),s*sinf(out*.5f)};V hnd=e+d2*lo;
    S.open();bool wide=L.bottom==2;S.cap(U(sP),U(e),.045f*H,wide?.05f*H:.034f*H,L.sleeve,.02f);S.cap(U(e),U(hnd-d2*(.02f*H)),wide?.046f*H:.034f*H,(wide?.07f:.028f)*L.mangaW*H,L.sleeve,.02f);
    V wd=norm(U(hnd)-U(e));f xo=wide?.075f*H:.03f*H;if(wide&&L.trim){S.open();S.con(U(hnd+d2*(.026f*H)),.012f*H,.060f*H,.064f*H,L.trim,.004f,0,alignY(wd));}
    if(L.bracel>=0){S.open();S.con(U(hnd-d2*(.030f*H)),.034f*H,.050f*H,.054f*H,L.bracel,.004f,0,alignY(wd));}
    S.open();S.sph(U(hnd+d2*xo),(L.pad>=0?.060f:.046f)*H,L.skin,0);S.cap(U(hnd-d2*(.03f*H)),U(hnd+d2*(xo-.01f*H)),.022f*H,.024f*H,L.skin,.01f);
    return hnd+d2*xo;};
  V hl=arm(-1,P.shL,P.outL,P.elL),hr=arm(1,P.shR,P.outR,P.elR);
  // cabeça
  f R=.078f*H*L.headS;V hc{.012f*H,tor+.045f*H+R*.92f,0};M3 Rh=mm(rotY(P.headY),rotZ(-P.headP));V nk{0,tor*.98f,0};
  auto Hd=[&](V p){return U(hc+mul(Rh,p));};M3 Wh=inv(mm(mm(mm(Ry,Tl),mm(Rl,Rt)),Rh));
  S.open();S.cap(U({0,tor*.8f,0}),U(nk+V{0,.03f*H,0}),.036f*H,.034f*H,L.skin,.02f);S.ell(Hd({0,0,0}),{R*.94f,R*1.05f,R*.88f},L.skin,.02f,Wh);S.sph(Hd({R*.22f,-R*.55f,0}),R*.58f,L.skin,.05f);S.sph(Hd({R*.98f,-R*.08f,0}),R*.17f,L.skin,.03f);
  if(L.hatT!=8){S.sph(Hd({0,-R*.05f,R*.9f}),R*.2f,L.skin,.01f);S.sph(Hd({0,-R*.05f,-R*.9f}),R*.2f,L.skin,.01f);}
  int ey=L.eye>=0?L.eye:EYE;if(false)for(int k=-1;k<=1;k+=2){S.open();S.ell(Hd({R*.88f,R*.06f,k*R*.36f}),{R*.10f*L.olho,R*.24f*L.olho,R*.15f*L.olho},ey,0,Wh);}
  for(int k=-1;k<=1;k+=2){V a=Hd({R*.96f,R*.04f,k*R*.40f}),b=Hd({R*1.96f,R*.04f,k*R*.40f});OLHOS.push_back({a,norm(b-a),ey});}
  if(false&&L.brilho>=0){S.open();for(int k=-1;k<=1;k+=2)S.sph(Hd({R*.98f,R*.15f,k*R*.36f-R*.05f}),R*.062f,L.brilho);}
  if(L.eye>=0&&L.beard>=0){S.open();for(int k=-1;k<=1;k+=2)S.cap(Hd({R*.86f,R*.46f,k*R*.62f}),Hd({R*1.02f,R*.24f,k*R*.13f}),R*.10f,R*.13f,L.beard,.0f);}
  if(L.bigode>=0){S.open();for(int k=-1;k<=1;k+=2)S.ell(Hd({R*.93f,-R*.36f,k*R*.24f}),{R*.16f,R*.15f,R*.32f},L.bigode,.015f,Wh);}
  if(L.beard>=0){S.open();S.cap(Hd({R*.45f,-R*.5f,0}),Hd({R*.55f,-R*1.5f,0}),R*.55f,R*.16f,L.beard,.02f).disp=.01f;S.ell(Hd({R*.86f,-R*.32f,0}),{R*.2f,R*.13f,R*.42f},L.beard,.02f,Wh);}
  if(L.hairT){S.open();auto hs=[&](f x,f y,f z,f r){Pr&p=S.sph(Hd({R*x,R*y,R*z}),R*r,L.hair,.02f);p.disp=.007f*H;p.dsc=22/H;};
    if(L.hairT==1){hs(-.18f,.35f,0,.98f);hs(.35f,.72f,.3f,.48f);hs(.42f,.70f,-.28f,.46f);hs(-.45f,-.05f,.35f,.62f);hs(-.45f,-.05f,-.35f,.62f);hs(.1f,.95f,.1f,.4f);hs(.66f,.62f,.02f,.3f);hs(-.75f,.1f,0,.45f);hs(-.2f,1.05f,-.25f,.3f);}
    if(L.hairT==2){hs(-.2f,.32f,0,.98f);hs(-.45f,-.4f,.4f,.66f);hs(-.45f,-.4f,-.4f,.66f);hs(-.5f,-1.1f,.25f,.55f);hs(-.5f,-1.1f,-.25f,.55f);hs(-.55f,-1.7f,0,.5f);hs(.4f,.72f,.25f,.4f);hs(.4f,.72f,-.25f,.4f);}
    if(L.hairT==3){hs(-.2f,.32f,0,.98f);hs(-.95f,.55f,0,.5f);hs(.4f,.72f,.25f,.4f);hs(.4f,.72f,-.25f,.4f);}
    if(L.hairT==5){hs(-.2f,.32f,0,.98f);hs(.4f,.72f,.25f,.4f);hs(.4f,.72f,-.25f,.4f);for(int s=-1;s<=1;s+=2){hs(-.25f,.62f,s*1.05f,.56f);hs(-.45f,.35f,s*1.30f,.40f);}} // dois coques
    if(L.hairT==6){hs(-.2f,.32f,0,.98f);hs(.42f,.70f,.28f,.42f);hs(.42f,.70f,-.28f,.42f);for(int s=-1;s<=1;s+=2)for(int i=0;i<5;i++)hs(-.15f+.05f*i,-.10f-.36f*i,s*(.92f+.05f*i),.36f-.035f*i);} // tranças
    if(L.hairT==7){hs(-.15f,.42f,0,1.02f);for(int i=0;i<9;i++){f a=i*.698f;hs(-.10f+.72f*cosf(a),.66f,.78f*sinf(a),.40f);}for(int i=0;i<5;i++){f a=i*1.2566f;hs(-.10f+.42f*cosf(a),1.12f,.42f*sinf(a),.40f);}hs(-.75f,.1f,.4f,.42f);hs(-.75f,.1f,-.4f,.42f);} // crespo curto
    if(L.hairT==8){hs(-.18f,.36f,0,1.0f);for(int i=-2;i<=2;i++)hs(.62f,.52f,i*.27f,.30f);hs(-.40f,-.10f,.55f,.60f);hs(-.40f,-.10f,-.55f,.60f);hs(-.70f,-.05f,0,.55f);} // liso de franja
    if(L.hairT==9){for(int s=-1;s<=1;s+=2){hs(-.10f,-.02f,s*.86f,.40f);hs(-.38f,.02f,s*.74f,.46f);hs(-.62f,-.05f,s*.40f,.50f);}hs(-.78f,-.05f,0,.48f);} // careca com tufos dos lados
    if(L.hairT==4){hs(-.35f,0,.4f,.55f);hs(-.35f,0,-.4f,.55f);hs(-.6f,.1f,0,.55f);}}
  if(L.hatT==1){ // chapéu de mago
    S.open();S.con(Hd({-.05f*R,R*.52f,0}),R*.05f,R*1.75f,R*1.6f,L.hatM,R*.05f,.02f,Wh);S.cap(Hd({-.05f*R,R*.7f,0}),Hd({-.25f*R,R*1.7f,0}),R*.92f,R*.55f,L.hatM,.03f);S.cap(Hd({-.25f*R,R*1.7f,0}),Hd({-.85f*R,R*2.5f,0}),R*.55f,R*.26f,L.hatM,.03f);S.cap(Hd({-.85f*R,R*2.5f,0}),Hd({-1.6f*R,R*2.55f,0}),R*.26f,R*.07f,L.hatM,.02f);
    if(L.trim){S.open();S.con(Hd({-.07f*R,R*.80f,0}),R*.13f,R*.97f,R*.94f,L.trim,R*.03f,0,Wh);}}
  if(L.hatT==2){S.open();S.con(Hd({0,R*.5f,0}),R*.05f,R*1.7f,R*1.55f,L.hatM,R*.06f,.02f,Wh);S.ell(Hd({0,R*.62f,0}),{R*.88f,R*.62f,R*.86f},L.hatM,.02f,Wh);}
  if(L.hatT==6){S.open();S.con(Hd({0,R*.56f,0}),R*.05f,R*1.30f,R*1.22f,L.hatM,R*.05f,.02f,Wh);S.ell(Hd({-.04f*R,R*.86f,0}),{R*.82f,R*.52f,R*.74f},L.hatM,.02f,Wh);if(L.trim){S.open();S.con(Hd({-.04f*R,R*.70f,0}),R*.10f,R*.86f,R*.84f,L.trim,R*.02f,0,Wh);}} // chapéu de feltro
  if(L.hatT==3){S.open();S.ell(Hd({-.1f*R,R*.42f,0}),{R*1.02f,R*.78f,R*.98f},L.hatM,.02f,Wh);S.sph(Hd({-.6f*R,R*.8f,.2f*R}),R*.5f,L.hatM,.05f);}
  if(L.hatT==4){S.open();S.ell(Hd({-.16f*R,R*.12f,0}),{R*1.08f,R*1.1f,R*1.08f},L.hatM,.03f,Wh);S.cap(Hd({-.4f*R,-R*.7f,0}),Hd({-.75f*R,-R*1.5f,0}),R*.7f,R*.2f,L.hatM,.04f);Pr&p=S.sph(Hd({R*.95f,-R*.12f,0}),R*.82f,L.hatM,.02f);p.sub=true;}
  if(L.hatT==5||L.hatT==8){ // capuz (8 = com chifres/coroa de ossos)
    S.open();S.ell(Hd({-.14f*R,R*.12f,0}),{R*1.22f,R*1.24f,R*1.2f},L.hatM,.03f,Wh);S.cap(Hd({-.45f*R,R*.45f,0}),Hd({-1.45f*R,R*.35f,0}),R*.80f,R*.16f,L.hatM,.06f);S.cap(U({-.01f*H,tor*.98f,0}),U({-.03f*H,tor*.80f,0}),.085f*H,.125f*H,L.hatM,.04f);
    Pr&p=S.ell(Hd({R*1.05f,-R*.02f,0}),{R*.92f,R*.98f,R*.80f},L.hatM,.02f,Wh);p.sub=true;
    if(L.hatT==8){S.open();for(int s=-1;s<=1;s+=2){S.cap(Hd({.35f*R,R*.95f,s*.55f*R}),Hd({.2f*R,R*1.75f,s*1.05f*R}),R*.2f,R*.14f,L.trim,.01f);S.cap(Hd({.2f*R,R*1.75f,s*1.05f*R}),Hd({.45f*R,R*2.55f,s*.85f*R}),R*.14f,R*.03f,L.trim,.01f);}S.cap(Hd({.62f*R,R*.95f,0}),Hd({.62f*R,R*1.75f,0}),R*.15f,R*.03f,L.trim,0);}}
  if(L.hatT==9){S.open();S.con(Hd({0,R*.62f,0}),R*.16f,R*.86f,R*.90f,L.hatM,.01f,0,Wh);for(int q=0;q<7;q++){f a=q*.8976f;S.open();S.con(Hd({cosf(a)*R*.82f,R*1.02f+(q==0?R*.12f:0),sinf(a)*R*.80f}),R*(q==0?.40f:.28f),R*.17f,R*.02f,L.hatM,0,0,Wh);}}
  if(L.penas>=0){for(int fi=0;fi<2;fi++)for(int q=0;q<10;q++){f a=q*.6283f+fi*.31f,r=(.112f+fi*.030f)*H;V b=U({cosf(a)*r*.8f-.01f*H,tor*(.92f-fi*.13f),sinf(a)*r*1.25f}),t=U({cosf(a)*(r*.8f+.070f*H)-.01f*H,tor*(.92f-fi*.13f)-.075f*H,sinf(a)*(r*1.25f+.070f*H)});S.open();S.cap(b,t,.034f*H,.012f*H,L.penas,.0f);}}
  if(L.pelo>=0){S.open();for(int q=0;q<11;q++){f a=q*.5712f;Pr&p=S.sph(U({cosf(a)*.088f*H-.005f*H,tor*.98f,sinf(a)*.108f*H}),.048f*H,L.pelo,.02f);p.disp=.012f*H;p.dsc=14;}}
  if(L.hatT==7){S.open();S.ell(Hd({0,R*.2f,0}),{R*1.12f,R*1.15f,R*1.1f},L.hatM,.01f,Wh);S.box(Hd({R*.95f,-R*.05f,0}),{R*.28f,R*.12f,R*.7f},EYE,.005f,0,Wh);S.cap(Hd({-.9f*R,R*.9f,0}),Hd({.6f*R,R*1.3f,0}),R*.16f,R*.12f,L.trim?L.trim:L.hatM,.01f);}
  if(L.hatT==9){S.open();S.con(Hd({-.05f*R,R*.72f,0}),R*.12f,R*.90f,R*.96f,L.hatM,R*.02f,0,Wh);for(int i=0;i<7;i++){f a=i*.8976f;S.cap(Hd({-.05f*R+cosf(a)*R*.92f,R*.8f,sinf(a)*R*.92f}),Hd({-.05f*R+cosf(a)*R*1.02f,R*1.28f,sinf(a)*R*1.02f}),R*.12f,R*.03f,L.hatM,.01f);}}
  if(L.cloak>=0){S.open();f sw=P.sway;auto Ck=[&](V p){return U(p);};
    f ct=L.mant>=0?.60f:.90f,cr=L.mant>=0?.045f:.06f;S.cap(Ck({-.05f*H,tor*ct,-.08f*H}),Ck({-.05f*H,tor*ct,.08f*H}),cr*H,cr*H,L.cloak,.05f);
    if(P.solto>0)for(int i=0;i<5;i++){f z=(i-2)*.055f*H,o=sinf(i*.7f+sw)*.035f*H;V a{-.085f*H,tor*.80f,z*.7f},b{-.125f*H,.03f*H,z*1.1f},c{-.075f*H,-.17f*H,z*1.3f},d{.055f*H+o,-.33f*H+o*.5f,z*1.5f};S.cap(Ck(a),Ck(b),.034f*H,.040f*H,L.cloak,.05f);S.cap(Ck(b),Ck(c),.040f*H,.040f*H,L.cloak,.05f);S.cap(Ck(c),Ck(d),.040f*H,.028f*H,L.cloak,.05f);}
    else for(int i=0;i<5;i++){f z=(i-2)*.062f*H;S.cap(Ck({-.065f*H,tor*(L.mant>=0?.55f:.75f),z*.8f}),Ck({-.10f*H-sw*.06f*H,-.02f*H,z*1.25f}),.042f*H,.046f*H,L.cloak,.05f);S.cap(Ck({-.10f*H-sw*.06f*H,-.02f*H,z*1.25f}),Ck({-.125f*H-sw*.17f*H+(i%2)*.012f*H,-.33f*H+fabsf(sw)*.05f*H,z*1.6f}),.046f*H,.04f*H,L.cloak,.05f);}}
  if(L.staff>=0){V h=U(hr);S.open();V up=mul(Ry,V{.06f,1,.0f});S.cap(h-up*(.42f*H),h+up*(.52f*H),.026f*H,.028f*H,L.staff,.01f);for(int i=0;i<4;i++){f a=i*1.5708f;S.cap(h+up*(.50f*H),h+up*(.60f*H)+V{cosf(a)*.045f*H,0,sinf(a)*.045f*H},.020f*H,.016f*H,L.staff,.01f);}if(L.gem>=0){S.open();S.sph(h+up*(.60f*H),.050f*H,L.gem);}}
  if(L.sword>=0){V h=U(hr);S.open();V d=norm(U(hr+V{1,.15f,0})-h);S.cap(h,h+d*(.62f*H),.030f*H,.012f*H,L.sword,.0f);S.open();V z=norm(cross(d,V{0,0,1}));S.cap(h+d*(.05f*H)-z*(.05f*H),h+d*(.05f*H)+z*(.05f*H),.012f*H,.012f*H,L.trim,0);}
  if(L.spear>=0){V h=U(hr);S.open();V d=norm(mul(Ry,V{P.lean>.2f?.9f:.18f,P.lean>.2f?.25f:1,0}));S.cap(h-d*(.45f*H),h+d*(.62f*H),.020f*H,.020f*H,L.staff>=0?L.staff:L.spear,0);S.open();S.cap(h+d*(.62f*H),h+d*(.76f*H),.026f*H,.004f*H,L.spear,0);}
  // cabeças dos chefes enormes
  if(L.hatT==10){for(int q=0;q<9;q++){f a=q*.698f;S.open();S.ell(Hd({cosf(a)*R*.62f,R*.10f,sinf(a)*R*.70f}),{R*.66f,R*1.12f,R*.60f},L.hatM,R*.04f,Wh);}S.open();S.cap(Hd({0,R*1.05f,0}),Hd({-.35f*R,R*1.75f,.25f*R}),R*.22f,R*.13f,L.belt,0);for(int k=-1;k<=1;k+=2){S.open();S.pri(Hd({R*1.18f,R*.38f,k*R*.48f}),{R*.24f,R*.26f,R*.16f},L.trim,mm(Wh,rotY(1.5708f)));}for(int q=-3;q<=3;q++){S.open();S.box(Hd({R*(1.24f-.045f*q*q),-R*.42f+R*.07f*(q&1)+.022f*q*q*R,q*R*.21f}),{R*.16f,R*(q&1?.17f:.10f),R*.095f},L.trim,0,0,Wh);}}
  if(L.hatT==11){for(int k=-1;k<=1;k+=2){S.open();S.cap(Hd({-.10f*R,R*.85f,k*R*.36f}),Hd({-.20f*R,R*2.2f,k*R*.62f}),R*.26f,R*.34f,L.hatM,.02f);S.cap(Hd({-.20f*R,R*2.2f,k*R*.62f}),Hd({k>0?.35f*R:-.30f*R,R*3.1f,k*R*(k>0?.95f:.70f)}),R*.34f,R*.10f,L.hatM,.03f);S.open();S.cap(Hd({.12f*R,R*1.1f,k*R*.38f}),Hd({.06f*R,R*2.3f,k*R*.62f}),R*.12f,R*.18f,L.trim,0);}S.open();S.ell(Hd({R*.95f,-R*.28f,0}),{R*.42f,R*.34f,R*.46f},L.hatM,.03f,Wh);S.open();S.sph(Hd({R*1.34f,-R*.14f,0}),R*.12f,L.trim);for(int k=-1;k<=1;k+=2){S.open();S.box(Hd({R*1.20f,-R*.62f,k*R*.09f}),{R*.05f,R*.17f,R*.075f},L.brilho>=0?L.brilho:L.trim,0,0,Wh);}}
  if(L.hatT==12){S.open();S.ell(Hd({-.10f*R,R*.35f,0}),{R*1.12f,R*.98f,R*1.10f},L.hatM,.02f,Wh);for(int k=-1;k<=1;k++){int m=k==0?L.trim:L.hatM;V p0=Hd({-.10f*R,R*1.05f,k*R*.55f}),p1=Hd({(k?.10f:-.55f)*R,R*2.0f,k*R*1.35f}),p2=Hd({(k?.35f:-1.1f)*R,R*(k?1.55f:1.9f),k*R*2.15f});S.open();S.cap(p0,p1,R*.50f,R*.36f,m,.02f);S.cap(p1,p2,R*.36f,R*.12f,m,.04f);S.open();S.sph(p2,R*.24f,L.belt);}S.open();S.ell(Hd({R*.62f,-R*.05f,0}),{R*.55f,R*.92f,R*.78f},L.brilho,0,Wh);for(int k=-1;k<=1;k+=2){S.open();S.ell(Hd({R*1.10f,R*.18f,k*R*.34f}),{R*.10f,R*.20f,R*.17f},EYE,0,Wh);S.open();S.sph(Hd({R*1.02f,-R*.22f,k*R*.56f}),R*.13f,L.trim);}for(int q=-3;q<=3;q++){S.open();S.sph(Hd({R*(1.13f-.02f*q*q),-R*.52f+R*.035f*q*q,q*R*.13f}),R*.075f,EYE);}}
  if(L.hatT==13){for(int k=-1;k<=1;k+=2){V a0=Hd({-.05f*R,R*.80f,k*R*.42f}),a1=Hd({-.20f*R,R*1.75f,k*R*1.10f}),a2=Hd({.10f*R,R*2.75f,k*R*1.25f});S.open();S.cap(a0,a1,R*.17f,R*.14f,L.belt,.01f);S.cap(a1,a2,R*.14f,R*.05f,L.belt,.01f);S.cap(a1,Hd({.20f*R,R*2.05f,k*R*1.85f}),R*.11f,R*.04f,L.belt,.01f);S.cap(a0*.5f+a1*.5f,Hd({.45f*R,R*1.95f,k*R*.62f}),R*.10f,R*.04f,L.belt,.01f);}for(int q=0;q<11;q++){f a=q*.571f;S.open();S.ell(Hd({cosf(a)*R*.88f,R*(.62f+.10f*(q&1)),sinf(a)*R*.86f}),{R*.32f,R*.20f,R*.30f},q%3?L.hatM:L.trim,0,Wh);}}
  if(L.hatT==14){for(int q=0;q<9;q++){f a=q*.698f,h=q%2?R*.95f:R*1.45f;S.open();S.cap(Hd({cosf(a)*R*.74f,R*.62f,sinf(a)*R*.74f}),Hd({cosf(a)*R*1.02f,R*.72f+h,sinf(a)*R*1.05f}),R*.20f,R*.02f,L.hatM,0);}S.open();S.con(Hd({0,R*.62f,0}),R*.14f,R*.94f,R*.92f,L.trim,R*.02f,0,Wh);}
  if(L.hatT==15){for(int q=0;q<10;q++){f a=q*.628f;S.open();S.sph(Hd({cosf(a)*R*.92f,R*(.66f+.08f*(q&1)),sinf(a)*R*.94f}),R*(q&1?.26f:.34f),q%3==0?L.hatM:q%3==1?L.trim:L.brilho);S.open();S.sph(Hd({cosf(a)*R*1.18f,R*(.68f+.08f*(q&1)),sinf(a)*R*1.20f}),R*.10f,L.belt);}}
  if(L.hatT==16){S.open();S.ell(Hd({0,R*.72f,0}),{R*.80f,R*.52f,R*1.75f},L.hatM,.03f,Wh);S.ell(Hd({-.05f*R,R*1.05f,0}),{R*.62f,R*.62f,R*.92f},L.hatM,.03f,Wh);S.open();S.ell(Hd({R*.62f,R*.98f,0}),{R*.14f,R*.24f,R*.24f},L.trim,0,Wh);}
  if(L.asa>=0){for(int k=-1;k<=1;k+=2)for(int q=0;q<2;q++){f v=sinf(P.sway*4+q)*.05f*H;V p0=U({-.10f*H,tor*.92f,k*.05f*H}),p1=U({-.22f*H,tor*(q?.55f:1.55f)+v*(q?-1:1),k*(q?.40f:.52f)*H});S.open();V d=norm(p1-p0);S.ell((p0+p1)*.5f,{.012f*H,len(p1-p0)*.52f,(q?.075f:.105f)*H},L.asa,0,inv(mm(alignY(d),M3{})));}}
  if(L.pa>=0||L.malho>=0){V h=U(hr);V d=norm(mul(Ry,V{P.lean>.2f?.9f:.10f,P.lean>.2f?.25f:1,0}));S.open();S.cap(h-d*(.42f*H),h+d*(.50f*H),.022f*H,.022f*H,L.belt,0);S.open();if(L.pa>=0){S.box(h+d*(.63f*H),{.018f*H,.13f*H,.085f*H},L.pa,.012f,0,inv(mm(Ry,rotZ(P.lean>.2f?-1.2f:-.10f))));}else S.box(h+d*(.56f*H),{.13f*H,.075f*H,.075f*H},L.malho,.012f,0,inv(mm(Ry,rotZ(P.lean>.2f?-1.2f:-.10f))));}
  if(L.patas>=0){for(int s=-1;s<=1;s+=2)for(int q=0;q<4;q++){f v=sinf(P.sway*6+q*1.7f+s)*.05f*H,x=(-.10f+q*.09f)*H;V a=U({-.09f*H,tor*.72f,s*.05f*H}),b=U({x-.10f*H,tor*(1.28f-.10f*q)+v,s*(.34f+.03f*q)*H}),c=W({x*1.6f-.02f*H,.02f*H+std::max(0.f,v),s*(.56f+.04f*(q%2))*H});S.open();S.cap(a,b,.030f*H,.026f*H,L.patas,0);S.cap(b,c,.026f*H,.008f*H,L.patas,0);}}
  if(L.roda>=0){V c{-.17f*H,tor*1.12f,0};M3 Mr=inv(mm(mm(Ry,mm(rotZ(-P.lean),rotY(P.twist))),rotZ(1.5708f)));S.open();S.tor(U(c),.33f*H,.026f*H,L.roda,0,Mr);for(int q=0;q<12;q++){f a=q*.5236f+P.sway*.5f;V u{0,cosf(a),sinf(a)};S.open();S.cap(U(c+u*(.33f*H)),U(c+u*(.40f*H)),.030f*H,.022f*H,L.roda,0);if(q%3==0){S.open();S.cap(U(c),U(c+u*(.33f*H)),.014f*H,.014f*H,L.roda,0);}}}
  if(L.halo>=0){V c{-.13f*H,tor+.12f*H,0};if(L.haloT==1){M3 Mr=inv(mm(mm(Ry,mm(rotZ(-P.lean),rotY(P.twist))),rotZ(1.5708f)));S.open();S.tor(U(c),.24f*H,.022f*H,L.halo,0,Mr);for(int q=0;q<14;q++){f a=q*.4488f,l=q%2?.36f:.44f;V u{0,cosf(a),sinf(a)};S.open();S.cap(U(c+u*(.25f*H)),U(c+u*(l*H)),.028f*H,.004f*H,L.halo,0);}}
    else{for(int q=0;q<15;q++){f a=.9f+q*.30f,b=a+.30f;f e=.012f+.040f*sinf(q/14.f*3.1416f);V u{0,cosf(a),sinf(a)},v{0,cosf(b),sinf(b)};S.cap(U(c+u*(.30f*H)),U(c+v*(.30f*H)),e*H,e*H,L.halo,.01f);if(!q)S.open();}}}
  if(L.sino>=0){S.open();S.con(Hd({0,R*.45f,0}),R*1.10f,R*1.62f,R*.92f,L.sino,R*.10f,.03f,Wh);S.sph(Hd({0,R*1.45f,0}),R*.92f,L.sino,R*.10f);S.open();S.con(Hd({0,-R*.62f,0}),R*.14f,R*1.86f,R*1.78f,L.sino,R*.05f,0,Wh);S.open();S.tor(Hd({0,R*2.45f,0}),R*.34f,R*.12f,L.sino,0,inv(mm(Ry,rotX(1.5708f))));S.open();S.con(Hd({0,R*.25f,0}),R*.10f,R*1.60f,R*1.56f,L.trim,R*.03f,0,Wh);for(int k=-1;k<=1;k+=2){S.open();S.ell(Hd({R*1.36f,R*.72f,k*R*.46f}),{R*.16f,R*.30f,R*.20f},ey,0,Wh);}}
  if(L.shield>=0){V h=U(hl);S.open();V n=mul(Ry,V{.75f,.1f,-.65f});S.con(h+n*(.03f*H),.012f*H,.135f*H,.135f*H,L.shield,.012f,0,alignY(n));S.open();S.sph(h+n*(.055f*H),.035f*H,L.trim?L.trim:L.shield);}
  if(L.torch>=0){V h=U(hr);S.open();S.cap(h-V{0,.10f*H,0},h+V{0,.16f*H,0},.022f*H,.030f*H,L.torch,0);S.open();S.sph(h+V{0,.19f*H,0},.050f*H,L.gem);}
  if(L.carry==1){ // cesta
    V b=U(hl)+V{0,-.07f*H,0};S.open();S.con(b,.05f*H,.07f*H,.10f*H,L.carryM,.01f);S.open();S.tor(b+V{0,.05f*H,0},.09f*H,.009f*H,L.carryM,0,rotX(1.57f));}
  if(L.carry==2){V b=U({-.06f*H,tor*1.02f,.12f*H});S.open();Pr&p=S.ell(b,{.17f*H,.085f*H,.10f*H},L.carryM,.02f,Wb);p.disp=.012f*H;}
}
inline Pose walk(f t,f A=.5f){Pose P;f s=sinf(t*6.28318f),c=cosf(t*6.28318f);P.hipL=A*s+.03f;P.hipR=-A*s+.03f;P.kneeL=.1f+1.05f*A*1.9f*std::max(0.f,c)*.9f;P.kneeR=.1f+1.05f*A*1.9f*std::max(0.f,-c)*.9f;P.shL=-A*.9f*s;P.shR=A*.9f*s;P.elL=.35f+.2f*std::max(0.f,-s);P.elR=.35f+.2f*std::max(0.f,s);P.lean=.05f;P.twist=.10f*s;P.sway=-.35f+.25f*sinf(t*12.566f);return P;}
struct HorseL{int body,mane,hoof,muzzle,strap;};
inline void horse(Scene&S,V pos,f t,const HorseL&L,f A=.36f){
  f bob=.02f*sinf(t*12.566f);auto P=[&](f x,f y,f z){return pos+V{x,y+bob,z};};
  S.open();f k=.10f;S.ell(P(.52f,1.20f,0),{.40f,.37f,.27f},L.body,k);S.ell(P(-.02f,1.17f,0),{.58f,.33f,.28f},L.body,k);S.ell(P(-.56f,1.24f,0),{.40f,.37f,.28f},L.body,k);
  f nd=.05f*sinf(t*12.566f+.8f);S.cap(P(.70f,1.34f,0),P(1.14f,1.88f+nd,0),.24f,.125f,L.body,k);S.cap(P(1.16f,1.93f+nd,0),P(1.54f,1.66f+nd,0),.125f,.075f,L.body,.05f);S.sph(P(1.24f,1.86f+nd,0),.13f,L.body,.05f);
  S.open();S.sph(P(1.56f,1.63f+nd,0),.078f,L.muzzle,.02f);
  S.open();for(int s=-1;s<=1;s+=2)S.cap(P(1.12f,2.02f+nd,s*.06f),P(1.12f,2.16f+nd,s*.075f),.036f,.010f,L.body,0);
  S.open();for(int s=-1;s<=1;s+=2)S.sph(P(1.28f,1.90f+nd,s*.105f),.026f,EYE);
  S.open();for(int i=0;i<7;i++){f u=i/6.f;Pr&p=S.cap(P(mixf(1.13f,.56f,u),mixf(2.06f+nd,1.54f,u),.0f),P(mixf(1.0f,.50f,u),mixf(1.86f+nd,1.36f,u),.05f),.055f,.04f,L.mane,.03f);p.disp=.01f;p.dsc=14;}
  S.open();f ts=.10f*sinf(t*6.283f);S.cap(P(-.90f,1.42f,0),P(-1.10f,1.20f,ts*.4f),.05f,.075f,L.mane,.04f);S.cap(P(-1.10f,1.20f,ts*.4f),P(-1.14f,.66f,ts),.075f,.03f,L.mane,.04f);
  const f ph[4]={0,.5f,.25f,.75f};
  for(int i=0;i<4;i++){bool fr_=i<2;f z=(i%2?1:-1)*.15f;f T2=t+ph[i]+(fr_?.25f:0);f s=sinf(T2*6.283f),c=cosf(T2*6.283f);f a=A*s;f lift=std::max(0.f,c);V h=P(fr_?.56f:-.58f,1.04f,z);
    f k1=fr_?.0f:.18f;V kn=h+V{sinf(a+k1)*.46f,-cosf(a+k1)*.46f,0};f b=a+(fr_?-lift*.95f:-.28f-lift*.6f);V an=kn+V{sinf(b)*.42f,-cosf(b)*.42f,0};if(an.y<.09f+pos.y)an.y=.09f+pos.y;
    S.open();S.cap(h,kn,.125f,.065f,L.body,.05f);S.cap(kn,an,.062f,.045f,L.body,.03f);S.open();S.cap(an+V{0,.01f,0},an+V{.03f,-.045f,0},.05f,.062f,L.hoof,.01f);}
  S.open();S.tor(P(.62f,1.24f,0),.36f,.045f,L.strap,0,mm(rotZ(1.35f),M3{}));S.open();S.con(P(.10f,1.17f,0),.05f,.31f,.31f,L.strap,.02f,0,rotZ(1.57f));
  S.open();S.tor(P(1.42f,1.74f+nd,0),.095f,.014f,L.strap,0,rotZ(.9f));S.cap(P(1.18f,1.98f+nd,.10f),P(1.42f,1.70f+nd,.10f),.014f,.014f,L.strap,0);S.cap(P(1.42f,1.70f+nd,.10f),P(.5f,1.45f,.2f),.012f,.012f,L.strap,0);
}
struct CartL{int wood,dark,iron,hay;};
inline void cart(Scene&S,V pos,f ang,const CartL&L,bool hay=true){
  auto P=[&](f x,f y,f z){return pos+V{x,y,z};};
  S.open();S.box(P(0,.86f,0),{1.15f,.05f,.56f},L.wood,.01f);for(int s=-1;s<=1;s+=2){S.open();S.box(P(0,1.10f,s*.56f),{1.18f,.20f,.035f},L.wood,.01f);for(int i=-2;i<=2;i++){S.open();S.box(P(i*.5f,1.10f,s*.61f),{.035f,.25f,.03f},L.dark,.005f);}}
  S.open();S.box(P(-1.16f,1.10f,0),{.035f,.20f,.56f},L.wood,.01f);S.box(P(1.16f,1.10f,0),{.035f,.20f,.56f},L.wood,.01f);
  for(int s=-1;s<=1;s+=2){S.open();S.cap(P(1.1f,.95f,s*.36f),P(2.75f,1.12f,s*.34f),.035f,.03f,L.dark,0);}
  for(int s=-1;s<=1;s+=2){V c=P(-.15f,.56f,s*.70f);S.open();S.tor(c,.50f,.05f,L.dark,0,rotX(1.5708f));S.open();S.tor(c,.55f,.022f,L.iron,0,rotX(1.5708f));for(int i=0;i<8;i++){f a=ang+i*.7854f;S.open();S.cap(c,c+V{cosf(a)*.5f,-sinf(a)*.5f,0},.026f,.022f,L.wood,0);}S.open();S.con(c,.08f,.10f,.10f,L.dark,.01f,0,rotX(1.5708f));}
  if(hay){S.open();auto e=[&](f x,f y,f z,V s){Pr&p=S.ell(P(x,y,z),s,L.hay,.12f);p.disp=.055f;p.dsc=7;};e(-.1f,1.35f,0,{1.10f,.42f,.55f});e(-.35f,1.72f,.02f,{.72f,.36f,.42f});e(.45f,1.52f,.05f,{.55f,.34f,.44f});for(int i=0;i<16;i++){f a=h1(i,1,1)*2-1,b=h1(i,2,1);V o=P(a*1.15f,1.12f+b*.5f,.5f);S.cap(o,o+V{(h1(i,3,1)-.5f)*.35f,-.16f-.12f*h1(i,4,1),.12f},.016f,.01f,L.hay,0);}}
}
