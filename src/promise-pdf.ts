import {scenarioFor} from './promise-scenarios'
import {promiseMapImage} from './promise-map-image'
import type {FlowGroup} from './PromiseFlow'
export async function exportPromisePdf(group:FlowGroup){
 await document.fonts.load('400 28px "Pretendard Variable"')
 await document.fonts.ready
 const {jsPDF}=await import('jspdf')
 const pdf=new jsPDF({unit:'mm',format:'a4',compress:true}),w=1240,h=1754,margin=80
 let canvas!:HTMLCanvasElement,ctx!:CanvasRenderingContext2D,y=0,page=0
 function start(){canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;ctx=canvas.getContext('2d')!;ctx.fillStyle='#fff';ctx.fillRect(0,0,w,h);ctx.textBaseline='top';y=margin}
 function finish(){ctx.font='22px "Pretendard Variable",sans-serif';ctx.fillStyle='#666';ctx.fillText(`KOKODE · 약속 ${group.document.plan.revision}판 · ${++page}`,margin,h-65);if(page>1)pdf.addPage();pdf.addImage(canvas.toDataURL('image/jpeg',.95),'JPEG',0,0,210,297,undefined,'FAST')}
 function text(value:string,size=28,bold=false){const font=`${bold?650:400} ${size}px "Pretendard Variable",sans-serif`;ctx.font=font;const rows:string[]=[];for(const paragraph of value.split('\n')){let line='';for(const ch of paragraph){if(line&&ctx.measureText(line+ch).width>w-margin*2){rows.push(line);line=''}line+=ch}rows.push(line)}for(const row of rows){if(y+size*1.5>h-110){finish();start()}ctx.font=font;ctx.fillStyle='#202020';ctx.fillText(row,margin,y);y+=size*1.5}}
 start();text('KOKODE · 우리 그룹의 약속',44,true);y+=16;text(group.name,34,true);text(`저장 시각: ${new Date().toLocaleString('ko-KR')}`,23);y+=20;text('저장 당시의 약속이에요. 변경된 약속은 다시 내려받아 주세요. 실제 재난에서는 현장 안전과 관계 기관의 안내를 우선하세요.',24);y+=24
 const p=group.document.plan,meetings=[{scenario:p.scenario,meeting:p.meeting==='만남 장소를 정해 주세요'?'':p.meeting,address:p.address,meetingPoint:p.meetingPoint},p.secondPromise,p.thirdPromise]
 for(const [i,meeting] of meetings.entries()){if(h-y<220){finish();start()}text(`${i+1}차 약속`,34,true);if(scenarioFor(meeting?.scenario))text(`상황: ${scenarioFor(meeting?.scenario)!.title}`,26);text(`함께 만날 곳: ${meeting?.meeting||'아직 작성하지 않았어요'}`,28,true);if(meeting?.address)text(`자세한 위치: ${meeting.address}`);if(meeting?.meetingPoint){text(`선택한 주소: ${meeting.meetingPoint.label}`);text(`좌표: ${meeting.meetingPoint.lat.toFixed(6)}, ${meeting.meetingPoint.lon.toFixed(6)}`,23)}y+=12;for(const m of p.members){const action=[m.action,m.secondAction,m.thirdAction][i];text(`${m.name}${m.id===p.leaderId?' (대표)':''} · 출발: ${(m.origins?.[i]??m.place)||'미설정'}: ${action?.trim()||'아직 작성하지 않았어요'}`)}y+=16
 if(meeting?.meetingPoint){
  try{const map=await promiseMapImage(meeting.meetingPoint);if(y+540>h-110){finish();start();text(`${i+1}차 약속 · 만날 곳 지도`,30,true);y+=10}ctx.drawImage(map,margin,y,w-margin*2,480);y+=490;text('© OpenStreetMap contributors · 북쪽이 위 · 저장한 만남 위치',21);text('https://www.openstreetmap.org/copyright',20)}
  catch{text('지도 이미지를 불러오지 못했어요. 인터넷 연결 후 PDF를 다시 저장해 주세요. 위의 주소와 좌표는 그대로 저장돼요.',24)}
 }else text('지도 위치가 지정되지 않았어요. 약속에서 지도를 선택하면 PDF에도 표시돼요.',24)
 y+=30
 }
 finish();pdf.setProperties({title:`${group.name} · 1~3차 약속`,author:'KOKODE'});pdf.save(`KOKODE_${group.name.replace(/[\\/:*?"<>|]/g,'_')}_약속.pdf`)
}
