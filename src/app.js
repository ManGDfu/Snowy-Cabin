import {House,ChevronDown,Music2,Settings,UserRoundPlus,Snowflake,Plus,Minus,Scan,TreePine,Camera,PawPrint,Armchair,Image,Warehouse,Gift,X,Check,Tv,Flame,Lamp,ArrowLeft,RotateCw,RotateCcw,Download,Clapperboard,Users,Mail,Images,PenTool,Star,Move,PackageOpen,Heart,VolumeX,Maximize,Lightbulb,Copy,Video} from 'lucide'
import {sceneUI} from './scene.js'
import {animals,catalog,uid,clamp,cabin,initial,loadDB,read,write} from './state.js'
import {choose,readImage,small,compress,portrait,accessoryNames,download,record} from './media.js'
import {stickers} from './pine.js'
const icons={House,ChevronDown,Music2,Settings,UserRoundPlus,Snowflake,Plus,Minus,Scan,TreePine,Camera,PawPrint,Armchair,Image,Warehouse,Gift,X,Check,Tv,Flame,Lamp,ArrowLeft,RotateCw,RotateCcw,Download,Clapperboard,Users,Mail,Images,PenTool,Star,Move,PackageOpen,Heart,VolumeX,Maximize,Lightbulb,Copy,Video}
const $=s=>document.querySelector(s),modal=$('#modal'),panel=$('#panel'),toast=$('#toast'),world=$('#world')
const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const icon=n=>n?'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[n].map(([tag,attrs])=>'<'+tag+' '+Object.entries(attrs).map(([k,v])=>k+'="'+v+'"').join(' ')+'/>').join('')+'</svg>':''
const btn=(action,label,style='soft',ic='')=>'<button '+(!label?'aria-label="关闭" ':'')+'data-do="'+action+'" class="'+style+'">'+icon(ic)+label+'</button>'
const row=(...children)=>'<div class="row">'+children.join('')+'</div>'
const grid=(a,fn)=>'<div class="grid">'+a.map(fn).join('')+'</div>'
const list=(action,label,sub,ic)=>btn(action,'<span>'+label+'<small>'+sub+'</small></span>','list',ic)
const head=(title,close='close')=>'<div class="head"><h2>'+title+'</h2>'+btn(close,'','round','X')+'</div>'
const full=(a,label,ic)=>btn(a,label,'primary full',ic)
const tile=(a,emoji,title,chosen=false)=>btn(a,'<span>'+emoji+'</span>'+title,'tile'+(chosen?' chosen':''))
const animalsUI=['🐰','🐱','🐻','🐶','🐧','🦊']

