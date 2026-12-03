import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtemp,rm,readFile} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
const dir=await mkdtemp(join(tmpdir(),'moida-accounts-')),base='http://127.0.0.1:3139'
process.env.MOIDA_DB=join(dir,'test.sqlite')
// Exercise the same parsed-body entry point used by Vercel without opening a network port.
const {default:handler}=await import('../server/handler.mjs')
const {closeDatabase}=await import('../server/database.mjs')
const cookies={}
async function req(path,method='GET',body,as){
 const headers={origin:base,...(body?{'content-type':'application/json'}:{}),...(cookies[as]?{cookie:cookies[as]}:{})}
 const responseHeaders={};let status=200,result
 const res={setHeader(k,v){responseHeaders[k.toLowerCase()]=v},writeHead(code){status=code},end(text){result=JSON.parse(text)}}
 await handler({url:'/api/'+path,method,headers,body,socket:{remoteAddress:'127.0.0.1'}},res)
 const cookie=responseHeaders['set-cookie'];if(cookie&&as)cookies[as]=cookie.split(';')[0]
 return {status,data:result}
}

try{
await test('account, group, invitation and server authorization lifecycle',async t=>{
 let a,b,g,invite
 await t.test('signup creates independent accounts and empty homes',async()=>{a=await req('signup','POST',{name:'대표 테스트',email:'leader@example.test',password:'Local-test-pass-2026!'},'a');b=await req('signup','POST',{name:'친구 테스트',email:'friend@example.test',password:'Local-test-pass-2026!'},'b');assert.equal(a.status,200);assert.equal(b.status,200);assert.equal((await req('groups','GET',undefined,'a')).data.groups.length,0);assert.equal((await req('signup','POST',{name:'중복',email:'leader@example.test',password:'Local-test-pass-2026!'},'a')).status,409)})
 await t.test('group creator is representative; unknown accounts cannot read it',async()=>{g=(await req('groups','POST',{name:'가족 그룹',place:'회사'},'a')).data;assert.equal(g.document.plan.leaderId,a.data.user.id);assert.equal((await req('groups/'+g.id,'GET',undefined,'b')).status,404);assert.equal((await req('groups')).status,401);assert.equal((await req('?__route=groups/'+g.id,'GET',undefined,'a')).data.id,g.id)})
 await t.test('invitation admits an authenticated friend exactly once',async()=>{invite=(await req('groups/'+g.id+'/invites','POST',{},'a')).data.token;assert.equal((await req('invites/'+invite)).data.name,'가족 그룹');assert.equal((await req('invites/not-valid')).status,410);g=(await req('invites/'+invite+'/join','POST',{place:'학교'},'b')).data;assert.equal(g.document.plan.members.length,2);assert.equal((await req('invites/'+invite+'/join','POST',{place:'학교'},'b')).data.document.plan.members.length,2);assert.equal((await req('groups/'+g.id+'/invites','POST',{},'b')).status,403)})
 await t.test('meeting location persists through group reads and is controlled by the representative',async()=>{const point={lat:37.56679,lon:126.97842,label:'서울시청 테스트'},next=structuredClone(g.document);next.plan.meeting='서울시청';next.plan.meetingPoint=point;next.plan.revision++;const saved=await req('groups/'+g.id,'PUT',{version:g.version,document:next},'a');assert.equal(saved.status,200);g=saved.data;assert.deepEqual((await req('groups/'+g.id,'GET',undefined,'a')).data.document.plan.meetingPoint,point);const foreign=structuredClone(g.document);foreign.plan.meetingPoint.lat=12;foreign.plan.revision++;assert.equal((await req('groups/'+g.id,'PUT',{version:g.version,document:foreign},'b')).status,403);const invalid=structuredClone(g.document);invalid.plan.meetingPoint.lon=181;invalid.plan.revision++;assert.equal((await req('groups/'+g.id,'PUT',{version:g.version,document:invalid},'a')).status,400)})
 await t.test('server rejects foreign edits, stale writes, fake membership and permits own plan',async()=>{const next=structuredClone(g.document);next.plan.members[0].action='권한 없는 변경';next.plan.revision++;assert.equal((await req('groups/'+g.id,'PUT',{version:g.version,document:next},'b')).status,403);const own=structuredClone(g.document);own.plan.members.find(m=>m.id===b.data.user.id).action='학교에서 대기';own.plan.revision++;const saved=await req('groups/'+g.id,'PUT',{version:g.version,document:own},'b');assert.equal(saved.status,200);assert.equal((await req('groups/'+g.id,'PUT',{version:g.version,document:own},'b')).status,409);g=saved.data;const fake=structuredClone(g.document);fake.plan.members.push({id:'fake',name:'허위',place:'집'});assert.equal((await req('groups/'+g.id,'PUT',{version:g.version,document:fake},'a')).status,400)})
 await t.test('representative transfer applies immediately and invalidates old invitation',async()=>{const next=structuredClone(g.document);next.plan.leaderId=b.data.user.id;next.plan.revision++;g=(await req('groups/'+g.id,'PUT',{version:g.version,document:next},'a')).data;assert.equal(g.document.plan.leaderId,b.data.user.id);assert.equal((await req('groups/'+g.id+'/invites','POST',{},'a')).status,403);assert.equal((await req('invites/'+invite)).status,410);assert.equal((await req('groups/'+g.id+'/invites','POST',{},'b')).status,200)})
 await t.test('local group import checks ownership, preserves three plans and routes, and prevents duplicates',async()=>{const old='local-user',route={coordinates:[[127.04,37.54],[127.041,37.541]],distanceM:120,steps:['보행로를 따라 이동'],generatedAt:'2026-11-14',avoidStairs:true};const plans=[0,1,2].map(i=>({id:'slot-'+i,action:'기존 행동 '+i,when:'전환 조건 '+i,mode:i?'stay':'move',directions:'상세 안내 '+i,route:i?undefined:route,avoidStairs:true,reviewed:true}));const document={plan:{leaderId:old,meeting:'약속 장소',address:'정문',backup:'대체 장소',offline:'연락 두절 약속',revision:4,members:[{id:old,name:'친구 테스트',place:'집',action:'기존 행동 0',need:'도움',plans}]},confirmed:{[old]:4},reports:{[old]:{safety:'safe'}},reviewedAt:{[old]:'2026-11-14'},phase:'ready'};const payload={format:'moida-local-group-v1',sourceUserId:old,sourceGroupId:'local-source',ownerEmail:'friend@example.test',name:'가져온 가족',document};assert.equal((await req('groups/import','POST',payload,'a')).status,403);const imported=await req('groups/import','POST',payload,'b');assert.equal(imported.status,201);assert.equal(imported.data.document.plan.members[0].id,b.data.user.id);assert.deepEqual(imported.data.document.plan.members[0].plans,JSON.parse(JSON.stringify(plans)));assert.equal(imported.data.document.confirmed[b.data.user.id],4);const again=await req('groups/import','POST',payload,'b');assert.equal(again.status,200);assert.equal(again.data.id,imported.data.id);assert.equal(again.data.alreadyImported,true);assert.equal((await req('groups/import','POST',{...payload,document:{...document,plan:{...document.plan,members:[...document.plan.members,{id:'foreign'}]}}},'b')).status,400)})
 await t.test('creation limit is three per creator and survives transfer; joined groups do not consume slots',async()=>{for(let i=0;i<2;i++){assert.equal((await req('groups','POST',{name:'추가 그룹 '+i,place:'집'},'a')).status,201)}assert.equal((await req('groups','GET',undefined,'a')).data.createdCount,3);assert.equal((await req('groups','POST',{name:'네 번째 그룹',place:'집'},'a')).status,409);const foreign=(await req('groups','POST',{name:'초대받을 그룹',place:'학교'},'b')).data;const link=(await req('groups/'+foreign.id+'/invites','POST',{},'b')).data.token;assert.equal((await req('invites/'+link+'/join','POST',{place:'집'},'a')).status,200);const listed=(await req('groups','GET',undefined,'a')).data;assert.equal(listed.createdCount,3);assert.equal(listed.groups.length,4)})
 await t.test('sample family is account scoped, persistent and idempotent',async()=>{
  assert.equal((await req('groups/sample-family','POST',{})).status,401)
  const owner=(await req('signup','POST',{name:'샘플 대표',email:'sample@example.test',password:'Local-test-pass-2026!'},'sample')).data.user
  const sample=await req('groups/sample-family','POST',{},'sample');assert.equal(sample.status,201)
  assert.equal(sample.data.document.plan.leaderId,owner.id)
  assert.equal(sample.data.document.plan.members[0].name,owner.name)
  assert.equal(sample.data.document.plan.members.length,3)
  assert.ok(sample.data.document.plan.members.every(m=>m.action&&m.secondAction&&m.thirdAction))
  assert.equal((await req('groups/sample-family','POST',{},'sample')).data.id,sample.data.id)
  assert.equal((await req('groups','GET',undefined,'sample')).data.createdCount,1)
  assert.equal((await req('groups/'+sample.data.id,'GET',undefined,'b')).status,404)
  assert.equal((await req('groups/sample-family','POST',{},'a')).status,409)
 })
 await t.test('logout invalidates session; password is never stored in plaintext',async()=>{assert.equal((await req('logout','POST',{},'a')).status,200);assert.equal((await req('me','GET',undefined,'a')).status,401);assert.equal((await req('login','POST',{email:'leader@example.test',password:'wrong-password-2026!'},'a')).status,401);assert.equal((await req('login','POST',{email:'leader@example.test',password:'Local-test-pass-2026!'},'a')).status,200);const bytes=await readFile(join(dir,'test.sqlite-wal'));assert.equal(bytes.includes(Buffer.from('Local-test-pass-2026!')),false)})
})
}finally{closeDatabase();await rm(dir,{recursive:true,force:true})}
