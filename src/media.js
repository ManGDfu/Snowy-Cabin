import {canvas,drawCover} from './art.js'
export function choose(multiple=false,accept='image/*'){
 return new Promise(resolve=>{
 const f=document.createElement('input');f.type='file';f.multiple=multiple;f.accept=accept
 f.onchange=()=>resolve([...f.files]);f.oncancel=()=>resolve([]);f.click()
 })
}
export async function readImage(file){
 const img=new Image(),url=URL.createObjectURL(file)
 try{img.src=url;await img.decode();return img}finally{URL.revokeObjectURL(url)}
}
export async function small(file){
 return compress(await readImage(file))
}
export const compress=img=>canvas(512,512,c=>{c.fillStyle='#ffecd4';c.fillRect(0,0,512,512);drawCover(c,img,0,0,512,512)}).toDataURL('image/jpeg',.83)
export function download(url,name){
 const a=document.createElement('a');a.href=url;a.download='雪夜小屋-'+name;a.click()
}
export function record(canvas,seconds,onDone){
 const type=['video/mp4;codecs=avc1.42E01E','video/webm;codecs=vp9','video/webm','video/mp4'].find(t=>window.MediaRecorder?.isTypeSupported(t))
 if(!type||!canvas.captureStream)throw Error('当前浏览器不支持视频录制，请使用新版 Edge 或 Chrome')
 const stream=canvas.captureStream(25),chunks=[]
 const recorder=new MediaRecorder(stream,{mimeType:type,videoBitsPerSecond:6500000})
 const stop=()=>{if(recorder.state!=='inactive')recorder.stop()}
 recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)}
 recorder.onstop=()=>{
 stream.getTracks().forEach(t=>t.stop())
 if(!chunks.length){onDone(false);return}
 const url=URL.createObjectURL(new Blob(chunks,{type}));download(url,'雪夜.'+(type.includes('mp4')?'mp4':'webm'));setTimeout(()=>URL.revokeObjectURL(url),60000);onDone(true)
 }
 recorder.start();setTimeout(stop,seconds*1000)
 return stop
}
export const accessoryNames=['经典红帽','松绿帽','粉绒帽','红白围巾','格纹围巾','小鹿角','蝴蝶结','金星']
function paint(c,type){
 const white='#fff8e7',red='#cc2836',brown='#793f25',gold='#efac35'
 function oval(x,y,a,b,color,r=0){c.fillStyle=color;c.beginPath();c.ellipse(x,y,a,b,r,0,Math.PI*2);c.fill()}
 function path(d,col){c.fillStyle=col;c.fill(new Path2D(d))}
 function line(d,col,w){c.strokeStyle=col;c.lineWidth=w;c.lineJoin=c.lineCap='round';c.stroke(new Path2D(d))}
 function fluff(x,y,r){oval(x,y,r,r,white);for(let i=0;i<14;i++)oval(x+Math.cos(i*.45)*r*.84,y+Math.sin(i*.45)*r*.84,r*.26,r*.26,white)}
 c.shadowColor='#3d181b55';c.shadowBlur=12;c.shadowOffsetY=7
 if(type<=2){
 const color=[red,'#107359','#f18fa6'][type]
 path('M-210 89 Q-163 -119 3 -163 Q131 -194 242 -2 L151 37 L81 -22 L188 99 Z',color)
 c.shadowColor='transparent'
 path('M81 -25 Q159 16 205 -30 L240 -5 L157 39 Z','#58102666')
 line('M-151 4 Q-96 -104 17 -125','#ffffff4a',17)
 fluff(225,18,56)
 line('M-212 91 Q-17 40 202 101','#c3a89a',98)
 line('M-212 87 Q-17 36 202 97',white,94)
 for(let i=0;i<=20;i++)oval(-210+i*20.7,88-26*Math.sin(i/20*Math.PI),29,52,white)
 if(type===1){oval(92,40,42,19,'#304c24',-.6);oval(137,48,41,19,'#175e36',.42);oval(115,59,20,20,red)}
 }else if(type<=4){
 const col=type===3?red:'#115a4d'
 line('M105 4 Q143 75 182 176',col,90)
 line('M-207 -68 Q7 35 207 -68',col,114)
 c.shadowColor='transparent'
 for(let i=-4;i<=4;i++){
 c.save();c.translate(i*49,-15-i*i*3);c.rotate(-i*.117)
 c.fillStyle=type===3?white:gold;c.fillRect(-10,-55,20,109);c.restore()
 }
 if(type===4)line('M-207 -68 Q7 35 207 -68',red,28)
 for(let i=0;i<6;i++)line('M'+(154+i*13)+' 185 l14 39',white,8)
 }else if(type===5){
 for(let k of [-1,1]){c.save();c.scale(k,1);line('M100 75 Q189 -12 172 -156 M163 -58 L227 -102 M169 -24 L102 -101',brown,34);oval(116,35,63,31,'#166643',-.55);oval(106,32,19,19,red);oval(144,47,18,18,red);c.restore()}
 }else if(type===6){
 for(let k of [-1,1]){c.save();c.scale(k,1);path('M0 0 L188 -111 Q247 -31 194 98 Z',red);path('M0 0 L175 172 L101 146 L93 212 Z',red);c.restore()}
 oval(0,0,58,53,gold)
 }else path('M0 -192 L52 -67 L189 -56 L85 32 L119 169 L0 90 L-119 169 L-85 32 L-189 -56 L-52 -67 Z',gold)
}
export function portrait(cv,img){
 const parts=[{type:0,x:510,y:270,s:1,r:-8}]
 let selected=0,drag=null
 const c=cv.getContext('2d'),background={x:512,y:512,s:1,r:0,type:-1}
 function active(){return parts[selected]||background}
 function draw(){
 c.fillStyle='#ffebd0';c.fillRect(0,0,1024,1024)
 for(let p of [background,...parts]){
 c.save();c.translate(p.x,p.y);c.rotate(p.r*Math.PI/180);c.scale(p.s,p.s)
 if(p===background){
 const scale=Math.max(1024/img.width,1024/img.height);c.drawImage(img,-img.width*scale/2,-img.height*scale/2,img.width*scale,img.height*scale)
 }else paint(c,p.type)
 c.restore()
 }
 }
 cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,active().x,active().y]}
 cv.onpointermove=e=>{if(!drag)return;const p=active();p.x=drag[2]+(e.clientX-drag[0])*1024/cv.clientWidth;p.y=drag[3]+(e.clientY-drag[1])*1024/cv.clientWidth;draw()}
 cv.onpointerup=cv.onpointercancel=()=>drag=null
 draw()
 return {parts,active,select:i=>selected=i,add:type=>{if(parts.length>=15)return;parts.push({type,x:512,y:[3,4].includes(type)?751:306,s:1,r:0});selected=parts.length-1;draw()},remove:()=>{if(selected>=0)parts.splice(selected,1);selected=parts.length-1;draw()},draw}
}
