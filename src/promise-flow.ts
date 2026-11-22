import type {Saved} from './App'
export type PromiseDocument=Omit<Saved,'identity'>
export type PromiseFields={meeting:string;address:string;backup:string;offline:string;action:string;need:string}
export function promiseFields(document:PromiseDocument,actorId:string):PromiseFields{
 const p=document.plan,m=p.members.find(m=>m.id===actorId)
 return {meeting:p.meeting==='만남 장소를 정해 주세요'?'':p.meeting,address:p.address,backup:p.backup,offline:p.offline==='연락이 안 될 때의 약속을 함께 정해 주세요'?'':p.offline,action:m?.action||'',need:m?.need||''}
}
export function updatePromise(document:PromiseDocument,actorId:string,fields:PromiseFields):PromiseDocument{
 const next=structuredClone(document),p=next.plan,member=p.members.find(m=>m.id===actorId)
 if(!member)throw Error('참여한 그룹에서만 약속을 정할 수 있어요.')
 if(!fields.action.trim())throw Error('내가 할 행동을 한 줄로 입력해 주세요.')
 if(p.leaderId===actorId){
  if(!fields.meeting.trim()||!fields.offline.trim())throw Error('만남 장소와 연락이 안 될 때의 약속을 입력해 주세요.')
  if(fields.backup.trim()&&fields.meeting.trim()===fields.backup.trim())throw Error('첫 만남 장소와 대체 장소는 다르게 정해 주세요.')
  p.meeting=fields.meeting.trim().slice(0,60);p.address=fields.address.trim().slice(0,100);p.backup=fields.backup.trim().slice(0,60);p.offline=fields.offline.trim().slice(0,150)
 }
 member.action=fields.action.trim().slice(0,100);member.need=fields.need.trim().slice(0,120)
 member.plans=member.plans?.map((plan,i)=>i===0?{...plan,action:member.action!}:plan)
 if(JSON.stringify(p)!==JSON.stringify(document.plan)){p.revision++;next.confirmed={};next.phase='ready'}
 return next
}
