import {useEffect,useRef,useState} from 'react'
import type {Session} from '@supabase/supabase-js'
import {supabase,authError,emailRedirectTo,confirmEmailFromUrl} from './auth'
import {Button} from '@/components/ui/button'
import {Input} from '@/components/ui/input'
import {Card,CardContent} from '@/components/ui/card'
import {KokodeAuthHeading} from './components/KokodeBrand'
import {ServiceOnboarding} from './ServiceOnboarding'
import {GroupJourney,type JourneyGroup} from './GroupJourney'
import './foundations.css'
import './app.css'
import './flow.css'
type User={id:string;name:string;email:string}
type Group=JourneyGroup
async function api(path:string,method='GET',body?:unknown){
 const token=(await supabase?.auth.getSession())?.data.session?.access_token
 const headers:Record<string,string>={};if(body)headers['Content-Type']='application/json';if(token)headers.Authorization='Bearer '+token
 const response=await fetch('/api/'+path,{method,headers,body:body?JSON.stringify(body):undefined,credentials:'same-origin'})
 let result;try{result=await response.json()}catch{throw Error('서비스에 연결하지 못했어요. 잠시 후 다시 시도해 주세요.')}
 if(!response.ok)throw Error(result.error||'요청을 처리하지 못했어요.')
 return result
}
export default function AccountApp(){
 const [authVisible,setAuthVisible]=useState(()=>sessionStorage.getItem('kokode-service-intro-seen')==='1')
 function showAuth(next:'signup'|'login'){sessionStorage.setItem('kokode-service-intro-seen','1');setAuthVisible(true);setMode(next);setError('');window.scrollTo({top:0})}
 const [user,setUser]=useState<User|null>(null),[loading,setLoading]=useState(true),[mode,setMode]=useState<'signup'|'login'>('signup'),[error,setError]=useState(''),[notice,setNotice]=useState(''),[busy,setBusy]=useState(false)
 const [name,setName]=useState(''),[email,setEmail]=useState(''),[password,setPassword]=useState(''),[pendingEmail,setPendingEmail]=useState(''),[cooldown,setCooldown]=useState(0)
 const [groups,setGroups]=useState<Group[]>([]),[createdCount,setCreatedCount]=useState(0)
 const [inviteToken,setInviteToken]=useState(()=>new URLSearchParams(location.hash.slice(1)).get('invite')||localStorage.getItem('moida-pending-invite')||'')
 const subject=useRef<string|null>(null)
 useEffect(()=>{const change=()=>setInviteToken(new URLSearchParams(location.hash.slice(1)).get('invite')||'');addEventListener('hashchange',change);return()=>removeEventListener('hashchange',change)},[])
 useEffect(()=>{if(cooldown<=0)return;const t=setTimeout(()=>setCooldown(x=>x-1),1000);return()=>clearTimeout(t)},[cooldown])
 useEffect(()=>{
  let active=true;const timers=new Set<ReturnType<typeof setTimeout>>()
  async function apply(session:Session|null){
   if(!active)return
   if(!session){subject.current=null;setUser(null);setGroups([]);setLoading(false);return}
   if(subject.current===session.user.id)return
   subject.current=session.user.id
   try{const me=await api('me'),list=await api('groups');if(!active)return;setUser(me.user);setGroups(list.groups);setCreatedCount(list.createdCount)}catch(e){subject.current=null;if(active)setError(e instanceof Error?e.message:'로그인을 확인하지 못했어요.')}finally{if(active)setLoading(false)}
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
 async function logout(){await run(async()=>{const {error}=await supabase!.auth.signOut({scope:'local'});if(error)throw Error(authError(error));setNotice('');setPendingEmail('');setPassword('');setEmail('');setName('')})}
 if(loading)return <main className={`account-shell flow-shell ${!user?(authVisible?'kokode-auth-shell':'service-intro-shell'):''}`}><p role="status">KOKODE를 준비하고 있어요…</p></main>
 return <main className={`account-shell flow-shell ${!user?'kokode-auth-shell':''}`}>
 {user&&<div className="flow-account"><span>{user.name}님</span><Button variant="ghost" disabled={busy} onClick={logout}>로그아웃</Button></div>}
 {notice&&<p className="flow-notice" role="status">{notice}</p>}
 {!user?(!authVisible?<ServiceOnboarding invited={!!inviteToken} onSignup={()=>showAuth('signup')} onLogin={()=>showAuth('login')}/>:<><KokodeAuthHeading description={pendingEmail?'이메일을 확인하고 첫 약속을 시작해요.':mode==='signup'?'소중한 사람들과, 연락이 끊겨도 이어지는 약속.':'미리 정한 우리의 약속을 이어가세요.'}/>{pendingEmail?<Card><CardContent className="flow-section"><h2>메일함을 확인해 주세요</h2><p>{pendingEmail}</p><p className="muted">메일이 보이지 않으면 스팸함도 확인해 주세요.</p><Button variant="outline" disabled={busy||cooldown>0} onClick={resend}>{cooldown?`${cooldown}초 후 다시 받기`:'확인 메일 다시 받기'}</Button></CardContent></Card>:<form className="account-form" onSubmit={authenticate}>{mode==='signup'&&<label>이름<Input autoComplete="name" required maxLength={20} placeholder="함께할 사람들이 부를 이름" value={name} onChange={e=>setName(e.target.value)}/></label>}<label>이메일<Input type="email" required autoComplete="email" placeholder="확인 메일을 받을 이메일" value={email} onChange={e=>setEmail(e.target.value)}/></label><label>비밀번호<Input required type="password" minLength={10} maxLength={128} autoComplete={mode==='signup'?'new-password':'current-password'} value={password} onChange={e=>setPassword(e.target.value)}/><small className="muted">10자 이상 입력해 주세요.</small></label><Button variant="default" size="md" className="w-full min-w-0 px-4" type="submit" disabled={busy} aria-busy={busy}>{busy?'처리 중…':mode==='signup'?'확인 메일 받고 시작하기':'로그인'}</Button></form>}{!pendingEmail&&mode==='login'&&email.trim()&&<Button variant="outline" disabled={busy||cooldown>0} onClick={resend}>확인 메일 다시 받기{cooldown>0&&` · ${cooldown}초`}</Button>}<Button variant="ghost" onClick={()=>{setMode(mode==='signup'?'login':'signup');setPendingEmail('');setNotice('');setError('')}}>{pendingEmail?'이미 가입했다면 로그인':mode==='signup'?'이미 계정이 있어요 · 로그인':'처음이에요 · 회원가입'}</Button><p className="flow-note muted kokode-auth-note">이메일 확인 후 함께할 그룹과 첫 약속을 정할 수 있어요.</p><Button variant="text" onClick={()=>{setAuthVisible(false);setError('');setNotice('');window.scrollTo({top:0})}}>KOKODE 알아보기</Button></>):
 <GroupJourney skipIntro key={user.id} user={user} initialGroups={groups} initialCreatedCount={createdCount} inviteToken={inviteToken} api={api} onInviteConsumed={()=>{setInviteToken('');localStorage.removeItem('moida-pending-invite');history.replaceState(null,'',location.pathname)}}/>}

 {error&&<p role="alert" className="error">{error}</p>}
 </main>
}
