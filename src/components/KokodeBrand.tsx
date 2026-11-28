export function KokodeSymbol({className=''}:{className?:string}){
 return <img className={`kokode-symbol ${className}`} src="/brand/kokode.png" width={56} height={56} alt="KOKODE 심볼"/>
}
export function KokodeAuthHeading({description}:{description:string}){
 return <header className="kokode-auth-heading"><KokodeSymbol/><h1>KOKODE</h1><p className="muted">{description}</p></header>
}
