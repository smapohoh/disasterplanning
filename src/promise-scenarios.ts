export const promiseScenarios=[
 {id:'no-contact',title:'모든 연락이 안 될 때',detail:'전화도 인터넷도 연결되지 않아요.',example:'연락이 안 되면 먼저 내 안전을 확보하고, 이동이 안전할 때 약속 장소로 가요. 상대를 찾으러 위험한 곳으로 돌아가지 않아요.'},
 {id:'no-transit',title:'대중교통이 멈췄을 때',detail:'연락은 되지만 버스·전철을 탈 수 없어요.',example:'교통이 멈추면 안전한 곳에서 대기하고, 연락이 되면 위치를 남겨요. 이동 경로가 안전한지 확인하기 전에는 출발하지 않아요.'},
 {id:'unsafe-place',title:'약속 장소에 갈 수 없을 때',detail:'장소가 위험해졌거나 출입이 통제돼요.',example:'약속 장소가 위험하거나 통제되면 들어가지 않고, 다음 약속을 따라요. 연락이 되면 바뀐 위치와 행동을 알려요.'},
 {id:'no-internet',title:'전화만 되고 인터넷은 안 될 때',detail:'메신저·온라인 지도를 사용할 수 없어요.',example:'인터넷이 안 되면 가족에게 전화로 내 위치를 알려요. 통화도 안 되면 문자를 시도하고, 저장한 PDF의 약속을 확인해요.'},
 {id:'no-calls',title:'전화는 안 되고 인터넷만 될 때',detail:'통화 대신 메신저로 연락할 수 있어요.',example:'전화가 안 되면 가족 단체 채팅에 내 위치와 안전 여부, 다음 행동을 남겨요. 답장이 없어도 위험한 곳으로 찾으러 가지 않아요.'},
 {id:'unsafe-route',title:'이동 경로가 위험할 때',detail:'목적지는 괜찮지만 길이 막혔어요.',example:'가는 길이 위험하거나 통제되면 무리해서 이동하지 않아요. 가까운 안전한 곳에서 안내를 확인하고, 연락이 되면 위치를 알려요.'},
 {id:'no-phone',title:'휴대폰을 쓸 수 없을 때',detail:'배터리가 없거나 분실·파손됐어요.',example:'휴대폰을 쓸 수 없으면 미리 보관한 종이 약속을 확인해요. 먼저 내 안전을 확보하고, 도움을 받아 연락할 수 있으면 위치를 알려요.'},
 {id:'partial-contact',title:'일부 멤버만 연락될 때',detail:'몇 명의 위치와 행동만 확인돼요.',example:'연락이 되는 멤버에게 내 위치와 행동을 공유해요. 연락이 안 되는 멤버는 정해둔 약속을 따를 것으로 생각하고 무리하게 찾으러 가지 않아요.'},
 {id:'need-help',title:'혼자 이동하기 어려울 때',detail:'부상·돌봄 등으로 도움이 필요해요.',example:'혼자 이동하기 어려우면 현재 위치와 필요한 도움을 알려요. 안전한 곳에서 주변이나 관계 기관에 도움을 요청해요.'},
 {id:'overnight',title:'오늘 안에 만나기 어려울 때',detail:'통신·교통 장애나 재난이 오래 이어져요.',example:'오늘 만나기 어려우면 안전하게 머무를 곳을 먼저 확보해요. 연락이 되면 머무는 위치와 다음 연락 방법을 공유해요.'},
] as const
export function scenarioFor(id?:string){return promiseScenarios.find(s=>s.id===id)}
export function scenarioLabel(id?:string){return scenarioFor(id)?.title||'상황 미설정'}
export function recommendedScenarios(level:number){const ids=level===0?['no-contact','no-transit','no-calls']:level===1?['unsafe-place','unsafe-route','no-contact']:['unsafe-route','overnight','need-help'];return ids.map(id=>promiseScenarios.find(s=>s.id===id)!)}
