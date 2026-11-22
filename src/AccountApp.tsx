import {useEffect,useRef,useState} from 'react'
import type {Session} from '@supabase/supabase-js'
import {supabase,authError,emailRedirectTo,confirmEmailFromUrl} from './auth'
import {Button} from '@/components/ui/button'
import {Input} from '@/components/ui/input'
import {Card,CardContent} from '@/components/ui/card'
import {ArrowLeft} from 'lucide-react'
import {FlowHeading,PromiseFlow,OnboardingIntro,type FlowGroup} from './PromiseFlow'
import type {PromiseDocument} from './promise-flow'
import './foundations.css'
import './app.css'
import './flow.css'
type User={id:string;name:string;email:string}
type Group={id:string;name:string;count:number;leader:boolean}
async function api(path:string,method='GET',body?:unknown){
 const token=(await supabase?.auth.getSession())?.data.session?.access_token
 const headers:Record<string,string>={};if(body)headers['Content-Type']='application/json';if(token)headers.Authorization='Bearer '+token
 const response=await fetch('/api/'+path,{method,headers,body:body?JSON.stringify(body):undefined,credentials:'same-origin'})
 let result;try{result=await response.json()}catch{throw Error('서비스에 연결하지 못했어요. 잠시 후 다시 시도해 주세요.')}
 if(!response.ok)throw Error(result.error||'요청을 처리하지 못했어요.')
 return result
}
export default function AccountApp(){
 const [user,setUser]=useState<User|null>(null),[loading,setLoading]=useState(true),[mode,setMode]=useState<'signup'|'login'>('signup'),[error,setError]=useState(''),[notice,setNotice]=useState(''),[busy,setBusy]=useState(false)
 const [name,setName]=useState(''),[email,setEmail]=useState(''),[password,setPassword]=useState(''),[pendingEmail,setPendingEmail]=useState(''),[cooldown,setCooldown]=useState(0)
 const [groups,setGroups]=useState<Group[]>([]),[createdCount,setCreatedCount]=useState(0),[selected,setSelected]=useState(''),[groupName,setGroupName]=useState(''),[place,setPlace]=useState(''),[current,setCurrent]=useState<FlowGroup|null>(null)
 const [intro,setIntro]=useState(true),[newGroup,setNewGroup]=useState(false)
 const [inviteToken,setInviteToken]=useState(()=>new URLSearchParams(location.hash.slice(1)).get('invite')||localStorage.getItem('moida-pending-invite')||'')
 const [invite,setInvite]=useState<{name:string;leaderName:string;count:number}|null>(null)
 const subject=useRef<string|null>(null),groupRef=useRef<FlowGroup|null>(null)
 useEffect(()=>{groupRef.current=current},[current])
 useEffect(()=>{if(cooldown<=0)return;const t=setTimeout(()=>setCooldown(x=>x-1),1000);return()=>clearTimeout(t)},[cooldown])
 useEffect(()=>{if(!inviteToken)return;api('invites/'+encodeURIComponent(inviteToken)).then(setInvite).catch(e=>setError(e.message))},[inviteToken])
 useEffect(()=>{
  let active=true;const timers=new Set<ReturnType<typeof setTimeout>>()
  async function apply(session:Session|null){
   if(!active)return
   if(!session){subject.current=null;setUser(null);setGroups([]);setCurrent(null);setLoading(false);return}
   if(subject.current===session.user.id)return
   subject.current=session.user.id
   try{const me=await api('me'),list=await api('groups');if(!active)return;setUser(me.user);setGroups(list.groups);setCreatedCount(list.createdCount);setSelected(list.groups[0]?.id||'');setIntro(true)}catch(e){subject.current=null;if(active)setError(e instanceof Error?e.message:'로그인을 확인하지 못했어요.')}finally{if(active)setLoading(false)}
  }
  if(!supabase){setError('이메일 인증 설정을 확인해 주세요.');setLoading(false);return}
  const {data:{subscription}}=supabase.auth.onAuthStateChange((event,session)=>{if(event==='SIGNED_OUT')void apply(null);if(event==='SIGNED_IN'){const t=setTimeout(()=>{timers.delete(t);void apply(session)},0);timers.add(t)}})
  void(async()=>{try{if(await confirmEmailFromUrl())if(active)setNotice('이메일 확인이 완료됐어요. 첫 약속을 정해볼까요?');const {data,error}=await supabase!.auth.getSession();if(error)throw error;await apply(data.session)}catch(e){if(active){setError(e instanceof Error?e.message:'인증을 확인하지 못했어요.');setLoading(false)}}})()
  return()=>{active=false;subject.current=null;subscription.unsubscribe();for(const t of timers)clearTimeout(t)}
 },[])
 async function run(action:()=>Promise<void>){setBusy(true);setError('');try{await action()}catch(e){setError(e instanceof Error?e.message:'잠시 후 다시 시도해 주세요.')}finally{setBusy(false)}}
 async function authenticate(e:React.FormEvent){e.preventDefault();await run(async()=>{
  if(!supabase)throw Error('이메일 인증 설정이 필요해요.')
  if(inviteToken)localStorage.setItem('moida-pending-invite',inviteToken)
  if(mode==='signup'){const {error}=await supabase.auth.signUp({email:email.trim(),password,options:{data:{display_name:name.trim()},emailRedirectTo:emailRedirectTo()}});if(error)throw Error(authError(error));setPendingEmail(email.trim());setPassword('');setCooldown(60);setNotice('확인 메일의 링크를 눌러 주세요. 이미 가입했다면 로그인해 주세요.')}
  else{const {error}=await supabase.auth.signInWithPassword({email:email.trim(),password});if(error)throw Error(authError(error));setPassword('');setPendingEmail('')}
 })}
 async function resend(){await run(async()=>{if(!supabase)throw Error('인증 설정이 필요해요.');const {error}=await supabase.auth.resend({type:'signup',email:email.trim(),options:{emailRedirectTo:emailRedirectTo()}});if(error)throw Error(authError(error));setCooldown(60);setNotice('확인 메일함과 스팸함을 확인해 주세요.')})}
 async function continueToPromise(e:React.FormEvent){e.preventDefault();await run(async()=>{
  let group:FlowGroup
  if(inviteToken){group=await api('invites/'+encodeURIComponent(inviteToken)+'/join','POST',{place});setInviteToken('');setInvite(null);localStorage.removeItem('moida-pending-invite');history.replaceState(null,'',location.pathname)}
  else if(groups.length&&!newGroup){group=await api('groups/'+selected)}
  else{if(createdCount>=3)throw Error('그룹은 최대 3개까지 만들 수 있어요. 기존 그룹을 선택해 주세요.');group=await api('groups','POST',{name:groupName,place});setGroups(previous=>[{id:group.id,name:group.name,count:group.document.plan.members.length,leader:true},...previous]);setCreatedCount(n=>n+1);setSelected(group.id);setNewGroup(false);setGroupName('')}
  groupRef.current=group;setCurrent(group)
 })}
 async function savePromise(document:PromiseDocument){const group=groupRef.current;if(!group)throw Error('그룹을 다시 선택해 주세요.');const saved:FlowGroup=await api('groups/'+group.id,'PUT',{version:group.version,document});groupRef.current=saved;setCurrent(saved);return saved}
 async function logout(){await run(async()=>{const {error}=await supabase!.auth.signOut({scope:'local'});if(error)throw Error(authError(error));setCurrent(null);setNotice('');setPendingEmail('');setPassword('');setEmail('');setName('');setPlace('');setGroupName('');setIntro(true)})}
 if(loading)return <main className="account-shell flow-shell"><p role="status">모이다를 준비하고 있어요…</p></main>
 return <main className="account-shell flow-shell">
 {user&&<div className="flow-account"><span>{user.name}님</span><Button variant="ghost" disabled={busy} onClick={logout}>로그아웃</Button></div>}
 {notice&&<p className="flow-notice" role="status">{notice}</p>}
 {!user?<><FlowHeading step={1} title={pendingEmail?'메일함을 확인해 주세요':mode==='signup'?'떨어져 있어도, 함께 준비해요':'다시 만나 반가워요'} description={pendingEmail?'확인 메일을 누르면 가입이 완료되고 첫 약속을 정할 수 있어요.':'가족·친구와 만날 곳, 연락이 안 될 때의 행동을 미리 정해요.'}/>{pendingEmail?<Card><CardContent className="flow-section"><h2>이메일 확인</h2><p>{pendingEmail}</p><p className="muted">메일이 보이지 않으면 스팸함도 확인해 주세요.</p><Button variant="outline" disabled={busy||cooldown>0} onClick={resend}>{cooldown?`${cooldown}초 후 다시 받기`:'확인 메일 다시 받기'}</Button></CardContent></Card>:<form className="account-form" onSubmit={authenticate}>{mode==='signup'&&<label>이름<Input autoComplete="name" required maxLength={20} placeholder="함께할 사람들이 부를 이름" value={name} onChange={e=>setName(e.target.value)}/></label>}<label>이메일<Input type="email" required autoComplete="email" placeholder="확인 메일을 받을 이메일" value={email} onChange={e=>setEmail(e.target.value)}/></label><label>비밀번호<Input required type="password" minLength={10} maxLength={128} autoComplete={mode==='signup'?'new-password':'current-password'} value={password} onChange={e=>setPassword(e.target.value)}/><small className="muted">10자 이상 입력해 주세요.</small></label><Button type="submit" disabled={busy}>{busy?'처리 중…':mode==='signup'?'확인 메일 받고 시작하기':'로그인'}</Button></form>}{!pendingEmail&&mode==='login'&&email.trim()&&<Button variant="outline" disabled={busy||cooldown>0} onClick={resend}>확인 메일 다시 받기{cooldown>0&&` · ${cooldown}초`}</Button>}<Button variant="ghost" onClick={()=>{setMode(mode==='signup'?'login':'signup');setPendingEmail('');setNotice('');setError('')}}>{pendingEmail?'이미 가입했다면 로그인':mode==='signup'?'이미 계정이 있어요 · 로그인':'처음이에요 · 회원가입'}</Button><p className="flow-note muted">로컬과 배포 앱에서 같은 계정을 사용할 수 있어요.</p></>:
 current?<PromiseFlow key={current.id} group={current} actorId={user.id} onSave={savePromise} onBack={()=>{setCurrent(null);setError('');setNotice('')}}/>:
 intro?<OnboardingIntro onContinue={()=>{setIntro(false);setNotice('');setError('')}}/>:
 <><Button variant="ghost" className="flow-back" disabled={busy} onClick={()=>{setIntro(true);setError('')}}><ArrowLeft/>이전</Button><FlowHeading step={2} title={inviteToken?'초대받은 그룹과 함께해요':'누구와 약속할까요?'} description={inviteToken?'평소에 있는 장소를 적고 함께할 그룹에 참여해요.':'약속을 담을 그룹을 정하면 바로 작성할 수 있어요.'}/><form className="account-form" onSubmit={continueToPromise}>{inviteToken?<><Card><CardContent><h2>{invite?.name||'초대 확인 중…'}</h2>{invite&&<p className="muted">{invite.leaderName} 대표 · {invite.count}/6명</p>}</CardContent></Card><label>나의 평소 장소<Input required maxLength={40} placeholder="예: 집, 회사, 학교" value={place} onChange={e=>setPlace(e.target.value)}/></label></>:groups.length&&!newGroup?<><label>약속할 그룹<select className="leader-select" value={selected} onChange={e=>setSelected(e.target.value)}>{groups.map(g=><option key={g.id} value={g.id}>{g.name} · {g.count}명</option>)}</select></label>{createdCount<3&&<Button type="button" variant="ghost" onClick={()=>setNewGroup(true)}>새 그룹으로 시작하기</Button>}</>:<><label>그룹 이름<Input required maxLength={40} placeholder="예: 우리 가족, 함께 사는 친구들" value={groupName} onChange={e=>setGroupName(e.target.value)}/></label><label>나의 평소 장소<Input required maxLength={40} placeholder="예: 집, 회사, 학교" value={place} onChange={e=>setPlace(e.target.value)}/></label>{groups.length>0&&<Button type="button" variant="ghost" onClick={()=>setNewGroup(false)}>기존 그룹 선택하기</Button>}</>}<Button type="submit" disabled={busy||(!!inviteToken&&!invite)}>{busy?'준비 중…':'이 그룹의 약속 정하기'}</Button></form></>}
 {error&&<p role="alert" className="error">{error}</p>}
 </main>
}