const thumb=k=>'<img width="70" height="70" alt="" src="'+ui.thumbnail(k)+'">'
const glyph=k=>thumb(k)
const dock=[['decor','布置','Armchair'],['self','形象','PawPrint'],['tree','圣诞树','TreePine'],['work','制造局','Gift'],['light','留盏灯','Lamp'],['storage','仓库','Warehouse'],['export','拍摄','Camera']]
let db,data,ui,room,person,people,link=null,draft=null,selection='',videoURL='',toastTimer,recording,studio,pending=false,partyTime=0,lastParty=0,music,muted=true,view='',editing=false,profileChoice,joining='',assetUrl=''
const guest=()=>!!link&&person.id!==room.owner
const save=()=>db&&write(db,data,()=>notice('保存失败，请检查设备存储空间'))
function notice(text,ms=2700){
 clearTimeout(toastTimer);(modal.open?modal:document.body).append(toast);toast.hidden=false;toast.textContent=text
 toastTimer=setTimeout(()=>toast.hidden=true,ms)
}
function draw(){ui.update(draft?{...room,tree:draft}:room,people,person.id)}
function spots(){
 let s=[['tree','圣诞树','TreePine'],['tv','电视','Tv'],['photo','照片墙','Images']].map(([key,title,ic])=>'<button data-spot="'+key+'" data-do="'+key+'" class="tag">'+icon(ic)+title+'</button>').join('')
 if(link)for(let p of people)s+='<button class="dot" data-do="invite" data-spot="'+p.id+'">'+esc(p.name)+(p.id===room.owner?' · 屋主':'')+'</button>'
 for(let i of room.items.filter(i=>i.kind==='light'&&!i.stored))s+='<button data-spot="'+i.id+'" data-do="item:'+i.id+'" class="dot">'+esc(i.author)+'的灯</button>'
 $('#spots').innerHTML=s
}
function refresh(){
 $('#title').textContent=room.name
 $('#status').textContent=link?(guest()?'做客中':'屋主')+' · '+people.length+' 人在线':'SNOWY CABIN'
 $('#invite').innerHTML=icon(link?'Users':'UserRoundPlus')+(link?'联机中':'邀请好友')
 spots();draw()
}
function local(persist=false){
 link=null;room=data.rooms[data.current];person={...data.profile,x:0,z:.82};people=[person];partyTime=0
 refresh();if(persist)save()
}
function dismiss(){
 if(modal.open)modal.close()
 if(videoURL){URL.revokeObjectURL(videoURL);videoURL=''}
 if(assetUrl){URL.revokeObjectURL(assetUrl);assetUrl=''}
 if(modal.contains(toast)){document.body.append(toast);toast.hidden=true}
 modal.innerHTML=''
}
function hide(){
 panel.hidden=true;panel.innerHTML='';view='';selection='';ui.select(null)
 $('#spots').hidden=false
 document.querySelectorAll('nav button').forEach(b=>b.classList.remove('active'))
 if(draft){draft=null;ui.home();draw()}
}
function close(){dismiss();hide()}
function pop(title,html,cls=''){
 dismiss();modal.className=cls;modal.innerHTML=head(title)+html;modal.showModal()
}
function side(key,title,html){
 dismiss();view=key;panel.hidden=false;panel.innerHTML=head(title)+html
 $('#spots').hidden=true
 document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('active',b.dataset.do===key))
}
function checkOwner(){if(guest())throw Error('请让屋主操作')}
function requireOffline(){if(link)throw Error('请先结束联机')}
const active=()=>room.items.filter(i=>!i.stored)
const findItem=id=>room.items.find(i=>i.id===id)
function selectItem(id){
 hide();const i=findItem(id)
 if(!i)return
 const can=!link||person.id===i.by,fixed=['photo','light'].includes(i.kind)
 selection=id;ui.select(can&&!fixed?id:null)
 side('decor',catalog[i.kind],'<p>'+esc(i.author)+' 放在这里的'+(i.note?' · '+esc(i.note):'')+'</p>'+
 (i.src?'<img class="preview" src="'+i.src+'">':'')+
 (can?(!fixed?'<p>拖动选中的物件，或轻点地面重新摆放。</p>'+row(btn('turn:-1','左转','soft','RotateCcw'),btn('turn:1','右转','soft','RotateCw'))+
 '<label>大小</label><input aria-label="大小" type="range" id="size" min="0.35" max="2" step="0.05" value="'+i.s+'">'+
 '<label>高度</label><input aria-label="高度" type="range" id="height" min="0" max="2" step="0.05" value="'+(i.y||0)+'">':'')+
 row(guest()?'':btn('store','收纳','soft','Warehouse'),btn('close','摆好了','good','Check')):'<p>联机时仅作者本人可以调整。屋主可在结束联机后收纳。</p>')+
 btn('decor','继续布置','soft full','Armchair'))
}
function decor(){
 hide()
 side('decor','布置小屋','<p>选一件喜欢的摆设，再点地面或拖动放置。</p>'+grid(Object.keys(catalog).slice(0,11),k=>tile('add:'+k,glyph(k),catalog[k]))+btn('photo','我的照片墙','soft full','Image')+btn('storage','打开仓库','soft full','Warehouse')+'<h3>已摆放 · '+active().length+'</h3>'+active().map(i=>list('item:'+i.id,catalog[i.kind],esc(i.author),'Move')).join(''))
}
function storage(){
 hide()
 const items=room.items.filter(i=>i.stored)
 side('storage','小屋仓库',guest()?'<p>仓库由屋主管理。联机时你可以布置自己的物品。</p>':'<p>收起的物品保留作者和内容，点击即可重新摆放。</p>'+(items.map(i=>list('restore:'+i.id,catalog[i.kind],esc(i.author)+' · 放回小屋','PackageOpen')).join('')||'<p>还没有收纳物品。点选屋内摆件即可收纳。</p>')+btn('decor','挑选新摆件','good full'))
}
function profile(join=false){
 profileChoice=person.animal
 pop(join?'受邀来做客':'选择小动物','<label for="nick">昵称</label><input id="nick" maxlength="12" value="'+esc(join?'来客':person.name)+'"><h3>今晚的形象</h3>'+grid(animals,(n,i)=>tile('animal:'+i,thumb(i),n,i===profileChoice))+(join?'<p>进入后，昵称和形象对屋内成员可见。你添加的摆设、照片和留言会留在屋主的小屋。</p>':'')+full(join?'join':'applyProfile',join?'推门进屋':'就选它','PawPrint'))
}
function houses(){
 hide();pop('我的小屋','<p>本机档案 · '+esc(data.profile.name)+'　每间小屋分别保存在当前浏览器。</p>'+data.rooms.map((r,i)=>list('switch:'+i,esc(r.name),(!guest()&&i===data.current?'当前小屋 · ':'')+'屋主 '+esc(data.profile.name),'House')).join('')+
 (link?'<p>联机时请先结束或离开，再管理自己的小屋。</p>':('<h3>小屋名称</h3><input id="roomName" maxlength="16" placeholder="为小屋取一个名字">'+row(btn('rename','更名','soft full'),btn('create','添加小屋','good full','Plus')))))
}

