import {db} from './database.mjs'
function fail(status,message){throw Object.assign(Error(message),{status})}
export async function searchPlaces(input,{fetcher=fetch,now=Date.now()}={}){
 const query=typeof input==='string'?input.trim().replace(/\s+/g,' '):''
 if(query.length<2||query.length>120)fail(400,'주소나 장소 이름을 2~120자로 입력해 주세요.')
 const cached=await db.prepare('SELECT result FROM place_search_cache WHERE query=? AND expires>?').get(query,now)
 if(cached)return JSON.parse(cached.result)
 const gate=await db.prepare("INSERT INTO service_limits(name,next_at) VALUES('places',?) ON CONFLICT(name) DO UPDATE SET next_at=excluded.next_at WHERE service_limits.next_at<=?").run(now+1100,now)
 if(!gate.rowsAffected)fail(429,'검색 요청이 많아요. 잠시 후 다시 검색해 주세요.')
 const url=new URL('https://nominatim.openstreetmap.org/search');url.search=new URLSearchParams({q:query,format:'jsonv2',limit:'5','accept-language':'ko',addressdetails:'1'}).toString()
 let response;try{response=await fetcher(url,{headers:{'User-Agent':'KOKODE/1.0 (+https://disasterplanning.vercel.app)'},signal:AbortSignal.timeout(12000)})}catch{fail(503,'장소 검색에 연결하지 못했어요. 잠시 후 다시 시도해 주세요.')}
 if(!response.ok)fail(503,'장소 검색 서비스가 응답하지 않아요. 잠시 후 다시 검색해 주세요.')
 let rows;try{rows=await response.json()}catch{fail(503,'장소 검색 결과를 읽지 못했어요.')}
 if(!Array.isArray(rows))fail(503,'장소 검색 결과를 읽지 못했어요.')
 const result=rows.flatMap(p=>{const lat=Number(p.lat),lon=Number(p.lon);if(!Number.isFinite(lat)||!Number.isFinite(lon)||Math.abs(lat)>85.05112878||Math.abs(lon)>180||typeof p.display_name!=='string')return [];return [{lat,lon,name:String(p.name||p.display_name.split(',')[0]).slice(0,60),label:p.display_name.slice(0,300)}]}).slice(0,5)
 await db.prepare('DELETE FROM place_search_cache WHERE expires<?').run(now)
 await db.prepare('INSERT INTO place_search_cache(query,result,expires) VALUES(?,?,?) ON CONFLICT(query) DO UPDATE SET result=excluded.result,expires=excluded.expires').run(query,JSON.stringify(result),now+(result.length?86400000:600000))
 return result
}

export async function reversePlace(latitude,longitude,{fetcher=fetch,now=Date.now()}={}){
 const lat=Number(latitude),lon=Number(longitude)
 if(latitude===null||longitude===null||latitude===''||longitude===''||!Number.isFinite(lat)||!Number.isFinite(lon)||Math.abs(lat)>85.05112878||Math.abs(lon)>180)fail(400,'선택한 지도 위치를 확인해 주세요.')
 const key=`reverse:${lat.toFixed(6)},${lon.toFixed(6)}`
 const cached=await db.prepare('SELECT result FROM place_search_cache WHERE query=? AND expires>?').get(key,now)
 if(cached)return JSON.parse(cached.result)
 const gate=await db.prepare("INSERT INTO service_limits(name,next_at) VALUES('places',?) ON CONFLICT(name) DO UPDATE SET next_at=excluded.next_at WHERE service_limits.next_at<=?").run(now+1100,now)
 if(!gate.rowsAffected)fail(429,'주소 요청이 많아요. 잠시 후 다시 선택해 주세요.')
 const url=new URL('https://nominatim.openstreetmap.org/reverse');url.search=new URLSearchParams({lat:String(lat),lon:String(lon),format:'jsonv2','accept-language':'ko',zoom:'18'}).toString()
 let response,body
 try{response=await fetcher(url,{headers:{'User-Agent':'KOKODE/1.0 (+https://disasterplanning.vercel.app)'},signal:AbortSignal.timeout(12000)});if(!response.ok)throw Error();body=await response.json()}catch{fail(503,'주소를 불러오지 못했어요. 잠시 후 다시 선택해 주세요.')}
 if(typeof body.display_name!=='string'||!body.display_name.trim())fail(404,'이 위치의 주소를 찾지 못했어요. 가까운 장소를 선택하거나 주소를 직접 입력해 주세요.')
 // Keep the exact selected coordinate; reverse geocoding may return a nearby building.
 const result={lat,lon,label:body.display_name.slice(0,300),name:String(body.name||body.display_name.split(',')[0]).slice(0,60)}
 await db.prepare('INSERT INTO place_search_cache(query,result,expires) VALUES(?,?,?) ON CONFLICT(query) DO UPDATE SET result=excluded.result,expires=excluded.expires').run(key,JSON.stringify(result),now+86400000)
 return result
}
