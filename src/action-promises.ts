export type ActionItem={id:string;target?:string;place?:string;condition?:string;detail?:string;backupMemberId?:string}
export type ActionDraft={mode:'recommended'|'direct';items:ActionItem[];note:string;directText:string}
type Category='safety'|'children'|'care'|'pets'|'contact'|'move'|'supplies'|'roles'
export const actionCategories: {id:Category;label:string}[]=[{id:'safety',label:'나의 안전'},{id:'children',label:'자녀'},{id:'care',label:'부모님·돌봄'},{id:'pets',label:'반려동물'},{id:'contact',label:'연락·안부'},{id:'move',label:'만남·이동'},{id:'supplies',label:'비상용품'},{id:'roles',label:'역할 분담'}]
export const actionOptions: {id:string;category:Category;title:string;target?:string;place?:string;condition?:string;backup?:boolean}[]=[
 {id:'safe-now',category:'safety',title:'현재 있는 곳에서 먼저 안전을 확보해요',place:'예: 회사의 안내받은 안전한 장소'},
 {id:'stay-home',category:'safety',title:'집이 안전하다면 집에서 대기해요',condition:'예: 집에 머물러도 안전하고 대피 안내가 없을 때'},
 {id:'stay-work',category:'safety',title:'직장이 안전하다면 직장에서 대기해요',place:'예: 회사명과 대기 장소'},
 {id:'official',category:'safety',title:'공식 대피 안내에 따라 대피해요',place:'예: 미리 확인한 재난 유형에 맞는 대피 장소'},
 {id:'child-daycare',category:'children',title:'안전한 이동·인계가 가능하면 어린이집에서 아이를 데려와요',target:'예: 담당할 아이 이름',place:'예: 어린이집 이름',condition:'예: 시설의 인계 방침과 등록 보호자 정보를 확인한 뒤',backup:true},
 {id:'child-school',category:'children',title:'안전한 이동·인계가 가능하면 학교에서 아이를 데려와요',target:'예: 담당할 자녀 이름',place:'예: 학교 이름',condition:'예: 학교의 보호자 인계 안내에 따라',backup:true},
 {id:'child-kindergarten',category:'children',title:'유치원의 안내에 따라 아이 인계를 준비해요',target:'예: 아이 이름',place:'예: 유치원 이름',condition:'예: 이동과 인계가 가능하다고 확인되면',backup:true},
 {id:'child-academy',category:'children',title:'학원의 안내에 따라 아이 인계를 준비해요',target:'예: 담당할 자녀 이름',place:'예: 학원 이름',condition:'예: 학원의 인계 안내를 확인한 뒤',backup:true},
 {id:'child-stay',category:'children',title:'아이와 함께 안전한 곳에서 대기해요',target:'예: 함께할 아이 이름',place:'예: 대기할 안전한 장소',backup:true},
 {id:'parent-check',category:'care',title:'부모님의 안전을 확인해요',target:'예: 확인할 부모님',condition:'예: 먼저 내 안전을 확보한 뒤',backup:true},
 {id:'care-help',category:'care',title:'돌봄이 필요한 가족의 대피를 도와요',target:'예: 도움이 필요한 가족',condition:'예: 내가 안전하게 도울 수 있을 때',backup:true},
 {id:'care-facility',category:'care',title:'가족이 있는 돌봄 시설에 연락해요',target:'예: 가족 이름',place:'예: 요양시설 이름',backup:true},
 {id:'care-medicine',category:'care',title:'필요한 약과 의료용품을 챙겨요',target:'예: 누구의 약인지',condition:'예: 안전하게 챙길 수 있을 때',backup:true},
 {id:'pet-check',category:'pets',title:'반려동물의 안전을 확인해요',target:'예: 반려동물 이름',backup:true},
 {id:'pet-evacuate',category:'pets',title:'반려동물과 동반 가능한 곳으로 대피해요',target:'예: 반려동물 이름',place:'예: 동반 가능 여부를 확인한 시설',condition:'예: 공식 대피 안내와 시설의 동반 규칙에 따라',backup:true},
 {id:'pet-carrier',category:'pets',title:'이동장과 반려동물 용품을 챙겨요',target:'예: 이동장·사료·약',place:'예: 물품 보관 장소',condition:'예: 안전하게 챙길 수 있을 때',backup:true},
 {id:'pet-backup',category:'pets',title:'돌볼 수 없으면 합의한 대체 담당자에게 부탁해요',target:'예: 반려동물 이름',backup:true},
 {id:'contact-group',category:'contact',title:'안전 확보 후 그룹에 내 위치와 안부를 알려요',condition:'예: 카카오톡 가족 단체방으로'},
 {id:'contact-sms',category:'contact',title:'전화가 안 되면 문자메시지를 시도해요',target:'예: 먼저 연락할 사람'},
 {id:'contact-messenger',category:'contact',title:'인터넷이 되면 메신저로 연락해요',condition:'예: LINE 가족 단체방에 위치·상태·다음 행동 남기기'},
 {id:'contact-call',category:'contact',title:'인터넷이 안 되면 전화나 SMS를 시도해요',target:'예: 연락할 사람과 우선순위'},
 {id:'contact-restore',category:'contact',title:'통신이 복구되면 현재 위치와 상태를 공유해요',condition:'예: 전화 또는 가족 단체방으로'},
 {id:'move-meeting',category:'move',title:'이동이 안전할 때 약속 장소로 가요',condition:'예: 경로가 안전하고 이동 제한이 없다고 확인되면'},
 {id:'move-backup',category:'move',title:'약속 장소를 이용할 수 없으면 다음 약속을 따라요',condition:'예: 장소가 위험하거나 출입이 통제되면'},
 {id:'move-wait',category:'move',title:'교통이 멈추거나 이동이 위험하면 안전한 곳에서 대기해요',place:'예: 대기할 안전한 장소'},
 {id:'move-no-search',category:'move',title:'연락이 안 돼도 무리해서 가족을 찾으러 가지 않아요'},
 {id:'move-overnight',category:'move',title:'당일 합류가 어려우면 안전하게 머물 곳을 확보해요',place:'예: 공식 안내에 따라 이용할 체류 시설 후보'},
 {id:'kit',category:'supplies',title:'안전하게 챙길 수 있다면 비상가방을 챙겨요',place:'예: 현관 수납장',backup:true},
 {id:'battery',category:'supplies',title:'휴대폰과 보조배터리를 챙겨요',place:'예: 충전기와 배터리 보관 장소'},
 {id:'documents',category:'supplies',title:'안전하게 챙길 수 있다면 필요한 서류를 챙겨요',target:'예: 신분증·필요한 서류',place:'예: 서류 보관 장소'},
 {id:'food',category:'supplies',title:'안전하게 챙길 수 있다면 물과 비상식량을 챙겨요',place:'예: 보관 장소',backup:true},
 {id:'role-check',category:'roles',title:'연락 가능한 그룹 멤버들의 안부를 모아 공유해요',target:'예: 확인할 멤버',backup:true},
 {id:'role-info',category:'roles',title:'관계 기관의 공식 정보를 가족에게 전달해요',condition:'예: 지자체 공식 안내를 확인한 뒤',backup:true},
 {id:'role-place',category:'roles',title:'안전한 범위에서 약속 장소의 이용 가능 여부를 확인해요',place:'예: 확인할 장소',backup:true},
 {id:'role-far',category:'roles',title:'멀리 사는 가족에게 상황을 전달해요',target:'예: 연락을 전달할 사람',backup:true},
]
export function optionFor(id:string){return actionOptions.find(x=>x.id===id)}
export function recommendedActions(scenario?:string){const ids=scenario==='no-calls'?['safe-now','contact-sms','contact-messenger','move-no-search']:scenario==='no-internet'?['safe-now','contact-call','move-no-search','kit']:scenario==='no-transit'||scenario==='unsafe-route'?['safe-now','move-wait','contact-group','move-overnight']:scenario==='unsafe-place'?['safe-now','move-backup','contact-restore','move-no-search']:scenario==='need-help'?['safe-now','care-help','care-medicine','contact-group']:scenario==='overnight'?['safe-now','move-overnight','contact-restore','kit']:['safe-now','move-meeting','move-no-search','contact-restore'];return ids.map(id=>optionFor(id)!)}
export function initialActionDraft(action:string):ActionDraft{return {mode:action.trim()?'direct':'recommended',items:[],note:action,directText:action}}
export function composeAction(draft:ActionDraft,members:{id:string;name:string}[]):string{
 if(draft.mode==='direct')return draft.directText.trim()
 return [...draft.items.map(item=>{const option=optionFor(item.id);if(!option)return '';const details=[item.target?.trim()&&`대상: ${item.target.trim()}`,item.place?.trim()&&`장소: ${item.place.trim()}`,item.condition?.trim()&&`조건: ${item.condition.trim()}`,item.backupMemberId&&members.some(m=>m.id===item.backupMemberId)&&`대체 담당: ${members.find(m=>m.id===item.backupMemberId)!.name}`,item.detail?.trim()].filter(Boolean);return option.title+(details.length?' ('+details.join(' · ')+')':'')}).filter(Boolean),draft.note.trim()].filter(Boolean).join('\n')
}
export function validateActionDraft(draft:ActionDraft,members:{id:string}[]){
 if(!['direct','recommended'].includes(draft.mode)||!Array.isArray(draft.items)||draft.items.length>8||new Set(draft.items.map(i=>i.id)).size!==draft.items.length)throw Error('추천 행동은 중복 없이 8개까지 선택할 수 있어요.')
 for(const item of draft.items){if(!optionFor(item.id))throw Error('선택한 행동을 다시 확인해 주세요.');for(const key of ['target','place','condition','detail'] as const)if(item[key]!==undefined&&(typeof item[key]!=='string'||item[key]!.length>100))throw Error('세부 내용은 항목당 100자까지 입력해 주세요.');if(item.backupMemberId&&!members.some(m=>m.id===item.backupMemberId))throw Error('대체 담당자를 그룹 멤버 중에서 다시 선택해 주세요.')}
 if(typeof draft.note!=='string'||draft.note.length>1000||typeof draft.directText!=='string'||draft.directText.length>6000)throw Error('행동약속의 길이를 확인해 주세요.')
}