let queue=Promise.resolve(),failure=0
function sync(cmd='poll',extra={}){
 const session=link
 const task=queue.then(async()=>{
 if(link!==session)return
 const body={cmd,token:link?.token,code:link?.code,version:link?.version,person,...extra}
 const res=await fetch('/sync',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(8000)})
 if(!res.headers.get('content-type')?.includes('application/json'))throw Error('请通过联机启动程序打开小屋')
 const d=await res.json()
 if(d.error)throw Error(d.error)
 failure=0
 if(cmd==='leave'){close();data=await read(db).catch(()=>data);local();return}
 if(cmd==='join'){person.id=d.id;room={name:d.name,owner:d.owner,items:[]}}
 if(!link)link={code:d.code,token:d.token,linkHost:d.linkHost,lan:d.lan}
 const changed=people.map(p=>p.name).join()!==d.people.map(p=>p.name).join()
 people=d.people.map(p=>p.id===person.id?person:p)
 if(d.items){
 const stored=room.items.filter(i=>i.stored&&!d.items.some(o=>o.id===i.id))
 room.items=[...d.items,...stored];room.tree=d.tree;link.version=d.version
 if(!guest())save()
 }
 if(d.when>lastParty&&d.when>Date.now()-2000)partyTime=d.when
 if(cmd==='close'){close();link=null;people=[person];save();refresh();notice('已结束联机，好友的摆设已留在小屋');return}
 if(changed||d.items||cmd!=='poll')refresh()
 else draw()
 })
 queue=task.catch(()=>{})
 return task
}
setInterval(async()=>{
 if(!link||pending||editing)return
 pending=true
 try{await sync()}catch(e){
 if(++failure>=3){close();local();notice('联机中断，已返回本地小屋，保留上次同步的摆设',5000)}
 }finally{pending=false}
},580)
async function add(kind,fields={}){
 const item={id:uid(),by:person.id,author:person.name,x:clamp(person.x+1.15,-6,6),z:person.z-.35,s:1,r:0,kind,...fields}
 if(kind==='photo'&&active().filter(i=>i.kind==='photo').length>=8)throw Error('照片墙已满，请先收纳旧照片')
 if(link)await sync('add',{item})
 else{room.items.push(item);save();refresh()}
 close()
 if(['photo','light'].includes(kind)){notice(kind==='photo'?'照片已挂上墙':'灯已亮起，点击树上的名字读留言');ui.home()}
 else selectItem(item.id)
}
async function edit(){
 editing=false;let i=findItem(selection)
 if(!i)return
 if(link)await sync('edit',{item:i})
 else save()
}
function invite(){
 if(!link){
 const standalone=!document.documentElement.dataset.cabinServer
 pop('邀请好友',standalone?'<p>你正在使用静态版，可以布置小屋、制作圣诞树和导出作品。邀请好友需要启动联机服务。</p><p>下载项目后，在电脑上运行「局域网联机.cmd」，从打开的网页邀请同一网络的朋友。静态版与本地服务使用各自的浏览器存档。</p>'+btn('close','知道了','good full'):
 '<p>把当前小屋开放给最多 3 位好友。邀请链接持有者能看到摆设、照片和留言。仓库与本地电影不会共享。</p><p>开启后，内容通过本地服务传输。请在可信网络使用，保持屋主页面打开。</p>'+full('open','开启邀请','Users'));return
 }
 const url='http://'+link.linkHost+'/#visit='+link.code
 pop(guest()?'正在做客':'邀请好友','<p>'+people.map(p=>animalsUI[p.animal]+' '+esc(p.name)+(p.id===room.owner?' · 屋主':'')).join('　')+'</p>'+
 (!guest()?'<p>'+(link.lan?'在同一局域网打开以下链接即可加入。':'当前仅限本机，请用另一个浏览器窗口访问。跨设备时用「局域网联机.cmd」启动。')+'</p><input readonly id="url" value="'+esc(url)+'">'+full('copy','复制邀请链接','Copy'):'')+
 btn('end',guest()?'离开小屋':'结束联机','soft full'))
}
function lights(){
 hide();pop('留下一盏灯','<p>把一句想说的话挂在树上，离开以后它也会亮着。</p><textarea maxlength="100" id="note" rows="3" placeholder="今年最想对你说……"></textarea><h3>灯光颜色</h3>'+row(...['#ffbd33','#ff5673','#65b4ff','#73edaa','#cc91ff'].map((c,i)=>'<button aria-label="灯色 '+(i+1)+'" data-do="shade" data-color="'+c+'" style="--c:'+c+'" class="swatch '+(i?'':'chosen')+'"></button>'))+full('hang','挂到树上','Lamp')+active().filter(i=>i.kind==='light').map(i=>list('item:'+i.id,esc(i.author),esc(i.note),'Mail')).join(''))
}
function photos(){
 hide();const a=active().filter(i=>i.kind==='photo')
 pop('照片墙','<p>'+a.length+' / 8 张　'+(link?'选中的照片将共享给小屋成员并保存到屋主设备。':'照片只保存在本地。')+'</p>'+grid(a,i=>btn('item:'+i.id,'<img class="preview" src="'+i.src+'">'+esc(i.author),'tile'))+full('upload','添加照片','Image')+btn('portrait','给头像戴圣诞帽','soft full','PenTool'))
}
function work(){
 hide()
 pop('圣诞制造局',list('portrait','圣诞头像工坊','导入朋友或宠物照片，加帽子、鹿角和围巾','PenTool')+list('pine:1','万物皆可圣诞树','让表情包和照片一起跳舞','Gift')+list('pine:2','回忆照片树','让相册里的照片围着星星旋转','Images')+list('pine:0','自由装饰圣诞树','选配色，挂上自己的小装饰','TreePine'))
}
function editor(img){
 pop('圣诞头像工坊','<div class="editor"><div><canvas width="1024" height="1024" id="avatar"></canvas><p>拖动图片调整当前图层的位置。选择「底图」可移动原图。</p></div><div>'+grid(accessoryNames,(n,i)=>btn('acc:'+i,n,'soft'))+'<label>当前图层</label><select id="layers"></select><label>缩放</label><input type="range" id="scale" min=".15" max="3" step=".01"><label>旋转</label><input type="range" id="rotate" min="-180" max="180">'+btn('erase','移除当前配饰','soft full')+'</div></div>'+row(full('portraitPNG','保存头像','Download'),btn('wallAvatar','挂上照片墙','good full'),btn('treeAvatar','做成圣诞树','soft full')),'photoedit')
 studio=portrait($('#avatar'),img);layers()
}
function layers(){
 const a=studio.active()
 $('#layers').innerHTML=['底图',...studio.parts.map((p,i)=>accessoryNames[p.type]+' '+(i+1))].map((n,i)=>'<option value="'+(i-1)+'">'+n+'</option>').join('')
 $('#layers').value=studio.parts.indexOf(a);$('#scale').value=a.s;$('#rotate').value=a.r
}

