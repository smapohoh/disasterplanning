import {composeAction,validateActionDraft,type ActionDraft} from './action-promises.ts'
import type {Saved} from './App'
import {validMeetingPoint,type MeetingPoint} from './meeting-location.ts'
export type PromiseDocument=Omit<Saved,'identity'>
export type PromiseFields={actionDraft?:ActionDraft;origin?:string;scenario?:string;meetingMode?:'home'|'custom';meetingPoint?:MeetingPoint;meeting:string;address:string;backup:string;offline:string;action:string;need:string}
export function promiseFields(document:PromiseDocument,actorId:string):PromiseFields{
 const p=document.plan,m=p.members.find(m=>m.id===actorId)
 return {actionDraft:m?.actionDrafts?.[0],origin:m?.origins?.[0]??m?.place??'',scenario:p.scenario,meetingMode:p.meetingMode,meetingPoint:p.meetingPoint,meeting:p.meeting==='만남 장소를 정해 주세요'?'':p.meeting,address:p.address,backup:p.backup,offline:p.offline==='연락이 안 될 때의 약속을 함께 정해 주세요'?'':p.offline,action:m?.action||'',need:m?.need||''}
}
export function secondPromiseFields(document:PromiseDocument,actorId:string):PromiseFields{
 const p=document.plan.secondPromise,m=document.plan.members.find(m=>m.id===actorId)
 return {actionDraft:m?.actionDrafts?.[1],origin:m?.origins?.[1]??m?.place??'',scenario:p?.scenario,meetingMode:p?.meetingMode,meetingPoint:p?.meetingPoint,meeting:p?.meeting||'',address:p?.address||'',backup:'',offline:'',action:m?.secondAction||'',need:''}
}
export function thirdPromiseFields(document:PromiseDocument,actorId:string):PromiseFields{
 const p=document.plan.thirdPromise,m=document.plan.members.find(m=>m.id===actorId)
 return {actionDraft:m?.actionDrafts?.[2],origin:m?.origins?.[2]??m?.place??'',scenario:p?.scenario,meetingMode:p?.meetingMode,meetingPoint:p?.meetingPoint,meeting:p?.meeting||'',address:p?.address||'',backup:'',offline:'',action:m?.thirdAction||'',need:''}
}
function saveOrigin(member:PromiseDocument['plan']['members'][number],level:number,origin?:string){
 if(origin===undefined)return
 const value=origin.trim().slice(0,100)
 if(value!==(member.origins?.[level]??member.place))member.origins={...member.origins,[level]:value}
}
function saveActionDraft(member:PromiseDocument['plan']['members'][number],level:number,fields:PromiseFields,members:PromiseDocument['plan']['members']){
 if(fields.action.length>6000)throw Error('행동약속은 6,000자까지 저장할 수 있어요.')
 if(fields.actionDraft===undefined)return
 validateActionDraft(fields.actionDraft,members)
 if(composeAction(fields.actionDraft,members)!==fields.action.trim())throw Error('행동약속을 다시 확인해 주세요.')
 member.actionDrafts={...member.actionDrafts,[level]:structuredClone(fields.actionDraft)}
}
export function updatePromise(document:PromiseDocument,actorId:string,fields:PromiseFields,second?:PromiseFields,third?:PromiseFields):PromiseDocument{
 const next=structuredClone(document),p=next.plan,member=p.members.find(m=>m.id===actorId)
 if(!member)throw Error('참여한 그룹에서만 약속을 정할 수 있어요.')
 if(!fields.action.trim())throw Error('내가 할 행동을 한 줄로 입력해 주세요.')
 if(p.leaderId===actorId){
  if(fields.meetingMode!=='home'&&!fields.meeting.trim())throw Error('함께 만날 곳을 입력해 주세요.')
  if(fields.backup.trim()&&fields.meeting.trim()===fields.backup.trim())throw Error('첫 만남 장소와 대체 장소는 다르게 정해 주세요.')
  if(fields.meetingPoint&&!validMeetingPoint(fields.meetingPoint))throw Error('지도에서 선택한 위치를 다시 확인해 주세요.')
  if(fields.scenario!==undefined)p.scenario=fields.scenario.slice(0,60)
  if(fields.meetingMode)p.meetingMode=fields.meetingMode
  if(fields.meetingMode==='home')delete p.meetingPoint
  else if(fields.meetingPoint)p.meetingPoint={...fields.meetingPoint};else delete p.meetingPoint
  p.meeting=(fields.meeting.trim()||(fields.meetingMode==='home'?'집':'')).slice(0,60);p.address=fields.meetingMode==='home'?'':fields.address.trim().slice(0,100);p.backup=fields.backup.trim().slice(0,60);p.offline=fields.offline.trim().slice(0,150)
 }
 saveActionDraft(member,0,fields,p.members)
 saveOrigin(member,0,fields.origin)
 member.action=fields.action.trim().slice(0,6000);member.need=fields.need.trim().slice(0,120)
 member.plans=member.plans?.map((plan,i)=>i===0?{...plan,action:member.action!}:plan)
 if(second){
  if(!second.action.trim())throw Error('두번째 약속에서 내가 할 행동을 입력해 주세요.')
  if(p.leaderId===actorId){
   if(second.meetingMode!=='home'&&!second.meeting.trim())throw Error('두번째 약속의 만날 곳을 입력해 주세요.')
   if(second.meetingPoint&&!validMeetingPoint(second.meetingPoint))throw Error('두번째 약속의 지도 위치를 확인해 주세요.')
   p.secondPromise={...(second.scenario!==undefined?{scenario:second.scenario.slice(0,60)}:{}),meeting:(second.meeting.trim()||(second.meetingMode==='home'?'집':'')).slice(0,60),address:second.meetingMode==='home'?'':second.address.trim().slice(0,100),...(second.meetingMode?{meetingMode:second.meetingMode}:{}),...(second.meetingMode!=='home'&&second.meetingPoint?{meetingPoint:{...second.meetingPoint}}:{})}
  }
  saveActionDraft(member,1,second,p.members)
  saveOrigin(member,1,second.origin)
  member.secondAction=second.action.trim().slice(0,6000)
 }
 if(third&&!second&&!p.secondPromise)throw Error('두번째 약속을 먼저 정해 주세요.')
 if(third){
  if(!third.action.trim())throw Error('세번째 약속에서 내가 할 행동을 입력해 주세요.')
  if(p.leaderId===actorId){
   if(third.meetingMode!=='home'&&!third.meeting.trim())throw Error('세번째 약속의 만날 곳을 입력해 주세요.')
   if(third.meetingPoint&&!validMeetingPoint(third.meetingPoint))throw Error('세번째 약속의 지도 위치를 확인해 주세요.')
   p.thirdPromise={...(third.scenario!==undefined?{scenario:third.scenario.slice(0,60)}:{}),meeting:(third.meeting.trim()||(third.meetingMode==='home'?'집':'')).slice(0,60),address:third.meetingMode==='home'?'':third.address.trim().slice(0,100),...(third.meetingMode?{meetingMode:third.meetingMode}:{}),...(third.meetingMode!=='home'&&third.meetingPoint?{meetingPoint:{...third.meetingPoint}}:{})}
  }
  saveActionDraft(member,2,third,p.members)
  saveOrigin(member,2,third.origin)
  member.thirdAction=third.action.trim().slice(0,6000)
 }
 if(JSON.stringify(p)!==JSON.stringify(document.plan)){p.revision++;next.confirmed={};next.phase='ready'}
 return next
}

