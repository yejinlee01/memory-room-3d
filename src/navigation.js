const colliders=[[-13.2,-4.8,-8.2,-1.1],[12.6,14.5,-7.2,-1.15],[-3.2,3.2,-10,-6.65]];
const legs=[[3.8,4.6,-5.5,-4.8],[11.9,12.5,-5.5,-4.8],[3.8,4.6,-.6,.2],[11.9,12.5,-.6,.2]];

export function surface(x,z,previous){
  const possibilities=[0];
  if(x>-6.8&&x<-4.85&&z>-1.25&&z<4.15)possibilities.push(2.36*(4.15-z)/5.4);
  if(x>-13.1&&x<-4.9&&z>-8.2&&z<-1.1)possibilities.push(2.55);
  if(x>-1.7&&x<1.7&&z>-6.3&&z<-3.85)possibilities.push(Math.min(1.58,Math.max(0,(-z-3.85)*.64)));
  if(x>-3.2&&x<3.2&&z>-10&&z<-6.3)possibilities.push(1.58);
  if(x>2.2&&x<5.25&&z>-6.45&&z<-5.55)possibilities.push(1.58+Math.max(0,Math.min(1,(x-2.2)/3.05))*1.65);
  if(x>5.1&&x<13.2&&z>-5.85&&z<.45)possibilities.push(3.25);
  return possibilities.filter(y=>y<=previous+.38).sort((a,b)=>b-a)[0]??previous;
}

export function blocked(x,z,h){
  const radius=.27;
  if(x<-14.1||x>14.1||z<-10.1||z>10.1)return true;
  for(const [i,[x1,x2,z1,z2]] of colliders.entries()){
    if((i===0?h<2.2:i===2?h<1.5:true)&&x+radius>x1&&x-radius<x2&&z+radius>z1&&z-radius<z2)return true;
  }
  for(const [x1,x2,z1,z2] of legs){
    if(h<2.7&&x+radius>x1&&x-radius<x2&&z+radius>z1&&z-radius<z2)return true;
  }
  return false;
}

export function move(pos,dx,dz){
  const next={...pos};
  const nx=next.x+dx,hx=surface(nx,next.z,next.y);
  if(!blocked(nx,next.z,hx)&&hx-next.y<.4){next.x=nx;next.y=hx;}
  const nz=next.z+dz,hz=surface(next.x,nz,next.y);
  if(!blocked(next.x,nz,hz)&&hz-next.y<.4){next.z=nz;next.y=hz;}
  return next;
}