let mark=0
function pine(mode,src){
 hide()
 draft=structuredClone(room.tree)
 if(mode!=null&&mode!==draft.mode){draft.mode=mode;draft.photos=[]}
 if(src)draft.photos=[src]
 ui.closeup(innerWidth>650?[2.8,2.52,-2.61]:[1.28,2.41,-2.61])
 treePanel()
}
function treePanel(){
 const t=draft,m=t.mode
 const tabs=row(...['自由装饰','搞怪树','照片树'].map((n,i)=>btn('type:'+i,n,'chip'+(m===i?' chosen':''))))
 const classic='<h3>彩球配色</h3>'+row(...['鎏金红','初雪蓝','蜜桃粉'].map((n,i)=>btn('theme:'+i,n,'chip'+(t.theme===i?' chosen':''))))+
 '<h3>选挂件，点击树身挂上</h3>'+row(...['⭐','🎀','🔔','🔴'].map((n,i)=>btn('mark:'+i,n,'chip'+(mark===i?' chosen':''))))+btn('undo','撤下最后一件 · '+t.marks.length,'soft full')
 const moving=(m===1?'<div class="chips">'+stickers.map((s,i)=>btn('sticker:'+i,s,'chip'+(!t.photos.length&&i===t.sticker?' chosen':''))).join('')+'</div>':'')+
 btn('treePhotos',m===1?'导入单张照片':'选择照片集（最多 18 张）','good full','Images')+'<p>'+(t.photos.length?'已选 '+t.photos.length+' 张':'当前使用贴纸预览')+'</p>'+
 row(...['旋转','摇摆','蹦迪'].map((n,i)=>btn('fx:'+i,n,'chip'+(t.fx===i?' chosen':''))))+btn('random','随机整活','soft full')
 side('tree','圣诞树工坊',tabs+(m===0?classic:moving)+(guest()?'<p>做客时可以预览和导出。主树由屋主更换。</p>':full('applyTree',link?'共享并摆回小屋':'摆回小屋','Check'))+row(btn('shot','图片','soft full','Camera'),btn('movie','短视频','soft full','Video')))
 draw()
}
function tv(){
 hide()
 pop('圣诞电视台','<div class="countScreen"><b>Merry Christmas</b><strong id="large"></strong><span>距离下一个圣诞零点</span></div><video controls hidden playsinline></video><p>本地影片仅在你的设备播放，不会上传。'+(link?'庆典由屋主发起。':'')+'</p>'+row(btn('playVideo','本地影片','soft','Clapperboard'),btn('clock','倒计时','soft','Snowflake'),guest()?'':btn('party','提前庆祝','primary','Gift')),'film')
 clock()
}
function clock(){
 const now=new Date(),year=now.getFullYear(),target=new Date(year,11,25)
 if(+target<+now&&+now-+target<1000&&!partyTime&&lastParty!==+target)partyTime=+target
 if(target<=now)target.setFullYear(year+1)
 const seconds=Math.ceil((target-now)/1000)
 const str=[Math.floor(seconds/3600)%24,Math.floor(seconds/60)%60,seconds%60].map(i=>String(i).padStart(2,'0')).join(':')
 const rest=Math.floor(seconds/86400)+' 天 '+str
 $('#timer').textContent='距圣诞 '+rest
 if($('#large'))$('#large').textContent=rest
 if(partyTime){
 const n=Math.ceil((partyTime-Date.now())/1000),out=$('#celebrate')
 if(n<=10&&n>0){
 $('#hud').hidden=true
 if(modal.open||!panel.hidden)close()
 out.hidden=false;out.innerHTML=n+'<small>准备好，一起点亮小屋</small>'
 }else if(n<=0){
 $('#hud').hidden=true
 lastParty=partyTime;partyTime=0;ui.home();ui.fire();out.hidden=false
 const lamps=active().filter(i=>i.kind==='light')
 out.innerHTML='Merry Christmas!<small></small>'
 let j=0
 const show=()=>{const l=lamps[j++%lamps.length];out.querySelector('small').textContent=l?l.author+' · '+l.note:'愿你今夜温暖，所愿皆如愿'}
 show();const tid=setInterval(show,2400)
 setTimeout(()=>{clearInterval(tid);out.hidden=true;$('#hud').hidden=false},9000)
 }
 }
}
function shoot(){
 const url=world.toDataURL('image/png')
 download(url,'纪念照.png');notice('已导出无界面小屋照片')
}
function movie(){
 if(recording)return
 dismiss()
 recording=record(world,8,ok=>{recording=null;notice(ok?'视频已导出':'录制失败，请尝试缩小窗口')})
 notice('录制 8 秒无界面短片中，请保持页面在前台',8100)
}
function audio(){
 if(!music){
 music=new AudioContext()
 const notes=[659,784,988,1175,988,784,659,0,587,740,880,988,880,740,587,0,523,659,784,1047,988,784,659,523,494,587,740,880,784,587,494,0]
 let i=0
 setInterval(()=>{
 if(muted)return
 const freq=notes[i++%notes.length];if(!freq)return
 for(let k of [1,2]){
 const osc=music.createOscillator(),gain=music.createGain(),t=music.currentTime
 osc.frequency.value=freq*k/2;gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(.043/k,t+.027);gain.gain.exponentialRampToValueAtTime(.0001,t+1.55)
 osc.connect(gain).connect(music.destination);osc.start();osc.stop(t+1.58)
 }
 },412)
 }
 muted=!muted;if(muted)music.suspend();else music.resume()
 $('#sound').classList.toggle('on',!muted);notice(muted?'音乐已关闭':'冬夜音乐已开启')
}
function settings(){
 pop('小屋设置',list('tags','场景标签','显示或隐藏树、电视与照片墙标签','Scan')+list('motion','切换动态效果','暂停或恢复飘雪、彩灯和树的动画','Snowflake')+list('fullscreen','切换全屏','沉浸欣赏小屋','Maximize')+'<p>点击地面或用方向键走动，拖动转动镜头。双指、滚轮或右侧按钮缩放。使用同一浏览器和地址可继续本地存档。</p>')
}
function move(x,z){
 x=clamp(x,-6.6,6.6);z=clamp(z,-3.08,4.22)
 if(Math.hypot(x-1.28,z+2.61)<2)z=-.48
 for(let i of active()){
 if(i.y>.9||!['chair','table','stool','lamp','gifts'].includes(i.kind))continue
 const r={chair:1.41,table:1.12,lamp:.61,stool:.72,gifts:.8}[i.kind]*i.s
 if(Math.hypot(i.x-x,i.z-z)<r)z=i.z+r
 }
 person.x=x;person.z=clamp(z,-3,4.28);draw()
}
function sceneAct(k,pos){
 if($('#hud').hidden)return
 if(k==='drop'){edit().catch(e=>notice(e.message));return}
 if(k==='tree'&&draft?.mode===0){
 if(draft.marks.length>=60)return notice('已经挂满啦')
 const p=pos
 if(p){draft.marks.push({u:clamp((p.x-1.28)/1.54,-1,1),v:clamp((p.y-.95)/3.53,0,1),k:mark});treePanel()}
 return
 }
 if(draft)return
 const obj=findItem(selection)
 if((k==='walk'||k==='drag')&&obj&&(!link||obj.by===person.id)&&!['light','photo'].includes(obj.kind)&&pos){
 obj.x=clamp(pos.x,-6.7,6.7);obj.z=clamp(pos.z,-3.5,4.44);editing=true;draw()
 if(k==='walk')edit().catch(e=>notice(e.message))
 return
 }
 if(k==='walk'&&pos)move(pos.x,pos.z)
 else if(k==='fire')notice('壁炉正暖，今晚的雪还在下。')
 else if(k.startsWith('friend:'))invite()
 else if(findItem(k))selectItem(k)
 else if(k!=='drag')run(k)
}

