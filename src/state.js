export const animals=['雪团兔','橘子猫','可可熊','奶油狗','小企鹅','红狐狸']
export const catalog={
 gifts:'缎带礼盒', cake:'草莓蛋糕', candle:'冬青蜡烛', stool:'雪花矮凳', lamp:'落地暖灯', chair:'松绿沙发', table:'热可可茶几', snowman:'小雪人', plush:'玩偶熊', books:'冬日读物', plant:'小松盆栽', photo:'拍立得', light:'祝福灯'
}
export const uid=()=>Array.from(crypto.getRandomValues(new Uint8Array(12)),n=>n.toString(16).padStart(2,'0')).join('')
export const clamp=(n,a,b)=>Math.max(a,Math.min(b,n))
export function cabin(profile,name){
 const items=[['chair',-5.6,.45,.75],['table',-3.7,1.62,0],['lamp',6.48,-2.32,0],['stool',4.5,1.3,-.3],['gifts',.4,-1.73,0],['gifts',2.45,-1.2,.6],['plush',3.15,-.89,-.4],['books',-5.8,2.27,0],['plant',-6.72,-2.55,0]]
 return {id:uid(),name,owner:profile.id,tree:{mode:0,photos:[],sticker:0,fx:0,marks:[],theme:0},items:items.map(([kind,x,z,r])=>({id:uid(),by:profile.id,author:profile.name,kind,x,z,r,s:1}))}
}
export function initial(){
 const profile={id:uid(),name:'小雪',animal:0}
 return {profile,rooms:[cabin(profile,'雪夜小屋')],current:0}
}
export function loadDB(){
 return new Promise((resolve,reject)=>{
  const req=indexedDB.open('snowy-cabin',1)
  req.onupgradeneeded=()=>req.result.createObjectStore('local')
  req.onerror=()=>reject(req.error)
  req.onsuccess=()=>resolve(req.result)
 })
}
export function read(db){
 return new Promise((resolve,reject)=>{
 const req=db.transaction('local').objectStore('local').get('world')
 req.onsuccess=()=>resolve(req.result||initial())
 req.onerror=()=>reject(req.error)
 })
}
export function write(db,value,fail){
 try{const tx=db.transaction('local','readwrite')
 tx.onabort=fail
 tx.objectStore('local').put(value,'world')}catch{fail()}
}
