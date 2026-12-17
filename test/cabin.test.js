import test from 'node:test'
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {cabin,initial,uid} from '../src/state.js'

test('每个本地档案默认一间，新增的小屋独立且归同一位屋主',()=>{
 const data=initial()
 assert.equal(data.rooms.length,1)
 const next=cabin(data.profile,'新屋')
 assert.notEqual(next.id,data.rooms[0].id)
 assert.equal(next.owner,data.rooms[0].owner)
 assert.notEqual(next.items[0].id,data.rooms[0].items[0].id)
})

test('双人共创期间的物品权限、离开保留、房主关门、旧邀请失效',async t=>{
 const port='45872'
 const proc=spawn(process.execPath,['server.mjs'],{env:{...process.env,PORT:port},windowsHide:true})
 t.after(()=>proc.kill())
 await Promise.race([once(proc.stdout,'data'),once(proc,'exit').then(()=>{throw Error('服务启动失败')})])
 const w=initial(),room=w.rooms[0]
 const host={person:w.profile}
 const visitor={person:{name:'小熊',animal:2}}
 async function request(user,cmd,fields={}){
 const response=await fetch('http://127.0.0.1:'+port+'/sync',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...user,cmd,...fields})})
 const answer=await response.json()
 if(answer.token)Object.assign(user,{token:answer.token,code:answer.code})
 return answer
 }
 const opened=await request(host,'open',{room})
 visitor.code=opened.code
 const friend=await request(visitor,'join')
 assert.equal(friend.people.length,2)
 assert.equal(friend.owner,w.profile.id)
 const item={id:uid(),kind:'cake',by:w.profile.id,x:1,z:1,s:1}
 const added=await request(visitor,'add',{item})
 assert.equal(added.items.at(-1).by,friend.id)
 assert.ok((await request(visitor,'edit',{item:room.items[0]})).error)
 assert.ok((await request(visitor,'tree',{tree:room.tree})).error)
 assert.ok((await request(visitor,'close')).error)
 assert.ok((await request(host,'remove',{item})).error)
 assert.ok((await request(visitor,'add',{item:{...item,id:uid(),kind:'photo',src:'file:///private'}})).error)
 await request(visitor,'leave')
 const after=await request(host,'poll')
 assert.equal(after.people.length,1)
 assert.equal(after.items.at(-1).id,item.id)
 const closed=await request(host,'close')
 assert.equal(closed.items.at(-1).author,visitor.person.name)
 assert.ok((await request(visitor,'join')).error)
})
