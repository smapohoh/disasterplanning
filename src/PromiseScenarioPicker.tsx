import {useState} from 'react'
import {ChevronDown,Check,MessageCircleQuestion} from 'lucide-react'
import {Button} from '@/components/ui/button'
import {Sheet,SheetContent,SheetHeader,SheetTitle,SheetDescription} from '@/components/ui/sheet'
import {promiseScenarios,recommendedScenarios,scenarioFor} from './promise-scenarios'
export function PromiseScenarioPicker({value,level,readOnly,disabled,onChange}:{value?:string;level:number;readOnly:boolean;disabled:boolean;onChange:(id:string)=>void}){
 const [open,setOpen]=useState(false),selected=scenarioFor(value),recommended=recommendedScenarios(level)
 const option=(s:typeof promiseScenarios[number])=><Button type="button" variant="ghost" className="scenario-option" key={s.id} aria-pressed={value===s.id} onClick={()=>{onChange(s.id);setOpen(false)}}><span><strong>{s.title}</strong><small>{s.detail}</small></span>{value===s.id&&<Check/>}</Button>
 return <><div className="promise-scenario"><Button type="button" variant="outline" className="promise-scenario-trigger" disabled={disabled||readOnly} onClick={()=>setOpen(true)}><MessageCircleQuestion/><span><small>어떤 상황의 약속인가요?</small><strong>{selected?.title||'상황 선택 (선택)'}</strong></span>{!readOnly&&<ChevronDown/>}</Button></div><Sheet open={open} onOpenChange={setOpen}><SheetContent side="bottom" className="scenario-sheet"><SheetHeader><SheetTitle>어떤 상황에 대비할까요?</SheetTitle><SheetDescription>하나만 고르면 행동약속 예시를 보여드려요. 상황은 나중에 바꿔도 괜찮아요.</SheetDescription></SheetHeader><div className="sheet-body scenario-sheet-body"><p className="scenario-group-label">{['첫번째','두번째','세번째'][level]} 약속에 추천해요</p>{recommended.map(option)}<details className="scenario-more"><summary>다른 상황도 보기</summary>{promiseScenarios.filter(s=>!recommended.some(r=>r.id===s.id)).map(option)}</details><Button type="button" variant="text" onClick={()=>{onChange('');setOpen(false)}}>상황을 정하지 않고 작성하기</Button></div></SheetContent></Sheet></>
}