export function updatePromiseLevel(document:PromiseDocument,actorId:string,level:number,fields:PromiseFields):PromiseDocument{
 if(level===0)return updatePromise(document,actorId,fields)
 if(level!==1&&level!==2)throw Error('약속을 다시 선택해 주세요.')
 const next=structuredClone(document),p=next.plan,m=p.members.find(m=>m.id===actorId)
 if(!m)throw Error('참여한 그룹에서만 약속을 정할 수 있어요.')
 if(!fields.action.trim())throw Error('내가 할 행동을 입력해 주세요.')
 if(p.leaderId===actorId){
  if(fields.meetingMode!=='home'&&!fields.meeting.trim())throw Error('함께 만날 곳을 입력해 주세요.')
  if(fields.meetingPoint&&!validMeetingPoint(fields.meetingPoint))throw Error('지도 위치를 확인해 주세요.')
  p[level===1?'secondPromise':'thirdPromise']={...(fields.scenario!==undefined?{scenario:fields.scenario.slice(0,60)}:{}),meeting:(fields.meeting.trim()||(fields.meetingMode==='home'?'집':'')).slice(0,60),address:fields.meetingMode==='home'?'':fields.address.trim().slice(0,100),...(fields.meetingMode?{meetingMode:fields.meetingMode}:{}),...(fields.meetingMode!=='home'&&fields.meetingPoint?{meetingPoint:{...fields.meetingPoint}}:{})}
 }
 saveActionDraft(m,level,fields,p.members)
 saveOrigin(m,level,fields.origin)
 m[level===1?'secondAction':'thirdAction']=fields.action.trim().slice(0,6000)
 if(JSON.stringify(p)!==JSON.stringify(document.plan)){p.revision++;next.confirmed={};next.phase='ready'}
 return next
}
