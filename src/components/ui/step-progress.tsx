import {cn} from '@/lib/utils'

// Compass published Step Progress example:
// https://compass.designcompass.org/components/step-progress
// The connected 1.0.17 registry predates this item. This component follows the
// published preview's structure and tokens, with noninteractive workflow labels.
export function StepProgress({steps,currentStep,completed=false,className}:{steps:string[];currentStep:number;completed?:boolean;className?:string}){
 return <ol className={cn('grid w-full gap-2',className)} style={{gridTemplateColumns:`repeat(${steps.length}, minmax(0, 1fr))`}} aria-label="첫 약속 만들기 진행 단계">
  {steps.map((label,i)=>{
   const active=!completed&&currentStep===i+1,done=completed||currentStep>i+1
   return <li key={label} className="min-w-0" aria-current={active?'step':undefined}>
    <div className="flex min-h-11 w-full flex-col items-stretch gap-3 py-2 text-left" data-state={done?'complete':active?'current':'upcoming'}>
     <span aria-hidden="true" className={cn('block h-1 w-full shrink-0 rounded-full transition-colors duration-200 motion-reduce:transition-none',done||active?'bg-primary':'bg-tab-muted')}/>
     <span className={cn('text-sm leading-5',active?'font-medium text-foreground':'text-muted-foreground')}>{i+1}. {label}<span className="sr-only">{done?' · 완료':active?' · 현재 단계':' · 예정'}</span></span>
    </div>
   </li>
  })}
 </ol>
}
