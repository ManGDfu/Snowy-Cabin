import http from 'node:http'
import { execFile } from 'node:child_process'
import { networkInterfaces } from 'node:os'
import { readFileSync } from 'node:fs'
import { randomBytes } from 'node:crypto'
import { catalog,clamp } from './src/state.js'
const html=readFileSync(new URL('./index.html',import.meta.url),'utf8')
 .replace('<html lang="zh-CN">','<html lang="zh-CN" data-cabin-server="true">')
const port=Number(process.env.PORT)||4173,lan=process.argv.includes('--lan')
const addresses=Object.values(networkInterfaces()).flat().filter(v=>v.family==='IPv4'&&!v.internal).map(v=>v.address)
const rooms=new Map(),key=()=>randomBytes(18).toString('hex')
const ok=(value,msg='无效操作')=>{if(!value)throw Error(msg)}
const text=(s,n=16)=>String(s??'').trim().slice(0,n)
const num=(v,l,h)=>clamp(Number(v)||0,l,h)
function avatar(p,id){
 return {id,name:text(p.name)||'来客',animal:Math.round(num(p.animal,0,5)),x:num(p.x,-6.6,6.6),z:num(p.z,-3,4.5)}
}
function image(s){ok(typeof s==='string'&&s.length<400000&&/^data:image\/(jpeg|png|webp);base64,[a-zA-Z0-9+/]+=*$/.test(s),'图片过大或格式不支持');return s}
function tree(t){
 ok([0,1,2].includes(t.mode)&&[0,1,2].includes(t.theme)&&[0,1,2].includes(t.fx))
 return {mode:t.mode,theme:t.theme,fx:t.fx,sticker:Math.round(num(t.sticker,0,5)),photos:t.photos.slice(0,18).map(image),marks:t.marks.slice(0,60).map(m=>({u:num(m.u,-1,1),v:num(m.v,0,1),k:Math.round(num(m.k,0,3))}))}
}
function item(i,author){
 ok(Object.hasOwn(catalog,i.kind)&&/^[a-f0-9]{24}$/.test(i.id))
 let o={kind:i.kind,id:i.id,author:author?.name||text(i.author),by:author?.id||text(i.by,48),x:num(i.x,-6.7,6.7),z:num(i.z,-3.6,4.5),y:num(i.y,0,2),s:num(i.s,.35,2),r:num(i.r,-100,100)}
 if(o.kind==='photo')o.src=image(i.src)
 if(o.kind==='light'){ok(/^#[a-f0-9]{6}$/i.test(i.color));o.color=i.color;o.note=text(i.note,100)}
 return o
}
function sweep(){
 const now=Date.now()
 for(const [id,r] of rooms){
 if(now-r.last>90000){rooms.delete(id);continue}
 for(const [k,p] of r.members)if(k!==r.host&&now-p.time>30000)r.members.delete(k)
 }
}
setInterval(sweep,15000).unref()
function sync(d,hostAddress){
 const cmd=d.cmd,now=Date.now()
 let code=d.code,token=d.token,room=rooms.get(code)
 if(cmd==='open'){
 ok(rooms.size<24,'联机房间已满')
 code=key();token=key()
 const data=d.room
 ok(/^[a-f0-9]{24}$/.test(data.owner)&&data.items.length<=160)
 room={host:token,owner:data.owner,name:text(data.name),tree:tree(data.tree),items:data.items.map(i=>item(i)),members:new Map(),last:now,version:1,when:0}
 rooms.set(code,room)
 }
 ok(room,'邀请已失效，请让屋主重新邀请')
 const owner=room.host===token
 if(cmd==='join'){
 ok(room.members.size<4,'这间小屋已坐满 4 位朋友');token=key()
 }else if(!owner)ok(room.members.has(token),'连接已结束')
 if(owner)room.last=now
 const id=owner?room.owner:room.members.get(token)?.person.id||key()
 if(cmd==='leave'&&!owner){room.members.delete(token);return {}}
 const actor=avatar(d.person,id)
 room.members.set(token,{person:actor,time:now})
 if(cmd==='add'){
 const obj=item(d.item,actor)
 ok(!room.items.some(i=>i.id===obj.id)&&room.items.length<160,'物品已存在或小屋已满')
 if(obj.kind==='photo')ok(room.items.filter(i=>i.kind==='photo').length<8,'照片墙已满')
 room.items.push(obj);room.version++
 }
 if(cmd==='edit'||cmd==='remove'){
 const i=room.items.findIndex(o=>o.id===d.item.id)
 ok(i>=0&&room.items[i].by===id,'联机时只能调整自己的物品')
 if(cmd==='edit'){ok(room.items[i].kind===d.item.kind);room.items[i]=item(d.item,actor)}
 else room.items.splice(i,1)
 room.version++
 }
 if(cmd==='tree'){ok(owner,'仅屋主可换树');room.tree=tree(d.tree);room.version++}
 if(cmd==='party'){ok(owner);room.when=now+10000}
 if(cmd==='close'){ok(owner);rooms.delete(code)}
 const state=d.version===room.version&&cmd!=='close'?{}:{items:room.items,tree:room.tree}
 const linkHost=lan&&addresses.length?addresses[0]+':'+port:hostAddress
 return {code,token,id,owner:room.owner,name:room.name,version:room.version,...state,people:Array.from(room.members.values(),m=>m.person),when:room.when,linkHost,lan}
}
http.createServer(async(req,res)=>{
 res.setHeader('Cache-Control','no-store')
 res.setHeader('X-Content-Type-Options','nosniff')
 res.setHeader('Referrer-Policy','no-referrer')
 const host=req.headers.host
 if(!['localhost','127.0.0.1',...(lan?addresses:[])].some(a=>host===a+':'+port)){res.writeHead(403).end();return}
 if(req.method==='GET'&&['/','/index.html'].includes(req.url)){res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'}).end(html);return}
 if(req.url!=='/sync'||req.method!=='POST'){res.writeHead(404).end();return}
 res.setHeader('Content-Type','application/json')
 try{
 ok(req.headers['content-type']==='application/json'&&(!req.headers.origin||req.headers.origin==='http://'+host))
 const chunks=[];let size=0
 for await(const chunk of req){size+=chunk.length;ok(size<=12000000,'素材较多，请先收纳部分照片');chunks.push(chunk)}
 res.end(JSON.stringify(sync(JSON.parse(Buffer.concat(chunks).toString('utf8')),host)))
 }catch(e){res.statusCode=400;res.end(JSON.stringify({error:e.message.slice(0,90)}))}
}).listen(port,lan?'0.0.0.0':'127.0.0.1',()=>{
 const url='http://127.0.0.1:'+port
 console.log('Snowy Cabin  '+url)
 if(lan)console.log('LAN',addresses)
 if(process.argv.includes('--open')&&process.platform==='win32')execFile('rundll32.exe',['url.dll,FileProtocolHandler',url])
})
