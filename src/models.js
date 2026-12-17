import {group,box,ring,ball,cyl,bar,star,bright,glow,shade,batch,photograph,pi,TAU,cream,gold,red,green,oak,dark} from './art.js'
const snow=0xfff5e5,ink=0x30191e
export function animal(type){
 const base=group(),p=group(base)
 const fur=[snow,0xf3963e,0x99562e,0xf6ce8b,0x2f4355,0xe85e23][type],scarf=[red,green,0xa92631,0x437a99,0xdc4336,0x265946][type]
 const head=group(p,0,.99,0)
 ball(p,fur,0,.48,0,.355,.424,.305)
 ball(p,snow,0,.45,.135,.28,.335,.185)
 for(const k of [-1,1]){
 ball(p,fur,k*.19,.126,.072,.18,.132,.22)
 ball(p,fur,k*.365,.486,.013,.117,.208,.122).rotation.z=k*.32
 }
 ball(head,fur,0,0,0,.538,.454,.46)
 for(const k of [-1,1]){
 if(type===0){
 ball(head,fur,k*.227,.578,-.068,.133,.414,.117).rotation.z=-k*.17
 ball(head,0xffa29c,k*.236,.609,.005,.079,.304,.055).rotation.z=-k*.17
 }else if(type===1||type===5){
 cyl(head,fur,k*.34,.335,0,.012,.42,.208,4).rotation.z=-k*.29
 cyl(head,0xff9280,k*.339,.336,.085,.004,.262,.14,4).rotation.z=-k*.29
 }else if(type===2){
 ball(head,fur,k*.378,.314,-.03,.18);ball(head,0xedb07d,k*.378,.314,.076,.102)
 }else if(type===3)ball(head,0x925036,k*.49,-.015,-.01,.15,.344,.19).rotation.z=k*.212
 else ball(head,snow,k*.137,-.058,.184,.311,.356,.31)
 if(type===5)ball(head,snow,k*.265,-.122,.233,.262,.174,.16)
 ball(head,ink,k*.203,-.019,type===4?.481:.432,.049,.061,.036)
 ball(head,bright(0xffffff),k*.197,.006,type===4?.51:.462,.014)
 ball(head,0xff8d81,k*.308,-.107,type===4?.423:.363,.075,.038,.027)
 }
 if(type===1)for(let i=-1;i<=1;i++)ball(head,0xc15922,i*.119,.275,.336,.031,.093,.027).rotation.x=-.57
 if(type===2||type===3)ball(head,0xffdaa0,0,-.135,.414,.186,.136,.079)
 ball(head,type===4?0xffaa10:type===0?0xfa827b:ink,0,-.085,.493,type===4?.098:.049,.037,.04)
 if(type!==4)for(const k of [-1,1])bar(head,ink,[0,-.122,.503],[k*.039,-.151,.498],.009)
 // striped knitted scarf
 cyl(p,scarf,0,.698,0,.415,.133,.39)
 for(let i=0;i<24;i++)ball(p,i%4?scarf:cream,.381*Math.sin(i*TAU/24),.69,.381*Math.cos(i*TAU/24),.064,.093,.062)
 const tail=group(p,.174,.53,.33);tail.rotation.z=.29
 box(tail,scarf,0,0,0,.148,.375,.088,.03)
 for(let i=0;i<2;i++)box(tail,cream,0,-.132+i*.061,.047,.147,.026,.01)
 if(type===4||type===0||type===2){
 const hat=group(head,0,.298,0)
 cyl(hat,scarf,0,.099,0,.17,.297,.395)
 for(let i=0;i<28;i++)ball(hat,scarf,.378*Math.sin(i*TAU/28),0,.365*Math.cos(i*TAU/28),.064,.077,.061)
 ring(hat,cream,0,.084,0,.297,.017).rotation.x=pi/2
 ball(hat,snow,0,.291,0,.107)
 star(hat,gold,0,.011,.428,.072)
 }
 ball(p,fur,0,.34,-.32,.156)
 batch(p)
 shade(base,1.42,.73)
 return base
}
export function present(p,x,y,z,s,c,ribbon=gold){
 const g=group(p,x,y,z)
 g.scale.setScalar(s)
 box(g,c,0,.4,0,1,.8,.86,.034);box(g,c,0,.799,0,1.06,.168,.92,.024)
 box(g,ribbon,0,.45,0,.137,.914,.939);box(g,ribbon,0,.45,0,1.074,.916,.13)
 for(const k of [-1,1]){
 const m=ring(g,ribbon,.127*k,.969,0,.124,.034);m.scale.set(1.21,.56,1);m.rotation.z=k*.51
 }
}
export function candle(p,x,y,z,h=.42){
 cyl(p,cream,x,y+h/2,z,.109,h);cyl(p,gold,x,y+.03,z,.14,.05)
 ball(p,bright(0xffffad),x,y+h+.076,z,.041,.112,.041);glow(p,x,y+h+.09,z,.61)
}
export function furniture(item){
 const p=group(),kind=item.kind
 const shadow=(s,d=s)=>shade(p,s,d)
 if(kind==='gifts'){
 present(p,.24,0,-.12,.81,red);present(p,-.38,0,.19,.62,green,cream);present(p,.24,.715,-.12,.41,0xf4b253,red);shadow(2.5,1.66)
 }else if(kind==='cake'){
 cyl(p,snow,0,.05,0,.52,.065)
 for(let i=0;i<5;i++)cyl(p,[cream,red,snow,0xe99857,snow][i],0,.106+i*.072,0,.416,.074)
 for(let i=0;i<9;i++){
 const a=i*TAU/9;ball(p,red,.32*Math.cos(a),.499,.32*Math.sin(a),.069,.1,.069)
 }
 candle(p,0,.46,0,.29);shadow(1.5)
 }else if(kind==='candle'){
 for(let i=-1;i<2;i++)candle(p,i*.244,0,0,[.43,.72,.54][i+1]);shadow(1.21,.64)
 }else if(kind==='lamp'){
 cyl(p,dark,0,.075,0,.349,.15,.476);cyl(p,oak,0,1.4,0,.052,2.8)
 ball(p,gold,0,2.28,0,.16);cyl(p,bright(0xffca79),0,2.71,0,.41,.76,.752,32)
 for(let i=0;i<32;i++){let a=i*TAU/32;bar(p,0xffb348,[.41*Math.sin(a),3.09,.41*Math.cos(a)],[.751*Math.sin(a),2.33,.751*Math.cos(a)],.013)}
 glow(p,0,2.44,.08,2.91);shadow(2)
 }else if(kind==='chair'){
 for(let k of [-1,1]){
 for(let j of [-1,1])cyl(p,oak,1.26*k,.17,.51*j,.086,.34)
 box(p,0x164537,1.42*k,.75,0,.4,.81,1.56,.166)
 box(p,0x245a45,.61*k,1.13,-.456,1.34,1.12,.479,.176).rotation.x=-.13
 box(p,0x31664a,.61*k,.634,.147,1.24,.324,1.227,.131)
 const g=group(p,k*.955,1.092,-.015);g.rotation.z=-k*.23;g.rotation.x=-.23
 box(g,k===1?red:cream,0,0,0,.723,.702,.28,.13);star(g,k===1?cream:red,0,0,.139,.204)
 }
 box(p,green,0,.396,0,3.06,.303,1.53,.095);shadow(5.4,2.92)
 }else if(kind==='table'||kind==='stool'){
 const t=kind==='table'
 for(let i=0;i<4;i++){const a=(i+.5)*pi/2;bar(p,oak,[Math.sin(a)*(t?.62:.32),.58,Math.cos(a)*(t?.62:.32)],[Math.sin(a)*(t?.70:.418),0,Math.cos(a)*(t?.7:.418)],.065)}
 cyl(p,oak,0,.607,0,t?.921:.471,.152)
 if(t){
 cyl(p,0xbd7041,0,.69,0,.914,.028)
 for(let k of [-1,1]){
 cyl(p,k>0?green:red,k*.33,.87,.03,.149,.332,.128)
 cyl(p,dark,k*.33,1.038,.03,.127,.01)
 ring(p,k>0?green:red,k*.479,.89,.03,.089,.026)
 }
 }else{
 cyl(p,red,0,.731,0,.474,.17);const s=star(p,cream,0,.82,0,.318);s.rotation.x=-pi/2;s.scale.z=.07
 }
 shadow(t?2.66:1.63)
 }else if(kind==='snowman'){
 ball(p,snow,0,.433,0,.459);ball(p,snow,0,1,0,.332)
 cyl(p,red,0,.77,0,.33,.154)
 for(const k of [-1,1])ball(p,ink,.122*k,1.05,.311,.027)
 cyl(p,0xff7100,0,1,.401,0,.229,.052).rotation.x=pi/2
 cyl(p,green,0,1.283,0,.34,.062);cyl(p,green,0,1.451,0,.251,.3)
 shadow(1.61)
 }else if(kind==='books'){
 for(let i=0;i<4;i++){const g=group(p,0,i*.14+.075,0);g.rotation.y=i*.22;box(g,[green,red,oak,dark][i],0,0,0,.712,.14,.511);box(g,cream,0,0,.013,.696,.098,.51)}
 shadow(1.48)
 }else if(kind==='plant'){
 cyl(p,0xcc623a,0,.272,0,.339,.544,.23);for(let i=0;i<4;i++)cyl(p,green,0,.91+i*.277,0,0,.871,.64-i*.094)
 shadow(1.68)
 }else if(kind==='plush'){p.add(animal(2));p.scale.setScalar(.65)}
 else if(kind==='photo'){
 box(p,cream,0,0,0,.748,.922,.03);const g=group(p,0,.044,0);photograph(g,item.src,.655,.657)
 box(p,oak,0,.462,.044,.073,.18,.076)
 }else if(kind==='light'){
 bar(p,oak,[0,.3,0],[0,.1,0],.008);cyl(p,gold,0,.145,0,.063,.086)
 ball(p,bright(item.color),0,0,0,.151,.183,.151);glow(p,0,0,.08,.978,item.color);star(p,bright(0xfffbca),0,0,.154,.075)
 }
 return batch(p)
}
