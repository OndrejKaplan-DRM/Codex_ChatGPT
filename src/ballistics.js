// Planar, two-body universal anomaly solution. Inputs and outputs are SI.
// No time stepping is used to classify a trajectory or to locate impact.
export const BENNU = { id:'bennu',name:'Bennu', radius:242.22, mu:4.8904, rotation:4.296061*3600 }
const PI=Math.PI, TAU=2*PI
const clip=x=>Math.min(1,Math.max(-1,x))
export function solveJump({body=BENNU,speed=.15,angle=30,sign=1,height=2,spin=true}={}){
  const {radius:R,mu,rotation}=body
  if(![R,mu,rotation,speed,angle,height].every(Number.isFinite)||R<=0||mu<=0||rotation===0||speed<0||height<0||angle<0||angle>90||![1,-1].includes(sign))throw new RangeError('Neplatné podmínky odrazu')
  const omega=spin?TAU/Math.abs(rotation):0
  const r0=R+height, v0=Math.sqrt(mu/r0), scale=r0/v0
  const a=angle*PI/180, surface=omega*r0
  const vr=speed*Math.sin(a)/v0, vt=(surface+sign*speed*Math.cos(a))/v0
  const v=Math.hypot(vr,vt)*v0
  const alpha=2-vr**2-vt**2
  const e=Math.sqrt(Math.max(0,1-alpha*vt**2))
  const peri=r0*vt**2/(1+e)
  const escape=v0*Math.SQRT2
  const threshold=Math.sqrt(Math.max(0,escape**2-(surface*Math.sin(a))**2))-sign*surface*Math.cos(a)
  const outcome=alpha<=1e-12?'escape':peri<R-R*1e-10?'impact':'orbit'
  const period=alpha>0 ? TAU*scale/alpha**1.5 : Infinity
  function evaluate(x){
    const u=Math.sqrt(Math.abs(alpha))*x
    const C=u<.001?x*x*(.5-alpha*x*x/24+u**4/720):2*(alpha>0?Math.sin(u/2):Math.sinh(u/2))**2/Math.abs(alpha)
    const S=u<.001?x**3*(1/6-alpha*x*x/120+u**4/5040):(x-(alpha>0?Math.sin(u):Math.sinh(u))/Math.sqrt(Math.abs(alpha)))/alpha
    const t=x+vr*C+(1-alpha)*S, g=x+vr*C-alpha*S
    const X=r0*(1-C+vr*g),Y=r0*vt*g
    const r=Math.hypot(X,Y)
    return {t:t*scale,x:X,y:Y,r,speed:v0*Math.sqrt(Math.max(0,2*r0/r-alpha))}
  }
  let end=Infinity
  if(outcome==='orbit')end=TAU/Math.sqrt(alpha)
  if(outcome==='impact'){
    const E0=Math.atan2(vr*Math.sqrt(alpha),1-alpha)
    const E1=TAU-Math.acos(clip((1-alpha*R/r0)/e))
    end=(E1-E0)/Math.sqrt(alpha)
    if(height===0 && vr===0 && vt**2<1)end=0
  }
  const finish=Number.isFinite(end)?evaluate(end):null
  const landing=outcome==='impact'?Math.atan2(finish.y,finish.x)-omega*finish.t:null
  const longitude=landing===null?null:Math.atan2(Math.sin(landing),Math.cos(landing))
  // For a very long ellipse show the outbound part only. Avoid pretending
  // a bound flight is an escape just because it has left the viewport.
  const cropped=outcome==='escape'||finish?.t>scale*160
  if(cropped){
    let lo=0, hi=1
    while(evaluate(hi).r<8*r0)hi*=1.3
    for(let i=0;i<42;i++){
      const m=(lo+hi)/2
      if(evaluate(m).r>8*r0)hi=m
      else lo=m
    }
    end=hi
  }
  const duration=evaluate(end).t
  function at(time,relative=false){
    const t=Math.max(0,Math.min(time,duration))
    let lo=0,hi=end
    if(t===0)hi=0
    else if(t===duration)lo=hi
    else for(let j=0;j<36;j++){
      const mid=(lo+hi)/2
      if(evaluate(mid).t<t)lo=mid
      else hi=mid
    }
    const p=evaluate((lo+hi)/2)
    if(relative){
      const theta=-omega*p.t
      const x=p.x*Math.cos(theta)-p.y*Math.sin(theta)
      p.y=p.x*Math.sin(theta)+p.y*Math.cos(theta)
      p.x=x
    }
    return p
  }
  return {outcome,R,r0,surface,v,omega,escape,circular:v0,threshold,period,peri,longitude,
    apo:alpha>0?r0*(1+e)/alpha:Infinity,energy:-alpha*v0**2/2,
    finish,duration,cropped,at}
}
