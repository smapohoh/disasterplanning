export type MeetingPoint={lat:number;lon:number;label:string}
export function validMeetingPoint(point:unknown):point is MeetingPoint{
 const p=point as MeetingPoint|undefined
 return !!p&&Number.isFinite(p.lat)&&Number.isFinite(p.lon)&&Math.abs(p.lat)<=85.05112878&&Math.abs(p.lon)<=180&&typeof p.label==='string'&&p.label.length<=300
}
export function worldPoint(lat:number,lon:number,zoom:number){const n=256*2**zoom,r=Math.max(-85.05112878,Math.min(85.05112878,lat))*Math.PI/180;return {x:(lon+180)/360*n,y:(1-Math.log(Math.tan(r)+1/Math.cos(r))/Math.PI)/2*n}}
export function mapCoordinate(x:number,y:number,zoom:number){const n=256*2**zoom;return {lat:Math.atan(Math.sinh(Math.PI*(1-2*Math.max(0,Math.min(n,y))/n)))*180/Math.PI,lon:((x/n*360)%360+360)%360-180}}
