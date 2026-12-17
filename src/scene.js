import {T,group,clear,pi,TAU,canvas} from './art.js'
import {buildRoom} from './room.js'
import {animal,furniture} from './models.js'
import {buildTree} from './pine.js'
import {clamp} from './state.js'
export function sceneUI(el,act){
 const renderer=new T.WebGLRenderer({canvas:el,antialias:true,preserveDrawingBuffer:true,alpha:true})
 renderer.setClearColor(0x321c1b)
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(46,1,.08,60),ray=new T.Raycaster()
 const room=buildRoom(scene),tree=group(scene,1.28,0,-2.61)
 const players=new Map(),objects=new Map()
 const spots={tree:[1.29,3.76,-.93],tv:[4.52,2.36,-3.17],photo:[5.14,4.42,-4.47],fire:[-4.48,1.58,-3.13]}
 function hitbox(key,x,y,z,w,h,d){
 const target=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshBasicMaterial({visible:false}))
 target.position.set(x,y,z);target.userData.target=key;scene.add(target)
 }
 hitbox('tv',4.81,1.91,-3.93,3.11,2.19,1.39);hitbox('photo',5.14,4.43,-4.6,3.85,1.78,.52);hitbox('fire',-4.54,1.4,-3.92,3.66,2.82,1.5)
 tree.userData.target='tree'
 const particles=new T.Points(new T.BufferGeometry(),new T.PointsMaterial({size:.071,vertexColors:true,transparent:true,blending:T.AdditiveBlending,depthWrite:false}))
 const coords=new Float32Array(1800),colors=new Float32Array(1800)
 for(let i=0;i<600;i++)new T.Color([0xffbf36,0xff596b,0x77eeee,0xfff5a9,0xf2acff,0xffeeaa][Math.floor(i/100)]).toArray(colors,i*3)
 particles.geometry.setAttribute('position',new T.BufferAttribute(coords,3));particles.geometry.setAttribute('color',new T.BufferAttribute(colors,3))
 particles.frustumCulled=false;scene.add(particles)
 const thumbCache=new Map()
 let burst=0,tick=()=>{},treeVersion,zoom=1,az=0,elev=0,focus=null,pressed=null,drag=null,last=0,reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
 const home=()=>{zoom=1;az=0;elev=0;focus=null}
 function resize(){
 camera.aspect=el.clientWidth/el.clientHeight
 renderer.setPixelRatio(Math.min(1.65,devicePixelRatio,1800/el.clientWidth))
 renderer.setSize(el.clientWidth,el.clientHeight,false)
 }
 new ResizeObserver(resize).observe(el);resize()
 function update(room,people,me){
 const hash=JSON.stringify(room.tree)
 if(treeVersion!==hash){treeVersion=hash;clear(tree);tick=buildTree(tree,room.tree)}
 const active=room.items.filter(i=>!i.stored)
 for(const [id,g] of objects)if(!active.some(i=>i.id===id)){scene.remove(g);clear(g);objects.delete(id)}
 for(const item of active){
 let g=objects.get(item.id)
 if(!g){g=group(scene);g.add(furniture(item));g.userData.target=item.id;objects.set(item.id,g)}
 if(item.kind==='photo'){
 const i=active.filter(j=>j.kind==='photo').indexOf(item)
 g.position.set(3.807+i%4*.89,4.272+Math.abs(i%4-1.5)*.135-Math.floor(i/4)*.979,-4.509)
 g.rotation.z=(i%2-.5)*.23
 }else if(item.kind==='light'){
 const i=active.filter(j=>j.kind==='light').indexOf(item),h=1.32+(i*1.17)%2.65,a=Math.sin(i*2.28-.35)*1.02,r=2.19-.35*h
 g.position.set(1.28+Math.sin(a)*r,h,-2.61+Math.cos(a)*r)
 }else{
 g.position.set(item.x,item.y||0,item.z);g.rotation.y=item.r;g.scale.setScalar(item.s)
 }
 }
 for(const [id,g] of players)if(!people.some(m=>m.id===id)){scene.remove(g);clear(g);players.delete(id)}
 for(const person of people){
 let g=players.get(person.id)
 if(!g){g=group(scene,person.x,0,person.z);players.set(person.id,g)}
 if(g.userData.kind!==person.animal){clear(g);g.add(animal(person.animal));g.userData.kind=person.animal}
 g.userData.to=new T.Vector3(person.x,0,person.z)
 g.userData.target=person.id===me?'self':'friend:'+person.id
 }
 }
 function pick(e){
 ray.setFromCamera({x:e.clientX/el.clientWidth*2-1,y:1-e.clientY/el.clientHeight*2},camera)
 const dest=ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),0),new T.Vector3())
 let key,point
 for(const hit of ray.intersectObjects(scene.children,true)){
 let m=hit.object
 if(m.isSprite||m.isPoints||m.material.opacity<1)continue
 while(m&&!m.userData.target)m=m.parent
 if(m){key=m.userData.target;point=hit.point;break}
 }
 return {key,dest,point}
 }
 const touches=new Map()
 let pinch=0
 const distance=()=>Math.hypot(...[0,1].map(i=>[...touches.values()][0][i]-[...touches.values()][1][i]))
 el.onpointerdown=e=>{
 el.setPointerCapture(e.pointerId)
 touches.set(e.pointerId,[e.clientX,e.clientY])
 if(touches.size===2){pressed=null;pinch=distance();return}
 const {key}=pick(e)
 pressed={x:e.clientX,y:e.clientY,az,elev,key,moved:false}
 }
 el.onpointermove=e=>{
 if(!touches.has(e.pointerId))return
 touches.set(e.pointerId,[e.clientX,e.clientY])
 if(touches.size===2){let d=distance();zoom=clamp(zoom*d/(pinch||1),.76,2.35);pinch=d;return}
 if(!pressed)return
 const dx=e.clientX-pressed.x,dy=e.clientY-pressed.y
 if(!pressed.moved&&Math.hypot(dx,dy)<6)return
 pressed.moved=true
 if(drag&&pressed.key===drag){
 const {dest}=pick(e);if(dest)act('drag',dest)
 }else{
 az=clamp(pressed.az-dx*.004,-.94,.94);elev=clamp(pressed.elev+dy*.006,-.22,.78)
 }
 }
 el.onpointerup=e=>{
 touches.delete(e.pointerId)
 if(pressed&&!pressed.moved){const {key,dest,point}=pick(e);act(key||'walk',key==='tree'?point:dest)}
 if(pressed?.moved&&drag===pressed.key)act('drop')
 pressed=null
 }
 el.onpointercancel=e=>{touches.delete(e.pointerId);pressed=null}
 el.onwheel=e=>{e.preventDefault();zoom=clamp(zoom*Math.exp(-e.deltaY*.0009),.76,2.35)}
 function frame(ms){
 requestAnimationFrame(frame)
 if(document.hidden||ms-last<1000/42)return
 const dt=Math.min(.08,(ms-last)/1000);last=ms
 const t=ms/1000
 const mobile=camera.aspect<.91
 const center=focus||[0,1.83,-1.31]
 const radius=mobile?9.7:10.56
 camera.position.set(Math.sin(az)*radius,4.16+elev*4.18,-1.31+Math.cos(az)*radius)
 camera.lookAt(...center)
 camera.fov=2*Math.atan(Math.tan(44*pi/360)*Math.max(1,1.68/camera.aspect)**(mobile?.72:.84)/zoom)*180/pi
 const editing=mobile&&!document.getElementById('panel').hidden
 if(editing){
 const w=el.clientWidth,h=el.clientHeight
 camera.setViewOffset(w,h,0,h*(focus?.215:.20),w,h)
 }else if(camera.view?.enabled)camera.clearViewOffset()
 camera.updateProjectionMatrix()
 if(!reduce)room(t)
 tick(reduce?0:t)
 for(const [id,g] of players){
 const d=g.userData.to.clone().sub(g.position),walk=d.length()>.033
 if(walk)g.position.add(d.clampLength(0,dt*3.26))
 const model=g.children[0].children[0]
 const angle=walk?Math.atan2(d.x,d.z):az
 model.rotation.y+=Math.atan2(Math.sin(angle-model.rotation.y),Math.cos(angle-model.rotation.y))*.19
 model.position.y=reduce?0:walk?.112*Math.abs(Math.sin(t*11)):.014*Math.sin(t*3)
 model.rotation.z=walk?.081*Math.sin(t*11):0
 }
 particles.visible=t<burst&&!reduce
 if(particles.visible){
 for(let i=0;i<600;i++){
 const n=Math.floor(i/100),f=(t*.69+n*.31)%1,a=TAU*i/100,r=(i%2?1.53:.936)*Math.sin(f*pi*.611)
 coords[i*3]=-4.39+n*1.74+Math.cos(a)*r
 coords[i*3+1]=3.93+Math.sin(a)*r-f*f+(n%2)*.68
 coords[i*3+2]=.667+Math.sin(i*21)*f
 }
 particles.geometry.attributes.position.needsUpdate=true
 }
 renderer.render(scene,camera)
 camera.updateMatrixWorld()
 for(const node of document.querySelectorAll('[data-spot]')){
 const key=node.dataset.spot,m=objects.get(key)||players.get(key)
 if(!spots[key]&&!m){node.hidden=true;continue}
 const v=m?m.position.clone():new T.Vector3(...spots[key]);if(m)v.y+=players.has(key)?2.128:.326
 v.project(camera)
 node.style.left=(v.x+1)*50+'%';node.style.top=(1-v.y)*50+'%'
 node.hidden=Math.abs(v.x)>.912||Math.abs(v.y)>.741||v.z>1
 }
 }
 requestAnimationFrame(frame)
 // Reuse one WebGL context to generate thumbnails of actual models on demand.
 function thumbnail(kind){
 if(thumbCache.has(kind))return thumbCache.get(kind)
 const temp=new T.Scene()
 const object=typeof kind==='number'?animal(kind):furniture({kind})
 temp.add(object,new T.HemisphereLight(0xffeee1,0xffdfc4,2))
 const key=new T.DirectionalLight(0xfffaf2,2.1);key.position.set(-4,7,6);temp.add(key)
 const bbox=new T.Box3()
 object.updateMatrixWorld(true)
 object.traverse(o=>{if(o.isMesh&&!o.material.transparent)bbox.expandByObject(o)})
 const s=bbox.getSize(new T.Vector3()),a=bbox.getCenter(new T.Vector3())
 const w=Math.max(s.x*1.08,s.y+.12*s.z,s.z*.84)*.561
 const cam=new T.OrthographicCamera(-w,w,w,-w,.01,50)
 cam.position.set(a.x+2,a.y+2,a.z+9);cam.lookAt(a)
 renderer.setPixelRatio(1);renderer.setSize(148,148,false);renderer.setClearColor(0,0)
 renderer.render(temp,cam)
 const url=el.toDataURL()
 thumbCache.set(kind,url);clear(object)
 renderer.setClearColor(0x321c1b,1);resize()
 return url
 }
 return {thumbnail,update,home,select:id=>drag=id,fire:(sec=12)=>{burst=performance.now()/1000+sec},closeup:v=>{focus=v;zoom=v?1.46:1;az=0;elev=0},zoom:k=>zoom=clamp(zoom*k,.76,2.35),reduce:()=>reduce=!reduce}
}
