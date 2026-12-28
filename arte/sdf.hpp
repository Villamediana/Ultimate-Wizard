// Escultor: formas em 3D (campos de distância) -> pixel art com cor, relevo, luz e brilho.
#pragma once
#include <bits/stdc++.h>
#include <omp.h>
using f=float;
struct V{f x=0,y=0,z=0;};
inline V operator+(V a,V b){return{a.x+b.x,a.y+b.y,a.z+b.z};}
inline V operator-(V a,V b){return{a.x-b.x,a.y-b.y,a.z-b.z};}
inline V operator*(V a,f s){return{a.x*s,a.y*s,a.z*s};}
inline V operator*(V a,V b){return{a.x*b.x,a.y*b.y,a.z*b.z};}
inline f dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;}
inline f len(V a){return sqrtf(dot(a,a));}
inline V norm(V a){f l=len(a);return l>1e-9f?a*(1/l):V{0,1,0};}
inline V cross(V a,V b){return{a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x};}
inline f cl(f x,f a=0,f b=1){return x<a?a:x>b?b:x;}
inline f mixf(f a,f b,f t){return a+(b-a)*t;}
inline V mix(V a,V b,f t){return a+(b-a)*t;}
inline f sst(f a,f b,f x){x=cl((x-a)/(b-a));return x*x*(3-2*x);}
inline f fr(f x){return x-floorf(x);}
struct M3{V a{1,0,0},b{0,1,0},c{0,0,1};}; // linhas
inline V mul(const M3&m,V p){return{dot(m.a,p),dot(m.b,p),dot(m.c,p)};}
inline V tmul(const M3&m,V p){return m.a*p.x+m.b*p.y+m.c*p.z;}
inline M3 mm(const M3&A,const M3&B){V x{B.a.x,B.b.x,B.c.x},y{B.a.y,B.b.y,B.c.y},z{B.a.z,B.b.z,B.c.z};
  return{{dot(A.a,x),dot(A.a,y),dot(A.a,z)},{dot(A.b,x),dot(A.b,y),dot(A.b,z)},{dot(A.c,x),dot(A.c,y),dot(A.c,z)}};}
inline M3 rotX(f t){f c=cosf(t),s=sinf(t);return{{1,0,0},{0,c,-s},{0,s,c}};}
inline M3 rotY(f t){f c=cosf(t),s=sinf(t);return{{c,0,s},{0,1,0},{-s,0,c}};}
inline M3 rotZ(f t){f c=cosf(t),s=sinf(t);return{{c,-s,0},{s,c,0},{0,0,1}};}
inline M3 alignY(V d){d=norm(d);V a=fabsf(d.y)<.95f?norm(cross(d,V{0,1,0})):norm(cross(d,V{1,0,0}));V b=cross(d,a);return{a,d,b};}
// ruído
inline f h1(int x,int y,int z){unsigned n=x*374761393u+y*668265263u+z*2147483647u;n=(n^(n>>13))*1274126177u;n^=n>>16;return (n&0xffffff)/16777215.f;}
inline f vn(V p){int x=floorf(p.x),y=floorf(p.y),z=floorf(p.z);f u=p.x-x,v=p.y-y,w=p.z-z;u=u*u*(3-2*u);v=v*v*(3-2*v);w=w*w*(3-2*w);
  auto L=[&](int k){return mixf(mixf(h1(x,y,z+k),h1(x+1,y,z+k),u),mixf(h1(x,y+1,z+k),h1(x+1,y+1,z+k),u),v);};return mixf(L(0),L(1),w);}
inline f fbm(V p){return .5f*vn(p)+.27f*vn(p*2.1f)+.15f*vn(p*4.3f)+.08f*vn(p*8.7f);}
inline void voro(f x,f y,f&d1,f&d2,f&id){int X=floorf(x),Y=floorf(y);d1=d2=9;id=0;for(int j=-1;j<2;j++)for(int i=-1;i<2;i++){f a=X+i+.5f+.36f*(h1(X+i,Y+j,1)*2-1),b=Y+j+.5f+.36f*(h1(X+i,Y+j,2)*2-1);f d=hypotf(x-a,y-b);if(d<d1){d2=d1;d1=d;id=h1(X+i,Y+j,3);}else if(d<d2)d2=d;}}

enum T{SPH,ELL,CAP,BOX,CON,TOR,PLN,PRI};
enum X{PLAIN,WOOD,PLASTER,BRICK,COBBLE,TILES,STRAW,STRIPES,CLOTH,DIRT,RUNEFLOOR,HAIR,GLOW,GLASS,METAL,DIAL,GLYPH,LEAF};
struct Mat{V c,c2;int tex=PLAIN;f sc=1,bump=0,emis=0;int sw=0;f w=.06f;f pr=1;bool pele=false;};
extern std::vector<Mat> MT;
struct Pr{T t;V a,b;f r1=0,r2=0;V s;M3 R;int m=0;f k=0;bool sub=false;f disp=0,dsc=8;V bc;f br=0;};
struct Grp{std::vector<Pr> p;V bc;f br=0;int lay=0;int id=0;};
struct Hit{f d=1e9;int m=-1,g=-1,pi=-1;};