async function action(id,target){
 const [a,v]=id.split(':'),n=Number(v),obj=findItem(selection)
 switch(a){
 case 'close':close();break
 case 'houses':houses();break
 case 'switch':requireOffline();data.current=n;close();local(true);ui.home();break
 case 'create':case 'rename':{
 requireOffline()
 const name=$('#roomName').value.trim()
 if(!name)return notice('先为小屋取一个名字')
 if(a==='create'){data.rooms.push(cabin(data.profile,name));data.current=data.rooms.length-1}
 else room.name=name
 close();local(true);ui.home();break}
 case 'settings':settings();break
 case 'sound':audio();break
 case 'tags':$('#hud').classList.toggle('hideTags');dismiss();break
 case 'motion':notice(ui.reduce()?'已暂停动态效果':'已恢复动态效果');break
 case 'fullscreen':dismiss();if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();break
 case 'home':hide();ui.home();break
 case 'plus':ui.zoom(1.14);break
 case 'minus':ui.zoom(1/1.14);break
 case 'self':hide();profile();break
 case 'animal':profileChoice=n;modal.querySelectorAll('.tile').forEach((b,i)=>b.classList.toggle('chosen',i===n));break
 case 'applyProfile':case 'join':{
 const name=$('#nick').value.trim()||animals[profileChoice]
 person.name=name;person.animal=profileChoice
 if(a==='join'){
 person.x=1.86;person.z=1.19
 await sync('join',{code:joining});history.replaceState(null,'',location.pathname)
 }else if(!guest()){Object.assign(data.profile,{name,animal:profileChoice});save()}
 close();refresh();break}
 case 'decor':decor();break
 case 'item':selectItem(v);break
 case 'add':await add(v);break
 case 'turn':obj.r+=n*Math.PI/8;draw();await edit();break
 case 'storage':storage();break
 case 'store':
 if(link){
 if(guest())return notice('访客的摆件需由屋主结束联机后收纳')
 if(obj.by!==person.id)return notice('结束联机后才能收纳好友物品')
 const copy={...obj,stored:true};await sync('remove',{item:obj});room.items.push(copy)
 }else obj.stored=true
 save();refresh();storage();break
 case 'restore':{
 checkOwner()
 const i=findItem(v)
 if(i.kind==='photo'&&active().filter(x=>x.kind==='photo').length>=8)return notice('照片墙已满')
 if(link&&i.by!==person.id)return notice('结束联机后可放回好友物品')
 if(link)await sync('add',{item:i})
 else i.stored=false
 save();refresh();selectItem(v);break}
 case 'photo':photos();break
 case 'upload':{
 const files=await choose(true)
 for(const file of files.slice(0,8))await add('photo',{src:await small(file)})
 break}
 case 'work':work();break
 case 'light':lights();break
 case 'shade':modal.querySelector('.chosen')?.classList.remove('chosen');target.classList.add('chosen');break
 case 'hang':await add('light',{color:modal.querySelector('.chosen').dataset.color,note:$('#note').value.trim()||'圣诞快乐，平安顺遂！'});break
 case 'portrait':{
 const [f]=await choose();if(f)editor(await readImage(f));break}
 case 'acc':studio.add(n);layers();break
 case 'erase':studio.remove();layers();break
 case 'portraitPNG':download($('#avatar').toDataURL(),'圣诞头像.png');break
 case 'wallAvatar':await add('photo',{src:compress($('#avatar'))});break
 case 'treeAvatar':pine(1,compress($('#avatar')));break
 case 'tree':pine();break
 case 'pine':pine(n);break
 case 'type':if(draft.mode!==n){draft.mode=n;draft.photos=[]}treePanel();break
 case 'theme':draft.theme=n;treePanel();break
 case 'mark':mark=n;treePanel();break
 case 'undo':draft.marks.pop();treePanel();break
 case 'fx':draft.fx=n;treePanel();break
 case 'sticker':draft.sticker=n;draft.photos=[];treePanel();break
 case 'random':draft.fx=(draft.fx+1+Math.floor(Math.random()*2))%3;draft.sticker=Math.floor(Math.random()*stickers.length);treePanel();break
 case 'treePhotos':{
 const t=draft,files=await choose(t.mode===2)
 if(!files.length)break
 let arr=[];for(const file of files.slice(0,18))arr.push(await small(file))
 if(draft===t){t.photos=arr;treePanel()}
 break}
 case 'applyTree':checkOwner()
 if(draft.mode===2&&!draft.photos.length)return notice('先添加几张照片')
 if(link)await sync('tree',{tree:draft})
 else{room.tree=draft;save()}
 close();notice('圣诞树已摆回小屋');break
 case 'tv':tv();break
 case 'playVideo':{
 const [file]=await choose(false,'video/*');if(!file)break
 const el=modal.querySelector('video');if(!el)break
 if(videoURL)URL.revokeObjectURL(videoURL)
 videoURL=URL.createObjectURL(file);el.src=videoURL;el.hidden=false;$('.countScreen').hidden=true
 try{await el.play()}catch{notice('浏览器无法播放此文件，请选择其他视频')}
 break}
 case 'clock':modal.querySelector('video').pause();modal.querySelector('video').hidden=true;$('.countScreen').hidden=false;break
 case 'party':checkOwner();if(link)await sync('party');else partyTime=Date.now()+10000;close();ui.home();break
 case 'invite':hide();invite();break
 case 'open':await sync('open',{room:{...room,items:active()}});invite();break
 case 'copy':{
 const input=$('#url');input.select();try{await navigator.clipboard.writeText(input.value)}catch{if(!document.execCommand('copy'))return notice('链接已选中，请手动复制')}
 notice('邀请链接已复制');break}
 case 'end':await sync(guest()?'leave':'close');break
 case 'export':hide();pop('拍摄纪念',list('shot','拍张纪念照','当前视角 · PNG 无界面原图','Camera')+list('movie','录制 8 秒短片','仅录制 3D 场景，不含界面、声音和本地影片','Video')+'<p>可先拖动和缩放镜头取景，再开始拍摄。分享前请确认照片已获同意。</p>');break
 case 'shot':dismiss();shoot();break
 case 'movie':movie();break
 }
}
async function run(id,target){
 try{await action(id,target)}catch(e){notice(e.message||'操作失败，请重试',4800)}
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-do]');if(!b)return
 if(b.disabled)return
 if(['add','open','end','join','hang','store','restore','applyTree'].includes(b.dataset.do.split(':')[0]))b.disabled=true
 run(b.dataset.do,b).finally(()=>b.disabled=false)
})
modal.oncancel=e=>{e.preventDefault();dismiss()}
document.addEventListener('input',e=>{
 const {id,value}=e.target,v=Number(value)
 if(id==='size'||id==='height'){editing=true;findItem(selection)[id==='size'?'s':'y']=v;draw()}
 if(id==='layers'){studio.select(v);layers()}
 if(id==='scale'||id==='rotate'){studio.active()[id==='scale'?'s':'r']=v;studio.draw()}
})
document.addEventListener('change',e=>{if(['size','height'].includes(e.target.id))edit().catch(e=>notice(e.message))})
document.onkeydown=e=>{
 if(modal.open)return
 if(e.key==='Escape'){close();return}
 const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key]
 if(d&&!draft&&e.target.tagName!=='INPUT'){e.preventDefault();move(person.x+d[0]*.32,person.z+d[1]*.32)}
}
async function start(){
 document.querySelectorAll('[data-i]').forEach(i=>i.outerHTML=icon(i.dataset.i))
 $('#dock').innerHTML=dock.map(([a,n,i])=>btn(a,n,'',i)).join('')
 try{db=await loadDB();data=await read(db);if(!location.hash.startsWith('#visit='))save()}catch{data=initial();notice('无法访问本地存储，本次关闭后内容将丢失',7000)}
 ui=sceneUI(world,sceneAct)
 local();clock();setInterval(clock,250)
 if(location.hash.startsWith('#visit=')&&document.documentElement.dataset.cabinServer){joining=location.hash.slice(7);profile(true)}
}
start().catch(e=>{console.error(e);notice('启动失败，请用启用了硬件加速的新版 Edge 或 Chrome 打开。'+e.message,60000)})

