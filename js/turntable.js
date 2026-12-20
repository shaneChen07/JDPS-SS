'use strict'
// A small software renderer for school devices without a WebGL context.
// It projects the original Three.js equipment and character meshes, including
// their face decals. Only redraw the turntable when the model or angle changes.
function makeTurntable(ocean=false){
 const canvas=document.createElement('canvas'), ctx=canvas.getContext('2d',{alpha:true})
 const textures=new WeakMap(), vp=new THREE.Matrix4(), mvp=new THREE.Matrix4(), normal=new THREE.Matrix3()
 const p=new THREE.Vector3(), n=new THREE.Vector3(), light=new THREE.Vector3(.54,.72,.62).normalize()
 let width,height,depth,image,rgba,buffer=new Float32Array(4096)
 function setSize(w,h){
  width=canvas.width=w;height=canvas.height=h;image=ctx.createImageData(w,h)
  rgba=image.data;depth=new Float32Array(w*h)
 }
 function pixels(tex){
  if(!tex?.image?.getContext)return null
  if(!textures.has(tex)){
   const c=tex.image; textures.set(tex,c.getContext('2d').getImageData(0,0,c.width,c.height))
  }
  return textures.get(tex)
 }
 function draw(o,mat=o.material,lo=0,hi=0){
  const g=o.geometry,m=mat
  if(!m?.color||m.opacity<.05||!g.attributes.normal)return
  const pos=g.attributes.position,nor=g.attributes.normal,uv=g.attributes.uv,indices=g.index?.array
  const colors=m.vertexColors?g.attributes.color?.array:null
  const texture=uv&&pixels(m.map), end=indices?indices.length:pos.count
  const tint=o.tint, red=m.color.r*255*(tint?tint.r:1),green=m.color.g*255*(tint?tint.g:1),blue=m.color.b*255*(tint?tint.b:1)
  const metal=m.metalness||0,lightness=(m.emissiveIntensity||0)*(m.emissive?.getHSL({}).l||0)
  if(buffer.length<pos.count*6)buffer=new Float32Array(pos.count*6)
  const v=buffer
  mvp.multiplyMatrices(vp,o.matrixWorld);normal.getNormalMatrix(o.matrixWorld)
  for(let i=0;i<pos.count;i++){
   p.fromBufferAttribute(pos,i).applyMatrix4(mvp);n.fromBufferAttribute(nor,i).applyMatrix3(normal)
   const b=i*6
   v[b]=(1+p.x)*width*.5;v[b+1]=(1-p.y)*height*.5;v[b+2]=p.z
   n.normalize()
   const k=n.dot(light),rim=Math.max(0,-n.x*.68+n.y*.56-n.z*.48)
   v[b+3]=m.isMeshBasicMaterial?1:(ocean?.669:.735)+.375*k+.027*n.y+.078*Math.max(k,0)+rim*.21+lightness*.36
   v[b+4]=(8+metal*110)*Math.pow(Math.max(0,.27*n.x+.45*n.y+.85*n.z),22)+rim*rim*21
   v[b+5]=m.isMeshBasicMaterial?0:Math.pow(Math.max(0,n.y*.48-n.x*.83-n.z*.28),4)*28
  }
  const rep=texture&&m.map.wrapS===THREE.RepeatWrapping,top=hi?Math.min(end,hi):end
  for(let i=lo;i<top;i+=3){
   const a=(indices?indices[i]:i)*6,b=(indices?indices[i+1]:i+1)*6,c=(indices?indices[i+2]:i+2)*6
   if(ocean&&(v[a+2]>1||v[b+2]>1||v[c+2]>1))continue
   const x=v[a],y=v[a+1],bx=v[b],by=v[b+1],cx=v[c],cy=v[c+1]
   const ax=bx-x,ay=by-y,dx=cx-x,dy=cy-y,den=ax*dy-ay*dx
   if((den>0&&m.side!==THREE.DoubleSide)||Math.abs(den)<.00001)continue
   const x0=Math.max(0,Math.floor(Math.min(x,bx,cx))),x1=Math.min(width-1,Math.ceil(Math.max(x,bx,cx)))
   const y0=Math.max(0,Math.floor(Math.min(y,by,cy))),y1=Math.min(height-1,Math.ceil(Math.max(y,by,cy)))
   const db=dy/den,dc=-ay/den
   const colorR=colors?red*colors[a/2]:red,colorG=colors?green*colors[a/2+1]:green,colorB=colors?blue*colors[a/2+2]:blue
   for(let j=y0;j<=y1;j++){
    const yy=j+.5-y
    let u=((x0+.5-x)*dy-yy*dx)/den,w=(ax*yy-ay*(x0+.5-x))/den
    for(let l=x0;l<=x1;l++,u+=db,w+=dc){
     const f=1-u-w
     if(f<0||u<0||w<0)continue
     const at=j*width+l,z=v[a+2]*f+v[b+2]*u+v[c+2]*w-(m.polygonOffset?.000062:0)
     if(z>depth[at]||z<=-1||z>=1)continue
     const k=v[a+3]*f+v[b+3]*u+v[c+3]*w,q=v[a+4]*f+v[b+4]*u+v[c+4]*w,e=v[a+5]*f+v[b+5]*u+v[c+5]*w
     let r=colorR*k+q+e,gc=colorG*k+q*.89+e*.84,bc=colorB*(k*.93+.074)+q*.82+e*.7,alpha=m.opacity
     if(ocean&&W3.night&&!lightness){r*=.5;gc*=.61;bc=bc*.79+16}
     if(texture){
      let s=uv.getX(a/6)*f+uv.getX(b/6)*u+uv.getX(c/6)*w
      let t=uv.getY(a/6)*f+uv.getY(b/6)*u+uv.getY(c/6)*w
      if(rep){s*=m.map.repeat.x;t*=m.map.repeat.y;s-=Math.floor(s);t-=Math.floor(t)}
      const xx=Math.floor((texture.width-1)*Math.min(1,Math.max(0,s))),yy=Math.floor((texture.height-1)*Math.min(1,Math.max(0,1-t)))
      const index=(yy*texture.width+xx)*4,sample=texture.data
      alpha*=sample[index+3]/255
      if(alpha<.01)continue
      r*=sample[index]/255;gc*=sample[index+1]/255;bc*=sample[index+2]/255
     }
     const index=at*4,under=(1-alpha)*rgba[index+3]/255,combined=under+alpha
     rgba[index]=(alpha*r+rgba[index]*under)/combined
     rgba[index+1]=(alpha*gc+rgba[index+1]*under)/combined
     rgba[index+2]=(alpha*bc+rgba[index+2]*under)/combined
     rgba[index+3]=combined*255
     if(m.depthWrite)depth[at]=z
    }
   }
  }
 }

 const hp=new THREE.Matrix4(),frustum=new THREE.Frustum(),sphere=new THREE.Sphere(),world=new THREE.Matrix4(),piece=new THREE.Matrix4()
 const mesh={geometry:null,material:null,matrixWorld:world,tint:null},color=new THREE.Color(),shade=new THREE.Color()
 let targetW=1,targetH=1
 function render(scene,camera){
  const far=ocean&&isOverview(), dragging=ocean&&(CAM.tw||canvas.classList.contains('dragging'))
  if(ocean){
   const f=Math.min(dragging?.67:1.62,1600/targetW,1430/targetH)
   const w=Math.max(1,Math.round(targetW*f)),h=Math.max(1,Math.round(targetH*f))
   if(width!==w||height!==h)setSize(w,h)
  }
  depth.fill(Infinity);rgba.fill(0);scene.updateMatrixWorld(true);camera.updateMatrixWorld(true)
  vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
  frustum.setFromProjectionMatrix(vp)
  // Intersect each scanline with the sea so underwater foundations stay submerged.
  if(ocean){
   const inv=hp.copy(vp).invert().elements
   for(let y=0;y<height;y++){
    const worldY=(1-2*(y+.5)/height)*inv[5]+inv[13],z=-worldY/inv[9]
    if(z<1&&z>0)depth.fill(z+.000001,y*width,y*width+width)
   }
  }
  const translucent=[]
  const accept=(g,m)=>{
   if(!g.boundingSphere)g.computeBoundingSphere()
   sphere.copy(g.boundingSphere).applyMatrix4(m)
   if(ocean&&sphere.radius<camera.position.y*(dragging?.0018:.00057))return false
   return frustum.intersectsSphere(sphere)
  }
  const process=o=>{
   const g=o.geometry,m=o.material
   if(!g||!m||o.userData.sea)return
   if(ocean){
    if(o.userData.far&&!far||o.userData.localOnly&&far)return
    if(o.isInstancedMesh){
     mesh.geometry=g;mesh.material=m
     for(let k=0;k<o.count;k++){
      o.getMatrixAt(k,piece);world.multiplyMatrices(o.matrixWorld,piece)
      if(!accept(g,world))continue
      if(o.instanceColor){o.getColorAt(k,color);mesh.tint=color}else mesh.tint=null
      draw(mesh)
     }
     return
    }
    if(!accept(g,o.matrixWorld))return
   }
   if(Array.isArray(m)){for(const gr of g.groups)if(m[gr.materialIndex])draw(o,m[gr.materialIndex],gr.start,gr.start+gr.count);return}
   if(m.transparent)translucent.push(o);else draw(o)
  }
  function visit(o){
    if(!o.visible||ocean&&o.userData.localOnly&&far)return
    if(o.isMesh)process(o)
    for(const child of o.children)visit(child)
  }
  visit(scene)
  translucent.sort((a,b)=>a.renderOrder-b.renderOrder).forEach(m=>draw(m))
  // Contact shading at silhouettes and near surfaces
  if(!ocean||!dragging){
   const step=Math.max(1,Math.round(width/485)),extent=step*2,near=camera.near,farZ=camera.far
   const invClip=(1/near-1/farZ)*.5,station=ocean?CAM.r:camera.position.z
   const bias=(ocean ? .024 : station*.004)/(invClip*station*station),scale=1/Math.max(bias*7,.00000001)
   for(let j=extent;j<height-extent;j++)for(let x=extent,i=j*width+x;x<width-extent;x++,i++){
    const at=i*4
    if(rgba[at+3]<220)continue
    const dz=depth[i]-bias
    const a=Math.max(0,Math.min(1,(dz-depth[i+step])*scale)),b=Math.max(0,Math.min(1,(dz-depth[i-step])*scale))
    const c=Math.max(0,Math.min(1,(dz-depth[i+width*step])*scale)),d=Math.max(0,Math.min(1,(dz-depth[i-width*step])*scale))
    const sh=Math.min(.30,.094*(a+b+c+d)+.052*Math.max(0,Math.min(1,(dz-bias-depth[i-extent+width*extent])*scale)))
    rgba[at]*=1-sh;rgba[at+1]*=1-sh*.88;rgba[at+2]*=1-sh*.65
   }
  }
  ctx.putImageData(image,0,0)
 }
 return {domElement:canvas,cpu:true,render,setSize:ocean?((w,h)=>{targetW=w;targetH=h}):setSize,shadowMap:{autoUpdate:true},setPixelRatio(){},setClearColor(){},dispose(){},forceContextLoss(){}}
}