// modo facetado: cortes retos no lugar de curvas (personagens)
inline bool QUAD=false;inline M3 QR;inline f QK=.545f,QK2=.63f;
inline f fac(V v){f x=fabsf(v.x),y=fabsf(v.y),z=fabsf(v.z);return std::max(std::max(x,std::max(y,z)),(x+y+z)*QK);}
inline f fac2(f a,f b){a=fabsf(a);b=fabsf(b);return std::max(std::max(a,b),(a+b)*QK2);}
inline f sdRC(V p,V a,V b,f r1,f r2){V ba=b-a;f l2=dot(ba,ba);if(l2<1e-10f)return len(p-a)-std::max(r1,r2);f rr=r1-r2,a2=l2-rr*rr,il2=1/l2;V pa=p-a;f y=dot(pa,ba),z=y-l2;V xx=pa*l2-ba*y;f x2=dot(xx,xx),y2=y*y*l2,z2=z*z*l2;f k=(rr>0?1:rr<0?-1:0)*rr*rr*x2;
  if((z>0?1:z<0?-1:0)*a2*z2>k)return sqrtf(x2+z2)*il2-r2;if((y>0?1:y<0?-1:0)*a2*y2<k)return sqrtf(x2+y2)*il2-r1;return(sqrtf(x2*a2*il2)+y*rr)*il2-r1;}
inline f sd(const Pr&q,V p){
  f d=0;
  switch(q.t){
    case SPH:if(QUAD){d=fac(mul(QR,p-q.a))-q.r1*.93f;break;}d=len(p-q.a)-q.r1;break;
    case ELL:{V l=mul(q.R,p-q.a);V k{l.x/q.s.x,l.y/q.s.y,l.z/q.s.z};if(QUAD){d=(fac(k)-.95f)*std::min({q.s.x,q.s.y,q.s.z});break;}f k0=len(k);V k2{k.x/q.s.x,k.y/q.s.y,k.z/q.s.z};f k1=len(k2);d=k1<1e-6f?-std::min({q.s.x,q.s.y,q.s.z}):k0*(k0-1)/k1;break;}
    case CAP:if(QUAD){V ba=q.b-q.a,pa=p-q.a;f h=cl(dot(pa,ba)/(dot(ba,ba)+1e-9f));d=(fac(mul(QR,pa-ba*h))-mixf(q.r1,q.r2,h)*.95f)*.9f;break;}d=sdRC(p,q.a,q.b,q.r1,q.r2);break;
    case BOX:{V l=mul(q.R,p-q.a);V e{fabsf(l.x)-q.s.x+q.r1,fabsf(l.y)-q.s.y+q.r1,fabsf(l.z)-q.s.z+q.r1};V m{std::max(e.x,0.f),std::max(e.y,0.f),std::max(e.z,0.f)};d=len(m)+std::min(std::max(e.x,std::max(e.y,e.z)),0.f)-q.r1;break;}
    case CON:{V l=mul(q.R,p-q.a);f qx=QUAD?fac2(l.x,l.z):hypotf(l.x,l.z),qy=l.y,h=q.s.y;f k1x=q.r2,k1y=h,k2x=q.r2-q.r1,k2y=2*h;f cax=qx-std::min(qx,qy<0?q.r1:q.r2),cay=fabsf(qy)-h;f t=cl(((k1x-qx)*k2x+(k1y-qy)*k2y)/(k2x*k2x+k2y*k2y));f cbx=qx-k1x+k2x*t,cby=qy-k1y+k2y*t;f s=(cbx<0&&cay<0)?-1:1;d=s*sqrtf(std::min(cax*cax+cay*cay,cbx*cbx+cby*cby))-q.s.x;break;}
    case TOR:{V l=mul(q.R,p-q.a);f u=(QUAD?fac2(l.x,l.z):hypotf(l.x,l.z))-q.r1;d=(QUAD?std::max(fabsf(u),fabsf(l.y)):hypotf(u,l.y))-q.r2;break;}
    case PLN:d=p.y-q.a.y;break;
    case PRI:{V l=mul(q.R,p-q.a);f ang=hypotf(q.s.x,q.s.y);f nx=q.s.y/ang,ny=q.s.x/ang;f e=fabsf(l.x)*nx+(l.y-q.s.y)*ny;d=std::max(std::max(e,-l.y),fabsf(l.z)-q.s.z);break;}
  }
  if(q.disp>0&&d<q.disp*3)d-=q.disp*(fbm(p*q.dsc)*2-1);
  return d;
}
inline f smin(f a,f b,f k,f&h){h=cl(.5f+.5f*(b-a)/k);return mixf(b,a,h)-k*h*(1-h);}

