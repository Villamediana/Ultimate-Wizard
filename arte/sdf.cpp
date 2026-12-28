#include "sdf.hpp"
std::vector<Mat> MT;
bool PIXT=false; // chapado só nos personagens; cenário mantém a textura original
static f q3(f x){x=cl(x);return PIXT?roundf(x*3)/3:x;}
static void uvOf(V q,V n,f&u,f&v){f a=fabsf(n.x),b=fabsf(n.y),c=fabsf(n.z);if(b>=a&&b>=c){u=q.x;v=q.z;}else if(a>=c){u=q.z;v=q.y;}else{u=q.x;v=q.y;}}
static f seg(f x,f y,f ax,f ay,f bx,f by){f dx=bx-ax,dy=by-ay;f t=cl(((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy+1e-9f));return hypotf(x-ax-dx*t,y-ay-dy*t);}
// sinais rúnicos: traços em caixa 0..1
static f glyph(f x,f y,int id){static const std::vector<std::vector<std::array<f,4>>> G={
  {{.5,0,.5,1},{.5,1,.15,.6},{.5,1,.85,.6}},{{.2,0,.2,1},{.2,1,.8,.65},{.8,.65,.2,.4}},{{.5,0,.5,1},{.1,.25,.9,.75},{.1,.75,.9,.25}},
  {{.2,0,.2,1},{.8,0,.8,1},{.2,.65,.8,.35}},{{.5,.1,.9,.5},{.9,.5,.5,.9},{.5,.9,.1,.5},{.1,.5,.5,.1}},{{.3,0,.3,1},{.3,.9,.8,.7},{.3,.6,.8,.4}},
  {{.2,0,.8,.33},{.8,.33,.2,.66},{.2,.66,.8,1}},{{.5,0,.5,1},{.5,.5,.1,.9},{.5,.5,.9,.9},{.5,.3,.1,.0}},{{.1,.1,.5,.9},{.5,.9,.9,.1},{.28,.45,.72,.45}},
  {{.2,0,.2,1},{.2,1,.8,.8},{.8,.8,.2,.55},{.2,.55,.8,.0}},
  {{.08,.14,.92,.14},{.92,.14,.5,.92},{.5,.92,.08,.14}},{{.08,.86,.92,.86},{.92,.86,.5,.08},{.5,.08,.08,.86}},
  {{.08,.14,.92,.14},{.92,.14,.5,.92},{.5,.92,.08,.14},{.08,.52,.92,.52}},{{.08,.86,.92,.86},{.92,.86,.5,.08},{.5,.08,.08,.86},{.08,.48,.92,.48}}};
  f d=9;for(auto&s:G[id>=100?id-90:((id%10)+10)%10])d=std::min(d,seg(x,y,s[0],s[1],s[2],s[3]));return d;}
void tex(const Mat&M,V p,V q,V n,V&col,f&h,f&em){
  f u,v;uvOf(q,n,u,v);h=0;em=M.emis;col=M.c;f nn=vn(p*9);
  switch(M.tex){
    case PLAIN:col=M.c*(.93f+.14f*nn);break;
    case WOOD:{f w=M.sc;if(M.bump<0)std::swap(u,v);f id=floorf(v/w);f e=fabsf(fr(v/w)-.5f)*2;f g=vn({u*3.f,v*38.f/ (w*6),id*7});f t=h1((int)id,3,1);col=mix(M.c,M.c2,q3(g*.75f+t*.45f-.15f));f gap=sst(.86f,.97f,e);col=col*(1-.55f*gap);h=-gap*.5f+g*.12f;break;}
    case PLASTER:{f a=fbm(p*1.3f),b=fbm(p*5.f+V{9,2,1});col=mix(M.c,M.c2,q3((a-.42f)*2.6f+(b-.5f)*.9f));h=b*.25f;break;}
    case BRICK:{f H=M.sc,W=H*2.1f;f r=floorf(v/H);f uu=u/W+.5f*fr(r*.5f)*1.f+h1((int)r,1,9)*.18f;f c=floorf(uu);f ex=(.5f-fabsf(fr(uu)-.5f))*W,ey=(.5f-fabsf(fr(v/H)-.5f))*H;f e=std::min(ex,ey);f mor=1-sst(H*.05f,H*.16f,e);f t=h1((int)c,(int)r,5);f s=fbm(p*6);col=mix(M.c,M.c2,q3(t*.8f+(s-.5f)*.9f))*(.82f+.3f*t);col=col*(1-.62f*mor);h=(1-mor)*(.7f+.3f*t)+s*.2f;break;}
    case COBBLE:{f d1,d2,id;f az=M.bump>0?M.bump:1;voro(u/M.sc,v/(M.sc*az),d1,d2,id);f gap=1-sst(.03f,.2f,d2-d1);f s=fbm(p*7);col=mix(M.c,M.c2,q3(id*.85f+(s-.5f)*.6f))*(.8f+.34f*id);col=col*(1-.62f*gap);h=(1-gap)*(1-.7f*d1*d1)+s*.12f;break;}
    case TILES:{f H=M.sc;f r=floorf(v/H);f uu=u/(H*.95f)+.5f*fr(r*.5f)*2*.5f;f c=floorf(uu);f x=fr(uu)-.5f,y=fr(v/H);f lip=y-.55f*(4*x*x)*.55f;f edge=lip<.1f?1:0;f side=sst(.42f,.5f,fabsf(x));f t=h1((int)c,(int)r,4);col=mix(M.c,M.c2,q3(t*.9f+(fbm(p*3)-.5f)*.8f));col=col*(1-.5f*edge)*(1-.3f*side)*(.8f+.35f*(1-y));h=(1-y)*.8f-side*.3f;break;}
    case STRAW:{f a=vn({p.x*7,p.y*42,p.z*9}),b=vn({p.x*38+p.y*22,p.y*13,p.z*20});f t=cl(a*.6f+b*.6f-.1f);col=mix(M.c2,M.c,t);h=t*.8f;break;}
    case STRIPES:{f s=fr(u/M.sc);bool a=s<.5f;col=a?M.c:M.c2;f w=vn({u*30,v*30,0});col=col*(.9f+.16f*w);h=.25f*sinf(u/M.sc*6.283f*2);break;}
    case CLOTH:{f a=vn({p.x*11+p.z*7,p.y*2.2f,p.z*11}),b=fbm(p*6);col=mix(M.c,M.c2,q3((a-.45f)*1.7f+(b-.5f)*.5f));h=a*.35f*M.sc;break;}
    case DIRT:{f a=fbm(p*1.7f),b=fbm(p*8);col=mix(M.c,M.c2,q3((a-.35f)*1.8f+(b-.5f)));h=b*.4f;break;}
    case HAIR:{f a=vn({p.x*26+p.y*6,p.y*9,p.z*26});col=mix(M.c,M.c2,a);h=a*.4f;break;}
    case GLASS:{f X=M.sc;f a=fr((u+v)/X),b=fr((u-v)/X);f e=std::min(std::min(a,1-a),std::min(b,1-b));f l=e<.1f?1:0;f t=h1(floorf((u+v)/X),floorf((u-v)/X),2);col=l?V{.09f,.08f,.08f}:mix(M.c,M.c2,t);h=l*.3f;if(l)em=0;break;}
    case METAL:{f a=fbm(p*12);col=mix(M.c,M.c2,a);h=a*.15f;break;}
    case LEAF:{f a=vn(p*24),b=fbm(p*6);col=mix(M.c2,M.c,cl(a*.8f+b*.5f-.2f));h=a*.8f;break;}
    case GLOW:col=M.c;break;
    case RUNEFLOOR:{ // laje com círculos de runa gravados (centro no 0,0)
      f r=hypotf(q.x,q.z),a=atan2f(q.z,q.x);f R=M.sc; // raio externo
      f d1,d2,id;voro(u/.95f,v/.95f,d1,d2,id);f gap=1-sst(.015f,.06f,d2-d1);f s=fbm(p*5),s2=fbm(p*1.1f+V{3,1,2});col=mix(M.c,M.c2,q3(id*.5f+(s-.5f)*.9f+(s2-.4f)*.9f));col=col*(1-.5f*gap);h=(1-gap)*.6f+s*.3f;
      auto ring=[&](f rr,f w){return fabsf(r-rr)<w;};bool on=ring(R*.97f,.035f)||ring(R*.80f,.03f)||ring(R*.42f,.03f)||r<.0f;
      int N=16;f k=(a/6.28318f+.5f)*N;int gi=floorf(k);f gx=(fr(k)-.5f)*6.28318f/N*R*.885f/(R*.115f)+.5f,gy=(r-R*.83f)/(R*.11f);if(gx>-.1f&&gx<1.1f&&gy>-.1f&&gy<1.1f&&glyph(gx,gy,(gi*7+3)%10)<.085f)on=true;
      f a2=fr((a/6.28318f)*4+.125f)-.5f;if(r>R*.42f&&r<R*.8f&&fabsf(a2)*6.28318f/4*r<.028f)on=true; // quatro raios
      f sq=fabsf(q.x)+fabsf(q.z);if(fabsf(sq-R*.42f)<.035f)on=true;
      if(on){em=1;col=col*.55f;h-=.8f;}break;}
    case DIAL:{ // mostrador sem ponteiros (plano xy)
      f r=hypotf(q.x,q.y),a=atan2f(q.y,q.x),R=M.sc;f s=fbm(p*4);col=mix(M.c,M.c2,q3((s-.3f)*1.4f));h=s*.3f;bool on=false;auto ring=[&](f rr,f w){return fabsf(r-rr)<w;};
      if(ring(R*.93f,.05f)||ring(R*.70f,.045f)||ring(R*.30f,.05f))on=true;int N=12;f k=(a/6.28318f+.5f)*N;int gi=floorf(k);f gx=(fr(k)-.5f)*6.28318f/N*R*.815f/(R*.155f)+.5f,gy=(r-R*.74f)/(R*.15f);if(gx>-.1f&&gx<1.1f&&gy>-.1f&&gy<1.1f&&glyph(gx,gy,(gi*3+1)%10)<.09f)on=true;
      f a2=fr((a/6.28318f)*12)-.5f;if(r>R*.30f&&r<R*.70f&&fabsf(a2)*6.28318f/12*r<.022f)on=true;
      f br=fr((a/6.28318f+.5f)*12+.5f);if(fabsf(br-.5f)*6.28318f/12*r>6.28318f/24*r-.03f&&r>R*.7f)h-=.5f;if(on){em=1;col=col*.6f;h-=.8f;}break;}
    case GLYPH:{ // pedra-runa: sinal gravado na face y
      f s=fbm(p*M.sc*3),s2=fbm(p*M.sc*9);col=mix(M.c,M.c2,q3(s*1.2f-.2f+(s2-.5f)*.7f));h=s2*.5f;f R=1/M.sc;f gx=q.x/R*.62f+.5f,gy=.5f-q.z/R*.62f;f d=glyph(gx,gy,(int)M.bump);f rr=hypotf(q.x,q.z)/R;if(n.y>.25f&&(d<M.w||fabsf(rr-.80f)<M.w*.5f)){em=1;col=col*.5f;h-=.9f;}break;}
  }
}
Img render(const Scene&S,const Cam&C,const Opt&O){
  int W=C.w,H=C.h,ss=O.ss;Img I{W,H,std::vector<unsigned char>(W*H*9)};
  std::vector<f> dep(W*H,1e9);std::vector<int> gid(W*H,-1),mid(W*H,-1);std::vector<std::array<f,9>> px(W*H);
  f sp=sinf(C.pitch),cp=cosf(C.pitch);V R{1,0,0},U{0,cp,-sp},F{0,-sp,-cp};
  #pragma omp parallel for schedule(dynamic,2)
  for(int y=0;y<H;y++)for(int x=0;x<W;x++){
    struct Sm{V c,n;f b,e,d;int m,g;f y;};std::vector<Sm> sm;
    for(int j=0;j<ss;j++)for(int i=0;i<ss;i++){
      f sx=(x+(i+.5f)/ss-W*.5f)/C.ppm,sy=(H*.5f-(y+(j+.5f)/ss))/C.ppm;V o=C.c+R*sx+U*sy-F*(O.maxd*.5f);f t=0;Hit h;bool ok=false;
      for(int k=0;k<260;k++){h=S.map(o+F*t,O.vis);if(h.d<.0012f){ok=true;break;}t+=h.d*.82f;if(t>O.maxd)break;}
      if(!ok)continue;if(O.tampa){bool tap=false;f t3=0;for(int k=0;k<260;k++){f d=S.map(o+F*t3,O.tampa).d;if(d<.0012f){tap=t3<t-.003f;break;}t3+=d*.82f;if(t3>=t)break;}if(tap)continue;}
      V p=o+F*t;f e=.0015f;auto D=[&](V a){return S.map(a,O.vis).d;};
      V n=norm(V{D(p+V{e,0,0})-D(p-V{e,0,0}),D(p+V{0,e,0})-D(p-V{0,e,0}),D(p+V{0,0,e})-D(p-V{0,0,e})});
      const Pr&q=S.g[h.g].p[h.pi];const Mat&M=MT[h.m];bool loc=q.t==BOX||q.t==ELL||q.t==CON||q.t==PRI||q.t==TOR;
      V lq=loc?mul(q.R,p-q.a):(q.t==PLN?p:p-q.a),ln=loc?mul(q.R,n):n;V c;f hh,em;tex(M,p,lq,ln,c,hh,em);
      if(M.tex!=PLAIN&&M.tex!=GLOW){f de=.6f/C.ppm;V t1=norm(fabsf(n.y)<.9f?cross(n,V{0,1,0}):cross(n,V{1,0,0})),t2=cross(n,t1);V c2;f ha,hb,e2;
        auto lp=[&](V w){return loc?mul(q.R,w-q.a):(q.t==PLN?w:w-q.a);};tex(M,p+t1*de,lp(p+t1*de),ln,c2,ha,e2);tex(M,p+t2*de,lp(p+t2*de),ln,c2,hb,e2);f bk=.55f;n=norm(n-t1*((ha-hh)*bk)-t2*((hb-hh)*bk));}
      // luz assada: sol com sombra + céu com oclusão
      f nl=std::max(0.f,dot(n,O.sun)),sh=1;if(!O.sprite&&nl>0){f t2=.03f;for(int k=0;k<70;k++){f d=S.map(p+n*.02f+O.sun*t2,O.shad).d;if(d<.002f){sh=0;break;}sh=std::min(sh,O.soft*d/t2);t2+=cl(d,.02f,.6f);if(t2>16)break;}}
      f ao=0,w=1;for(int k=1;k<=5;k++){f r=O.aoR*k;f d=S.map(p+n*r,O.shad).d;ao+=w*(r-std::min(d,r))/r;w*=.62f;}ao=cl(1-ao*.62f*O.ao);
      f b=O.sprite?ao:cl(nl*sh*.78f+O.sky*ao*(.55f+.45f*n.y));
      sm.push_back({c,V{dot(n,R),dot(n,U),-dot(n,F)},b,em,t,h.m,h.g,p.y});}
    auto&P=px[y*W+x];P.fill(0);if((f)sm.size()<ss*ss*(O.pix&&O.sprite?.40f:.5f))continue;
    std::map<int,f> cnt;for(auto&s:sm)cnt[s.m]+=MT[s.m].pr;int bm=0;f bc=-1;for(auto&k:cnt)if(k.second>bc){bc=k.second;bm=k.first;}
    V c,n;f b=0,e=0,d=0,yy=0;int k=0,g=0;for(auto&s:sm)if(s.m==bm){yy+=s.y;c=c+s.c;n=n+s.n;b+=s.b;e+=s.e;d+=s.d;g=s.g;k++;}
    f ik=1.f/k;c=c*ik;n=norm(n);int T=MT[bm].tex;if(O.pix&&O.sprite&&(T==CLOTH||T==PLAIN||T==HAIR||T==METAL))c=MT[bm].c;
    P={c.x,c.y,c.z,n.x,n.y,b*ik,e*ik,1.f+MT[bm].sw,yy*ik*cp*C.ppm};dep[y*W+x]=d*ik;gid[y*W+x]=g;mid[y*W+x]=bm;}
  if(!O.pix){
  for(int y=0;y<H;y++)for(int x=0;x<W;x++){auto&P=px[y*W+x];if(P[7]==0)continue;f k=1;bool sil=false;
    static const int dx[4]={1,-1,0,0},dy[4]={0,0,1,-1};for(int i=0;i<4;i++){int a=x+dx[i],b=y+dy[i];bool in=a>=0&&b>=0&&a<W&&b<H;if(!in)continue;if(px[b*W+a][7]==0){sil=true;continue;}if(dep[b*W+a]<dep[y*W+x]-O.edge)k=std::min(k,O.edgeK);}
    if(sil&&O.sprite)k*=O.sil;P[0]*=k;P[1]*=k;P[2]*=k;}
  } else {
    // PIXEL ART: tons chapados, sem degradê, limpos e com contorno
    std::vector<int> tn(W*H,-1);
    for(int i=0;i<W*H;i++){auto&P=px[i];if(P[7]==0)continue;f nz=sqrtf(std::max(0.f,1-P[3]*P[3]-P[4]*P[4]));
      if(O.sprite){f l=(-.50f*P[3]+.62f*P[4]+.60f*nz);f v=(l*.5f+.5f)*(.50f+.50f*P[5]);if(MT[mid[i]].pele){f u=l*.5f+.5f;tn[i]=u<.40f?1:u<.90f?2:3;}else tn[i]=v<.40f?0:v<.62f?1:v<.90f?2:3;}
      else{f v=P[5];tn[i]=v<.16f?0:v<.34f?1:v<.56f?2:v<.76f?3:4;}}
    static const int dx[8]={1,-1,0,0,1,-1,1,-1},dy[8]={0,0,1,-1,1,1,-1,-1};
    for(int it=0;it<2;it++){auto t2=tn;for(int y=0;y<H;y++)for(int x=0;x<W;x++){int i=y*W+x;if(tn[i]<0)continue;int same=0,ct[6]={0},tot=0;for(int k=0;k<8;k++){int a=x+dx[k],b=y+dy[k];if(a<0||b<0||a>=W||b>=H)continue;int j=b*W+a;if(tn[j]<0||(O.sprite&&mid[j]!=mid[i]))continue;ct[tn[j]]++;tot++;if(k<4&&tn[j]==tn[i])same++;}
        if(tot>=3&&same<=(O.sprite?0:1)){int m=tn[i];for(int k=0;k<5;k++)if(ct[k]>ct[m])m=k;t2[i]=m;}}tn=t2;}
    auto tom=[](V c,int t){if(t==0)return mix(c*.42f,V{.17f,.08f,.27f},.36f);if(t==1)return mix(c*.66f,V{.32f,.14f,.34f},.20f);if(t==3)return mix(c*1.22f,V{1,.95f,.74f},.30f);return c;};
    std::vector<std::array<f,9>> o=px;
    for(int y=0;y<H;y++)for(int x=0;x<W;x++){int i=y*W+x;auto&P=o[i];if(P[7]==0){ // contorno de fora
        if(!O.sprite)continue;int j=-1;for(int k=0;k<4;k++){int a=x+dx[k],b=y+dy[k];if(a<0||b<0||a>=W||b>=H)continue;if(px[b*W+a][7]>0&&px[b*W+a][6]<.5f){j=b*W+a;break;}}if(j<0)continue;auto&Q=px[j];V c=Q[7]>1?V{.12f,.06f,.13f}:mix(V{Q[0],Q[1],Q[2]}*.20f,V{.09f,.05f,.13f},.62f);P=Q;P[0]=c.x;P[1]=c.y;P[2]=c.z;P[5]=.75f;P[6]=0;P[7]=1;continue;}
      int t=tn[i];bool dentro=false;for(int k=0;k<4;k++){int a=x+dx[k],b=y+dy[k];if(a<0||b<0||a>=W||b>=H)continue;int j=b*W+a;if(px[j][7]>0&&dep[j]<dep[i]-O.edge&&(gid[j]!=gid[i]))dentro=true;}
      if(O.sprite){if(P[6]>.5f)continue;if(MT[mid[i]].pele)dentro=false;V c{P[0],P[1],P[2]};if(P[7]>1){f nv[5]={4,7,10,13,2};f l=nv[dentro?4:t]/15.f*215/255.f;P[0]=P[1]=P[2]=l;}else{c=tom(c,dentro?0:t);if(dentro)c=c*.72f;P[0]=c.x;P[1]=c.y;P[2]=c.z;}P[5]=.75f;}
      else{static const f nb[5]={.06f,.26f,.48f,.72f,.97f};P[5]=nb[t];if(dentro){P[0]*=.50f;P[1]*=.46f;P[2]*=.55f;}}
      auto Qn=[](f v){return roundf(v*2.5f)/2.5f;};P[3]=Qn(P[3]);P[4]=Qn(P[4]);f m=P[3]*P[3]+P[4]*P[4];if(m>.98f){m=.98f/sqrtf(m);P[3]*=m;P[4]*=m;}}
    px=o;
  }
  I.mid=mid;for(int i=0;i<W*H;i++){auto&P=px[i];if(P[7]==0)continue;unsigned char*q=&I.d[i*9];auto B=[](f v){return(unsigned char)lrintf(cl(v)*255);};
    q[0]=B(P[0]);q[1]=B(P[1]);q[2]=B(P[2]);q[3]=B(P[3]*.5f+.5f);q[4]=B(P[4]*.5f+.5f);q[5]=B(P[5]);q[6]=B(P[6]);q[7]=255-40*(int)lrintf(P[7]-1);q[8]=(unsigned char)lrintf(cl(P[8],0,255));}
  return I;
}
