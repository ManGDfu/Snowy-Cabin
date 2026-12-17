import {T,group,box,ball,cyl,bar,star,bright,glow,shade,batch,ring,pi,TAU,cream,gold,red,green,oak,dark,canvas,plane,rng,shadowLight} from './art.js'
import {candle} from './models.js'
const rand=rng(23)
function snowflake(c,x,y,s,color){
 c.save();c.translate(x,y);c.scale(s,s);c.strokeStyle=color;c.lineWidth=.073;c.lineCap='round'
 for(let i=0;i<8;i++){
 c.rotate(pi/4);c.beginPath();c.moveTo(0,0);c.lineTo(0,1)
 for(const k of [-1,1]){c.moveTo(0,.56);c.lineTo(.208*k,.8)}
 c.stroke()
 }
 c.restore()
}
function rug(c,w,h){
 c.fillStyle='#a12021';c.fillRect(0,0,w,h)
 for(const [d,col,t] of [[3,'#ebb362',8],[34,'#133d33',48],[59,'#ffce88',4],[73,'#f1ad5f',5],[114,'#e7a356',2]]){
 c.strokeStyle=col;c.lineWidth=t;c.strokeRect(d,d,w-2*d,h-2*d)
 }
 for(let x=33;x<w;x+=52)for(const y of [34,h-34])snowflake(c,x,y,17,'#ffce88')
 for(let y=86;y<h-65;y+=52)for(const x of [34,w-34])snowflake(c,x,y,16,'#ffce88')
 for(let x=151;x<w-95;x+=122)for(let y=155;y<h-90;y+=113)snowflake(c,x,y,16,'#ca5533')
 c.save();c.translate(w/2,h/2);c.scale(1.32,1);c.rotate(pi/4)
 for(const [d,col] of [[188,'#f6b46a'],[180,'#962722'],[158,'#efb065'],[152,'#17433a'],[129,'#f4b56b'],[121,'#8b1620']]){
 c.fillStyle=col;c.fillRect(-d,-d,d*2,d*2)
 }
 c.restore()
 snowflake(c,w/2,h/2,114,'#edb371')
 for(let x of [222,w-222])for(let y of [208,h-208,h/2])snowflake(c,x,y,54,'#fdcb89')
 for(let i=0;i<98000;i++){c.fillStyle=rand()<.5?'#fff1':'#28131e22';c.fillRect(rand()*w,rand()*h,3,1.6)}
}
function floor(c,w,h){
 const rows=21
 for(let i=0;i<rows;i++){
 const y=i*h/rows
 for(let x=-rand()*485;x<w;x+=512){
 c.fillStyle=['#b66c41','#c17a46','#a95b34','#b96138','#b86a40'][Math.floor(rand()*5)]
 c.fillRect(x,y,513,h/rows+1)
 for(let k=0;k<95;k++){
 const b=y+rand()*h/rows
 c.strokeStyle=rand()>.6?'#ffddaa18':'#45231d19';c.lineWidth=rand()*3
 c.beginPath();c.moveTo(x,b);c.quadraticCurveTo(x+rand()*400,b+rand()*14-7,x+511,b);c.stroke()
 }
 c.strokeStyle='#592d2466';c.lineWidth=3;c.strokeRect(x,y,512,h/rows)
 c.fillStyle='#ffdea355';c.fillRect(x,y+3,511,2)
 }
 }
}
function night(c,w,h){
 let sky=c.createLinearGradient(0,0,0,h);sky.addColorStop(0,'#091236');sky.addColorStop(.6,'#294d97');sky.addColorStop(1,'#ee8a97')
 c.fillStyle=sky;c.fillRect(0,0,w,h)
 for(let i=0;i<260;i++){c.fillStyle='#fff9e2';c.beginPath();c.arc(rand()*w,rand()*h,.4+rand()*1.6,0,TAU);c.fill()}
 c.shadowColor='#ffeeaa';c.shadowBlur=33;c.fillStyle='#fff7c6';c.beginPath();c.arc(326,170,47,0,TAU);c.fill();c.shadowBlur=0
 for(let i=0;i<3;i++){
 c.fillStyle=['#566cb0','#2e4886','#869dd1'][i];c.beginPath();c.moveTo(0,h)
 for(let x=0;x<w+100;x+=62)c.lineTo(x,h*(.45+i*.154)+Math.cos(x/128+i)*55+rand()*49)
 c.lineTo(w,h);c.fill()
 }
 for(let i=0;i<38;i++){
 const x=rand()*w,y=rand()*161+h*.742,s=rand()*133+48
 for(let j=0;j<3;j++)for(const k of [0,1]){
 c.fillStyle=k?'#bddcff':'#172e58'
 c.beginPath();c.moveTo(x,y-s+j*s*.234);c.lineTo(x-s*.197,y-s*.549+j*s*.234-k*s*.143);c.lineTo(x+s*.197,y-s*.549+j*s*.234-k*s*.143);c.fill()
 }
 }
 for(let i=0;i<10;i++){
 const x=rand()*w,y=h*.808+rand()*104
 c.fillStyle='#503553';c.fillRect(x,y,86,68)
 c.fillStyle='#f9fbff';c.beginPath();c.moveTo(x-10,y);c.lineTo(x+42,y-42);c.lineTo(x+99,y);c.fill()
 c.fillStyle='#ffbc52';c.shadowColor='#ff9e22';c.shadowBlur=17
 for(let k=0;k<3;k++)c.fillRect(x+8+k*26,y+12,15,21)
 c.shadowBlur=0
 }
}
function chain(p,x,y,z,width,dip,n){
 let prev
 for(let i=0;i<=n;i++){
 const b=i/n,xx=x+width*b,yy=y-dip*Math.sin(pi*b)
 if(prev)bar(p,green,prev,[xx,yy,z],.039)
 prev=[xx,yy,z]
 ball(p,bright(i%3?0xffef97:0xffb747),xx,yy-.058,z,.058)
 glow(p,xx,yy-.058,z+.055,.53)
 }
}
function hearth(p,fx){
 const g=group(p,-4.51,0,-4.26)
 box(g,0x7e3023,0,3.63,-.282,3.55,7.26,.69)
 for(let i=0;i<24;i++)for(let j=0;j<6;j++){
 let x=-1.55+j*.614+(i%2)*.29
 if(x>1.7)continue
 box(g,[0xab4931,0xb2573d,0x973d2f][Math.floor(rand()*3)],x,.14+i*.3,.081,.593,.277,.099)
 }
 box(g,0x351919,0,1.119,.19,2.314,2.16,.18)
 for(let k of [-1,1])for(let i=0;i<7;i++)box(g,i%2?0xc96546:0xaf513e,1.443*k,i*.292+.161,.291,.622,.276,.65,.024)
 box(g,0xba6042,0,2.259,.271,3.56,.44,.728)
 box(g,oak,0,.124,.574,3.97,.248,1.881,.038)
 box(g,0x6c301b,0,2.582,.268,4.187,.257,1.183,.047)
 box(g,0xbc6a36,0,2.713,.277,4.27,.073,1.22,.015)
 for(let i=-2;i<3;i++)bar(g,0x53211a,[-.93,.424,.78+i*.13],[.93,.34+rand()*.232,.78-i*.115],.123)
 const f=group(fx,-4.51,.441,-3.61)
 const flameGeo=new T.LatheGeometry([[0,0],[.68,.018],[.96,.131],[.99,.218],[.82,.393],[.54,.56],[.31,.68],[.15,.83],[0,1]].map(v=>new T.Vector2(...v)),14)
 for(let i=0;i<18;i++){
 const layer=Math.floor(i/6),x=(i%6-2.5)*.265+layer*.034
 const m=new T.Mesh(flameGeo,bright([0xff5413,0xffa215,0xffe764][layer]))
 m.position.set(x,.028,layer*.206)
 m.scale.set(.228-layer*.021,(.57+Math.cos(x*2)*.52+rand()*.21)*(1.23-layer*.34),.194)
 m.userData.size=m.scale.y;f.add(m)
 }
 for(let i=0;i<4;i++){
 bar(g,0x37211e,[-.865+i*.562,.313,1.211],[-.865+i*.562,.652,1.211],.035)
 }
 bar(g,0x271416,[-1.04,.522,1.21],[1.04,.522,1.21],.04)
 for(let i=-1;i<=1;i++)bar(g,0x58301b,[-.894,.441+i*.059,1.156],[.954,.452-i*.077,1.157],.078)
 glow(g,0,1,1.636,4.62,0xff6711)
 for(let i=0;i<3;i++){
 let s=group(g,-1.145+i*1.127,2.318,.963);s.rotation.z=-.24
 cyl(s,i===1?green:red,0,-.258,0,.17,.6,.158)
 ball(s,i===1?green:red,-.115,-.535,0,.257,.15,.156)
 cyl(s,cream,0,0,0,.198,.175)
 star(s,cream,0,-.291,.162,.092)
 }
 for(let i=0;i<44;i++){
 let a=i*TAU/44,x=Math.sin(a)*.952,y=4.14+Math.cos(a)*.952
 ball(g,i%2?0x16452c:0x2e6439,x,y,.373,.253,.229,.248)
 if(i%4===0){ball(g,red,x,y,.62,.098);ball(g,bright(0xffdf70),x+.114,y+.129,.612,.051)}
 }
 for(let k of [-1,1]){
 ball(g,red,k*.285,5.057,.713,.362,.218,.123).rotation.z=k*.29
 box(g,red,.149*k,4.835,.706,.222,.561,.08).rotation.z=k*.4
 candle(g,k*1.67,2.751,.392,.572);candle(g,k*1.376,2.759,.377,.291)
 }
 ball(g,red,0,5.029,.798,.15);chain(g,-1.91,2.639,.893,3.862,.172,16)
 shade(g,6.44,2.65,0,1.164)
 return f
}
export function buildRoom(scene){
 const p=group(scene),fx=group(scene)
 const ground=plane(p,canvas(2048,1536,floor),0,0,1.53,16.1,13.42,true);ground.rotation.x=-pi/2;ground.material.transparent=false
 const carpet=plane(p,canvas(1280,768,rug),0,.012,1.21,7.07,4.36,true)
 carpet.rotation.x=-pi/2;carpet.material.transparent=false
 for(let k=-1;k<=1;k++){
 const wall=group(p,k*8,0,k===0?-5.13:2.57);wall.rotation.y=-k*pi/2
 box(wall,0x174238,0,3.81,-.144,16.01,7.66,.26)
 for(let i=-16;i<16;i++){
 box(wall,i%2?0x683221:0x773521,i*.5+.25,.701,0,.492,1.406,.13)
 box(wall,0x163830,i*.5,4.404,0,.018,5.931,.021)
 }
 for(let y of [.128,1.427,6.287,7.26])box(wall,oak,0,y,.096,16,.18,.22)
 for(let j of [-7.58,7.58])box(wall,oak,j,3.61,.108,.406,7.26,.31)
 for(let i=0;i<3;i++)chain(wall,-7.56+i*5.04,6.313,.295,5.04,.68,18)
 }
 box(p,0x542f26,0,7.58,2.2,16,.22,15)
 const f=hearth(p,fx)
 const win=group(p,.209,3.699,-4.94)
 plane(win,canvas(1024,760,night),0,0,.08,5.44,4.29)
 for(let x of [-2.72,-1.36,0,1.36,2.72])box(win,oak,x,0,.213,Math.abs(x)>2?.23:.092,4.446,.23)
 for(let y of [-2.148,-.713,.714,2.148])box(win,oak,0,y,.211,5.64,Math.abs(y)>2?.22:.086,.252)
 box(win,0xac6035,0,-2.208,.267,5.862,.162,.73)
 for(let k of [-1,1])for(let i=0;i<5;i++){
 const m=cyl(win,i%2?0x94222b:0xae2d30,k*(2.788-i*.116),.04,.51,.188,4.569,.139);m.rotation.z=k*.057
 }
 chain(win,-2.57,2.16,.583,5.14,.526,22)
 const snowGeo=new T.BufferGeometry(),arr=new Float32Array(450)
 for(let i=0;i<arr.length;i+=3){arr[i]=(rand()-.5)*4.76;arr[i+1]=(rand()-.5)*4.15;arr[i+2]=.125}
 snowGeo.setAttribute('position',new T.BufferAttribute(arr,3))
 win.add(new T.Points(snowGeo,new T.PointsMaterial({color:0xfffaff,size:.031})))
 // Television and photo string
 const tv=group(p,4.81,0,-3.901)
 box(tv,oak,0,.568,0,3.38,.92,1.366,.056)
 box(tv,0xba6734,0,1.055,0,3.505,.144,1.463,.029)
 for(let k=-1;k<=1;k++){
 box(tv,0x683321,k*1.08,.565,.68,1,.676,.087,.041)
 ball(tv,gold,k*1.08,.665,.762,.068)
 }
 shade(tv,5.5,2.13)
 box(tv,dark,0,2.056,0,2.73,1.81,1.006,.168)
 box(tv,0xa96036,0,2.085,.471,2.639,1.732,.15,.075)
 box(tv,0x311f24,-.165,2.095,.577,2.139,1.432,.093,.046)
 for(let i=0;i<2;i++)cyl(tv,gold,1.109,2.578-i*.351,.607,.117,.087).rotation.x=pi/2
 for(let i=0;i<6;i++)box(tv,dark,1.109,1.514+i*.093,.555,.221,.034,.018)
 const screen=canvas(512,320,(c,w,h)=>{
 c.fillStyle='#0f3531';c.fillRect(0,0,w,h);snowflake(c,256,98,49,'#ffe09e')
 c.textAlign='center';c.fillStyle='#ffe8b9';c.font='bold 55px Georgia';c.fillText('Merry Christmas',256,223)
 })
 plane(tv,screen,-.164,2.103,.631,2.017,1.293)
 chain(p,3.364,5.178,-4.595,3.608,.403,12)
 for(let i=0;i<4;i++){
 let g=group(p,3.807+i*.89,4.272+Math.abs(i-1.5)*.135,-4.612);g.rotation.z=(i%2-.5)*.23
 box(g,cream,0,0,0,.763,.911,.057)
 box(g,[0x78302b,0x1a6052,0x453a58,0x944227][i],0,.039,.04,.651,.657,.018)
 star(g,cream,0,.034,.069,.21);box(g,oak,0,.465,.062,.078,.216,.09)
 }
 // Side bookcases
 for(let k of [-1,1]){
 const g=group(p,k*7.639,0,-2.73);g.rotation.y=-k*pi/2
 for(let i=0;i<6;i++){
 box(g,oak,0,.354+i*.929,0,3.007,.113,.828)
 if(i===5)break
 for(let j=0;j<14;j++){
 const h=.369+rand()*.41,x=-1.233+j*.186
 box(g,[red,0x1c393c,0xd09554,0x6a3423,0x2b5654][Math.floor(rand()*5)],x,.411+i*.929+h/2,.104,.163,h,.41)
 box(g,gold,x,.511+i*.929,.319,.158,.021,.01)
 }
 }
 }
 batch(p)
 scene.add(new T.HemisphereLight(0xffe6db,0xffb5a0,1.11))
 const sun=new T.DirectionalLight(0xffe8bd,1.28);sun.position.set(-3,8,5);scene.add(sun)
 const fire=shadowLight(scene,0xff701e,16,-4.5,1.55,-2.58,7)
 shadowLight(scene,0xffaf52,13,5.58,3.37,-1.26,8)
 shadowLight(scene,0xffb851,9,.44,4,0,7)
 shadowLight(scene,0x97bdff,5,-1,3.78,-4,5)
 return t=>{
 fire.intensity=10+Math.sin(t*6)*1.14+Math.cos(t*9)
 f.children.forEach((m,i)=>{m.scale.y=m.userData.size*(1+.21*Math.sin(t*6+i*1.9));m.rotation.z=Math.sin(t*4+i*.87)*.139})
 for(let i=1;i<arr.length;i+=3)arr[i]=2.058-((i*.61+t*(.14+i%7*.037))%4.11)
 snowGeo.attributes.position.needsUpdate=true
 }
}