struct Scene{
  std::vector<Grp> g;
  int lay=0;
  void open(){g.push_back({});g.back().lay=lay;g.back().id=g.size();}
  Pr&add(Pr p){if(g.empty())open();
    switch(p.t){case SPH:p.bc=p.a;p.br=p.r1;break;case ELL:p.bc=p.a;p.br=std::max({p.s.x,p.s.y,p.s.z});break;case CAP:p.bc=(p.a+p.b)*.5f;p.br=len(p.a-p.b)*.5f+std::max(p.r1,p.r2);break;case BOX:p.bc=p.a;p.br=len(p.s);break;case CON:p.bc=p.a;p.br=hypotf(std::max(p.r1,p.r2),p.s.y)+p.s.x;break;case TOR:p.bc=p.a;p.br=p.r1+p.r2;break;case PLN:p.br=1e6;break;case PRI:p.bc=p.a+V{0,p.s.y*.5f,0};p.br=len(V{p.s.x,p.s.y,p.s.z});break;}
    p.br+=p.disp*1.5f;if(QUAD){if(p.t!=BOX&&p.t!=PLN&&p.t!=PRI)p.br*=1.35f;p.k*=.35f;p.disp*=.35f;}g.back().p.push_back(p);return g.back().p.back();}
  Pr&sph(V a,f r,int m,f k=0){Pr p;p.t=SPH;p.a=a;p.r1=r;p.m=m;p.k=k;return add(p);}
  Pr&ell(V a,V s,int m,f k=0,M3 R={}){Pr p;p.t=ELL;p.a=a;p.s=s;p.m=m;p.k=k;p.R=R;return add(p);}
  Pr&cap(V a,V b,f r1,f r2,int m,f k=0){Pr p;p.t=CAP;p.a=a;p.b=b;p.r1=r1;p.r2=r2;p.m=m;p.k=k;return add(p);}
  Pr&box(V a,V s,int m,f r=0,f k=0,M3 R={}){Pr p;p.t=BOX;p.a=a;p.s=s;p.r1=r;p.m=m;p.k=k;p.R=R;return add(p);}
  Pr&con(V a,f h,f r1,f r2,int m,f rd=0,f k=0,M3 R={}){Pr p;p.t=CON;p.a=a;p.s={rd,h,0};p.r1=r1;p.r2=r2;p.m=m;p.k=k;p.R=R;return add(p);}
  Pr&tor(V a,f r1,f r2,int m,f k=0,M3 R={}){Pr p;p.t=TOR;p.a=a;p.r1=r1;p.r2=r2;p.m=m;p.k=k;p.R=R;return add(p);}
  Pr&pln(f y,int m){Pr p;p.t=PLN;p.a={0,y,0};p.m=m;return add(p);}
  Pr&pri(V a,V s,int m,M3 R={}){Pr p;p.t=PRI;p.a=a;p.s=s;p.m=m;p.R=R;return add(p);}
  void seal(){for(auto&G:g){V lo{1e9,1e9,1e9},hi{-1e9,-1e9,-1e9};bool inf=false;for(auto&p:G.p){if(p.t==PLN)inf=true;lo={std::min(lo.x,p.bc.x-p.br),std::min(lo.y,p.bc.y-p.br),std::min(lo.z,p.bc.z-p.br)};hi={std::max(hi.x,p.bc.x+p.br),std::max(hi.y,p.bc.y+p.br),std::max(hi.z,p.bc.z+p.br)};}
      G.bc=(lo+hi)*.5f;f r=0;for(auto&p:G.p)r=std::max(r,len(p.bc-G.bc)+p.br);G.br=inf?1e9f:r;}}
  Hit map(V p,int mask)const{Hit H;for(int gi=0;gi<(int)g.size();gi++){const Grp&G=g[gi];if(!(mask>>G.lay&1))continue;if(G.br<1e8f&&len(p-G.bc)-G.br>H.d)continue;f d=1e9;int m=-1,pi=-1;
      for(int i=0;i<(int)G.p.size();i++){const Pr&q=G.p[i];if(!q.sub&&q.br<1e5f&&len(p-q.bc)-q.br>std::min(d,H.d)+q.k+.01f)continue;f e=sd(q,p);if(q.sub){f k=std::max(q.k,1e-4f);f h=cl(.5f-.5f*(d+e)/k);d=mixf(d,-e,h)+k*h*(1-h);}
        else if(q.k>0&&d<1e8f){f h;f nd=smin(d,e,q.k,h);if(e<d){m=q.m;pi=i;}d=nd;}else if(e<d){d=e;m=q.m;pi=i;}}
      if(d<H.d){H.d=d;H.m=m;H.g=gi;H.pi=pi;}}return H;}
};
struct Cam{V c;f pitch=0,ppm=25;int w=64,h=64;};
struct Img{int w,h;std::vector<unsigned char> d;std::vector<int> mid;}; // rgb nx ny bake emis mask
struct Opt{bool pix=false;V sun=norm(V{-.5f,.8f,.6f});int vis=~0;int shad=~0;int tampa=0;/* camadas que não aparecem, mas escondem o que está atrás */f edge=.07f;f edgeK=.6f;f sil=.7f;int ss=4;bool sprite=true;f ao=1;f aoR=.12f;f soft=10;f sky=.35f;f maxd=60;};
Img render(const Scene&S,const Cam&C,const Opt&O);
void tex(const Mat&M,V p,V q,V n,V&col,f&h,f&em);
