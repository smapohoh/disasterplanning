import {useEffect,useRef,useState,type ReactNode} from 'react'
import {MapPin,Plus,Minus,Search,RotateCcw} from 'lucide-react'
import {Button} from '@/components/ui/button'
import {supabase} from './auth'
import {mapCoordinate,validMeetingPoint,worldPoint,type MeetingPoint} from './meeting-location'
type Place=MeetingPoint&{name:string}
const defaultCenter={lat:37.5665,lon:126.978}
const tiles=import.meta.env.VITE_MAP_TILE_URL||'https://tile.openstreetmap.org/{z}/{x}/{y}.png'
export function MeetingMap({query,searchInput,point,readOnly=false,onSelect,searchRequest=0}:{query:string;searchInput?:ReactNode;searchRequest?:number;point?:MeetingPoint;readOnly?:boolean;onSelect:(point:MeetingPoint,name:string)=>void}){
 const [center,setCenter]=useState(point||defaultCenter),[zoom,setZoom]=useState(point?16:13),[size,setSize]=useState({width:360,height:280}),[results,setResults]=useState<Place[]>([]),[busy,setBusy]=useState(false),[error,setError]=useState(''),[tileError,setTileError]=useState(false),[reload,setReload]=useState(0)
 const map=useRef<HTMLDivElement>(null),search=useRef<AbortController|null>(null),request=useRef(0),drag=useRef<{id:number;x:number;y:number;center:{x:number;y:number};moved:boolean}|null>(null)
 useEffect(()=>{if(validMeetingPoint(point)){setCenter(point);setZoom(16)}},[point?.lat,point?.lon])
 useEffect(()=>{const el=map.current;if(!el)return;const observer=new ResizeObserver(()=>setSize({width:el.clientWidth,height:el.clientHeight}));observer.observe(el);return()=>observer.disconnect()},[])
 useEffect(()=>{request.current++;search.current?.abort();setResults([]);setBusy(false);setError('')},[query])
 useEffect(()=>()=>{request.current++;search.current?.abort()},[])
 const [pin,setPin]=useState<{lat:number;lon:number}|null>(null),[addressBusy,setAddressBusy]=useState(false),[addressError,setAddressError]=useState('')
 const pinRequest=useRef(0)
 useEffect(()=>{const id=++pinRequest.current;if(!pin){setAddressBusy(false);return}const controller=new AbortController();setAddressBusy(true);setAddressError('');const timer=setTimeout(async()=>{
 try{const token=(await supabase?.auth.getSession())?.data.session?.access_token;const response=await fetch('/api/places/reverse?'+new URLSearchParams({lat:String(pin.lat),lon:String(pin.lon)}),{headers:token?{Authorization:'Bearer '+token}:{},signal:controller.signal});const body=await response.json();if(!response.ok)throw Error(body.error||'주소를 불러오지 못했어요.');if(!validMeetingPoint(body.place))throw Error('주소를 확인하지 못했어요.');if(id===pinRequest.current)onSelect({...pin,label:body.place.label},body.place.name||body.place.label.slice(0,60))}
 catch(e){if(id===pinRequest.current&&(e as Error).name!=='AbortError')setAddressError(e instanceof Error?e.message:'주소를 불러오지 못했어요.')}
 finally{if(id===pinRequest.current)setAddressBusy(false)}
 },1200);return()=>{clearTimeout(timer);controller.abort();pinRequest.current++}
 },[pin])
 useEffect(()=>{if(pin&&(!point||point.lat!==pin.lat||point.lon!==pin.lon))setPin(null)},[point?.lat,point?.lon])
 function choose(p:Place){setPin(null);setAddressBusy(false);setAddressError('');setResults([]);setError('');setCenter(p);setZoom(16);onSelect({lat:p.lat,lon:p.lon,label:p.label},p.name)}
 async function find(){
  if(readOnly||busy)return
  const q=query.trim();if(q.length<2){setError('주소나 장소 이름을 두 글자 이상 입력해 주세요.');return}
  if(!navigator.onLine){setError('오프라인이에요. 인터넷 연결 후 장소를 검색해 주세요.');return}
  const id=++request.current;search.current?.abort();search.current=new AbortController();setBusy(true);setError('');setResults([])
  try{const token=(await supabase?.auth.getSession())?.data.session?.access_token;const response=await fetch('/api/places?q='+encodeURIComponent(q),{headers:token?{Authorization:'Bearer '+token}:{},signal:search.current.signal});const body=await response.json();if(!response.ok)throw Error(body.error||'장소를 찾지 못했어요.');if(id!==request.current)return;const places:Place[]=(body.places||[]).filter(validMeetingPoint);setResults(places);if(!places.length){setError('검색 결과가 없어요. 지역명이나 도로명 주소를 함께 입력해 주세요.');return}setCenter(places[0]);setZoom(16);setTileError(false);if(places.length===1)choose(places[0])}
  catch(e){if(id===request.current&&(e as Error).name!=='AbortError')setError(e instanceof Error?e.message:'장소를 검색하지 못했어요.')}
  finally{if(id===request.current)setBusy(false)}
 }
 useEffect(()=>{if(searchRequest>0)void find()},[searchRequest])
 const c=worldPoint(center.lat,center.lon,zoom),marker=point?worldPoint(point.lat,point.lon,zoom):null,n=2**zoom
 const images=[]
 for(let x=Math.floor((c.x-size.width/2)/256);x<=Math.floor((c.x+size.width/2)/256);x++)for(let y=Math.floor((c.y-size.height/2)/256);y<=Math.floor((c.y+size.height/2)/256);y++){if(y<0||y>=n)continue;const tx=((x%n)+n)%n;images.push(<img key={`${zoom}-${x}-${y}-${reload}`} alt="" draggable={false} src={tiles.replace('{z}',String(zoom)).replace('{x}',String(tx)).replace('{y}',String(y))} width={256} height={256} style={{left:x*256-c.x+size.width/2,top:y*256-c.y+size.height/2}} onError={()=>setTileError(true)}/>)}
 function pick(x:number,y:number){if(readOnly||tileError)return;const p=mapCoordinate(c.x+x-size.width/2,c.y+y-size.height/2,zoom);setAddressError('');setAddressBusy(true);setPin(p);onSelect({...p,label:'지도에서 직접 선택한 위치'},'지도에서 선택한 만남 장소')}
 return <div className="meeting-map-block">
  {(searchInput||!readOnly)&&<div className="meeting-search-row">{searchInput}{!readOnly&&<Button type="button" variant="secondary" disabled={busy} aria-busy={busy} onClick={find}><Search/>{busy?'검색 중…':'검색'}</Button>}</div>}
  {!readOnly&&<><p className="muted meeting-map-help">장소 이름·주소를 입력하고 검색해 주세요. 검색어와 핀으로 선택한 좌표는 OpenStreetMap 장소 검색 서비스에 전송돼요.</p></>}
  {error&&<p className="error" role="alert">{error}</p>}
  {results.length>1&&<div className="meeting-search-results"><p role="status">검색 결과 {results.length}개 · 만날 장소를 선택해 주세요.</p>{results.map((p,i)=><Button type="button" variant="outline" key={`${p.lat}-${p.lon}-${i}`} onClick={()=>choose(p)}><MapPin/><span><strong>{p.name}</strong><small>{p.label}</small></span></Button>)}</div>}
  {point&&<div className="meeting-selected" role="status"><MapPin size={18}/><div><strong className="meeting-selected-label">선택한 주소</strong><span>{addressBusy?'주소를 찾는 중…':point.label}</span>{addressError&&<p className="error">{addressError}</p>}<small>위도 {point.lat.toFixed(5)} · 경도 {point.lon.toFixed(5)}</small></div></div>}
  <div ref={map} className={`meeting-map ${readOnly?'is-readonly':''}`} role="group" aria-label="만남 장소 지도" aria-describedby="meeting-map-instructions" tabIndex={0}
   onPointerDown={e=>{if(e.button!==0)return;e.currentTarget.setPointerCapture(e.pointerId);drag.current={id:e.pointerId,x:e.clientX,y:e.clientY,center:c,moved:false}}}
   onPointerMove={e=>{const d=drag.current;if(!d||d.id!==e.pointerId)return;const dx=e.clientX-d.x,dy=e.clientY-d.y;if(Math.hypot(dx,dy)>6)d.moved=true;if(d.moved)setCenter(mapCoordinate(d.center.x-dx,d.center.y-dy,zoom))}}
   onPointerUp={e=>{const d=drag.current;if(!d||d.id!==e.pointerId)return;drag.current=null;e.currentTarget.releasePointerCapture(e.pointerId);if(!d.moved){const rect=e.currentTarget.getBoundingClientRect();pick(e.clientX-rect.left,e.clientY-rect.top)}}}
   onPointerCancel={()=>{drag.current=null}}
   onKeyDown={e=>{const directions:Record<string,number[]>={ArrowLeft:[-64,0],ArrowRight:[64,0],ArrowUp:[0,-64],ArrowDown:[0,64]};if(directions[e.key]){e.preventDefault();const [dx,dy]=directions[e.key];setCenter(mapCoordinate(c.x+dx,c.y+dy,zoom))}if(e.key==='Enter'&&!readOnly){e.preventDefault();pick(size.width/2,size.height/2)}}}>
   <div className="meeting-map-tiles" aria-hidden="true">{images}</div>
   {marker&&<span className="meeting-map-pin" style={{left:marker.x-c.x+size.width/2,top:marker.y-c.y+size.height/2}} aria-label="선택한 만남 위치"><MapPin size={34}/></span>}
   <span className="meeting-map-center" aria-hidden="true">+</span>
   <div className="meeting-map-controls" onPointerDown={e=>e.stopPropagation()} onKeyDown={e=>e.stopPropagation()}><Button type="button" variant="outline" size="icon" aria-label="만남 지도 확대" disabled={zoom>=18} onClick={()=>setZoom(z=>Math.min(18,z+1))}><Plus/></Button><Button type="button" variant="outline" size="icon" aria-label="만남 지도 축소" disabled={zoom<=3} onClick={()=>setZoom(z=>Math.max(3,z-1))}><Minus/></Button>{!readOnly&&<Button type="button" variant="outline" size="icon" aria-label="지도 중심을 만남 장소로 선택" onClick={()=>pick(size.width/2,size.height/2)} disabled={tileError}><MapPin/></Button>}</div>
   <a className="meeting-map-credit" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer" onPointerDown={e=>e.stopPropagation()}>© OpenStreetMap contributors</a>
  </div>
  {tileError&&<div className="meeting-map-failure" role="status"><span>지도 이미지를 불러오지 못했어요. 주소는 직접 입력할 수 있어요.</span><Button type="button" variant="ghost" onClick={()=>{setTileError(false);setReload(n=>n+1)}}><RotateCcw/>다시 불러오기</Button></div>}
  <p id="meeting-map-instructions" className="muted meeting-map-help">{readOnly?(point?'대표가 지정한 만남 위치예요.':'아직 저장된 지도 위치가 없어요. 대표가 위치를 지정하면 표시됩니다.'):point?'지도를 누르면 만남 위치를 바꿀 수 있어요. 드래그로 이동하고 +/−로 확대·축소해요.':'아직 만남 위치를 지정하지 않았어요. 검색 결과를 선택하거나, 지도를 이동한 뒤 만날 위치를 눌러 주세요.'} {!readOnly&&'키보드 방향키로 이동하고 Enter로 중심 위치를 선택할 수도 있어요.'}</p>
 </div>
}
