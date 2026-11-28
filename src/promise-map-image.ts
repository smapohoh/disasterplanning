import {validMeetingPoint,worldPoint,type MeetingPoint} from './meeting-location'
// Fetch only the small visible area needed for the requested PDF, never a tile pack.
export async function promiseMapImage(point:MeetingPoint):Promise<HTMLCanvasElement>{
 if(!validMeetingPoint(point))throw Error('지도 위치를 확인해 주세요.')
 const canvas=document.createElement('canvas');canvas.width=1080;canvas.height=480
 const ctx=canvas.getContext('2d')!;ctx.scale(2,2)
 const width=540,height=240,zoom=16,c=worldPoint(point.lat,point.lon,zoom),n=2**zoom
 const template=import.meta.env.VITE_MAP_TILE_URL||'https://tile.openstreetmap.org/{z}/{x}/{y}.png'
 const jobs:Promise<void>[]=[]
 for(let x=Math.floor((c.x-width/2)/256);x<=Math.floor((c.x+width/2)/256);x++)for(let y=Math.floor((c.y-height/2)/256);y<=Math.floor((c.y+height/2)/256);y++){
  if(y<0||y>=n)continue
  const tx=((x%n)+n)%n,url=template.replace('{z}',String(zoom)).replace('{x}',String(tx)).replace('{y}',String(y))
  jobs.push(new Promise<void>((resolve,reject)=>{const img=new Image();img.crossOrigin='anonymous';const timer=setTimeout(()=>{img.onload=null;img.onerror=null;reject(Error('지도 연결 시간 초과'))},10000);img.onload=()=>{clearTimeout(timer);ctx.drawImage(img,x*256-c.x+width/2,y*256-c.y+height/2,256,256);resolve()};img.onerror=()=>{clearTimeout(timer);reject(Error('지도 이미지를 불러오지 못했어요.'))};img.src=url}))
 }
 await Promise.all(jobs)
 ctx.beginPath();ctx.moveTo(width/2,height/2);ctx.lineTo(width/2-9,height/2-16);ctx.lineTo(width/2+9,height/2-16);ctx.closePath();ctx.fillStyle='#2563eb';ctx.fill();ctx.beginPath();ctx.arc(width/2,height/2-21,12,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.arc(width/2,height/2-21,4,0,Math.PI*2);ctx.fillStyle='#fff';ctx.fill()
 // Verify exportability before returning, so CORS errors become a clear text fallback.
 canvas.toDataURL('image/jpeg');return canvas
}
