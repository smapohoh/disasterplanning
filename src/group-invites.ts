export function invitationToken(value:string){
 let token=value.trim()
 if(/^https?:\/\//i.test(token)){try{token=new URLSearchParams(new URL(token).hash.slice(1)).get('invite')||''}catch{return ''}}
 return /^[A-Za-z0-9_-]{20,200}$/.test(token)?token:''
}
export function invitationMessage(groupName:string,url:string){return `KOKODE에서 ${groupName}의 재난 약속을 함께 만들어요. 아래 링크로 가입하고 그룹에 참여해 주세요.\n${url}`}
export function invitationShareData(groupName:string,url:string){return {title:'KOKODE 그룹 초대',text:`KOKODE에서 ${groupName}의 재난 약속을 함께 만들어요. 링크로 가입하고 그룹에 참여해 주세요.`,url}}
export async function shareInvitation(groupName:string,url:string,share?:((data:{title:string;text:string;url:string})=>Promise<void>)){
 if(!share)return 'unsupported'
 try{await share(invitationShareData(groupName,url));return 'opened'}catch(e){if((e as {name?:string})?.name==='AbortError')return 'cancelled';throw e}
}
