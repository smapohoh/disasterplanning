import {useState} from 'react'
import {MapPin,Home,Building2,PenLine} from 'lucide-react'
import {Button} from '@/components/ui/button'
import {Input} from '@/components/ui/input'
export function OriginPicker({value,disabled,onChange}:{value:string;disabled:boolean;onChange:(value:string)=>void}){
 const [mode,setMode]=useState<'home'|'work'|'custom'>(()=>value==='집'?'home':value==='회사'?'work':'custom')
 const [custom,setCustom]=useState(()=>value==='집'||value==='회사'?'':value)
 return <section className="flow-section"><h2 className="promise-section-title"><MapPin aria-hidden="true"/>내가 출발할 곳</h2><div className="promise-origin-options" role="group" aria-label="출발 장소 선택">{[{id:'home',label:'집',Icon:Home},{id:'work',label:'회사',Icon:Building2},{id:'custom',label:'직접 입력',Icon:PenLine}].map(({id,label,Icon})=><Button type="button" key={id} variant={mode===id?'secondary':'outline'} aria-pressed={mode===id} disabled={disabled} onClick={()=>{setMode(id as typeof mode);onChange(id==='home'?'집':id==='work'?'회사':custom)}}><Icon/>{label}</Button>)}</div>{mode==='custom'&&<label><span className="sr-only">출발 장소 직접 입력</span><Input disabled={disabled} maxLength={100} placeholder="예: ○○학교, 회사 이름 또는 출발할 주소" value={value} onChange={e=>{setCustom(e.target.value);onChange(e.target.value)}}/></label>}</section>
}
