/* Mesin fisika 2D ringan (lingkaran vs lingkaran/dinding), API kompatibel subset Matter.js. 100% lokal. */
(function(){
if(window.Matter)return;
let ID=1;
const base=(o,s)=>({id:ID++,isStatic:s,inv:0,position:{x:0,y:0},velocity:{x:0,y:0},angle:0,angularVelocity:0,
  restitution:o.restitution||0,friction:o.friction==null?.1:o.friction,frictionAir:o.frictionAir==null?.01:o.frictionAir});
const Bodies={
  circle(x,y,r,o){o=o||{};const b=base(o,!!o.isStatic),m=(o.density||.001)*Math.PI*r*r;
    b.circleRadius=r;b.position={x,y};b.mass=m;b.inv=o.isStatic?0:1/m;return b;},
  rectangle(x,y,w,h,o){o=o||{};const b=base(o,true);b.position={x,y};b.bounds={minX:x-w/2,maxX:x+w/2,minY:y-h/2,maxY:y+h/2};return b;}
};
const World={add(w,b){(Array.isArray(b)?b:[b]).forEach(x=>w.bodies.push(x));},
  remove(w,b){const i=w.bodies.indexOf(b);if(i>=0)w.bodies.splice(i,1);}};
const Body={setVelocity(b,v){b.velocity={x:v.x,y:v.y};},setAngularVelocity(b,w){b.angularVelocity=w;}};
const Events={on(e,n,cb){(e.events[n]||(e.events[n]=[])).push(cb);}};
function resolve(a,b,nx,ny,ov,ra,rb){
  const ia=a.inv,ib=b.inv,is=ia+ib;if(!is)return;
  const cr=Math.max(ov-.15,0)*.8/is;
  a.position.x-=nx*cr*ia;a.position.y-=ny*cr*ia;b.position.x+=nx*cr*ib;b.position.y+=ny*cr*ib;
  const vn=(b.velocity.x-a.velocity.x)*nx+(b.velocity.y-a.velocity.y)*ny;
  if(vn>=0)return;
  const e=-vn>1.2?Math.max(a.restitution,b.restitution):0,j=-(1+e)*vn/is;
  a.velocity.x-=j*ia*nx;a.velocity.y-=j*ia*ny;b.velocity.x+=j*ib*nx;b.velocity.y+=j*ib*ny;
  const tx=-ny,ty=nx,vt=(b.velocity.x-a.velocity.x)*tx+(b.velocity.y-a.velocity.y)*ty-b.angularVelocity*rb-a.angularVelocity*ra;
  const lim=Math.sqrt(a.friction*b.friction)*j;let jt=-vt/(3*is);jt=Math.max(-lim,Math.min(lim,jt));
  a.velocity.x-=jt*ia*tx;a.velocity.y-=jt*ia*ty;b.velocity.x+=jt*ib*tx;b.velocity.y+=jt*ib*ty;
  if(ia&&ra)a.angularVelocity-=2*jt*ia/ra;if(ib&&rb)b.angularVelocity-=2*jt*ib/rb;
}
const Engine={
  create(){return{world:{bodies:[]},gravity:{x:0,y:1,scale:.001},events:{},positionIterations:6,velocityIterations:4,_pairs:new Map()};},
  update(en,delta){
    const s=delta/16.6667,g=en.gravity.y*en.gravity.scale*277.78,all=en.world.bodies,dyn=[],wl=[];
    for(const b of all)(b.isStatic?wl:dyn).push(b);
    for(const b of dyn){
      b.velocity.y+=g*s;const f=Math.max(0,1-b.frictionAir*s);b.velocity.x*=f;b.velocity.y*=f;
      b.angularVelocity*=Math.max(0,1-.004*s);
      b.position.x+=b.velocity.x*s;b.position.y+=b.velocity.y*s;b.angle+=b.angularVelocity*s;
    }
    const cur=new Map();
    for(let it=0;it<en.positionIterations;it++){
      for(let i=0;i<dyn.length;i++){
        const a=dyn[i],ra=a.circleRadius;
        for(let j=i+1;j<dyn.length;j++){
          const b=dyn[j],rb=b.circleRadius,dx=b.position.x-a.position.x,dy=b.position.y-a.position.y,sum=ra+rb;
          const d2=dx*dx+dy*dy,lim=sum+.5;if(d2>=lim*lim)continue;
          cur.set(a.id<b.id?a.id+'_'+b.id:b.id+'_'+a.id,[a,b]);
          if(d2>=sum*sum)continue;
          const d=Math.sqrt(d2)||.001;resolve(a,b,dx/d,dy/d,sum-d,ra,rb);
        }
        for(const w of wl){
          const bd=w.bounds,px=a.position.x,py=a.position.y,cx=Math.max(bd.minX,Math.min(bd.maxX,px)),cy=Math.max(bd.minY,Math.min(bd.maxY,py));
          let dx=px-cx,dy=py-cy,d2=dx*dx+dy*dy,nx,ny,ov;
          if(d2>(ra+.5)*(ra+.5))continue;
          cur.set(w.id+'_'+a.id,[w,a]);
          if(d2===0){const dl=px-bd.minX,dr=bd.maxX-px,dt=py-bd.minY,db=bd.maxY-py,m=Math.min(dl,dr,dt,db);
            if(m===dl){nx=-1;ny=0}else if(m===dr){nx=1;ny=0}else if(m===dt){nx=0;ny=-1}else{nx=0;ny=1}ov=ra+m;}
          else{const d=Math.sqrt(d2);if(d>=ra)continue;nx=dx/d;ny=dy/d;ov=ra-d;}
          resolve(w,a,nx,ny,ov,0,ra);
        }
      }
    }
    const cbs=en.events.collisionStart,fresh=[];
    for(const [k,p] of cur)if(!en._pairs.has(k))fresh.push({bodyA:p[0],bodyB:p[1]});
    en._pairs=cur;
    if(cbs&&fresh.length)for(const cb of cbs)cb({pairs:fresh});
  }
};
window.Matter={Engine,World,Bodies,Body,Events};
})();
