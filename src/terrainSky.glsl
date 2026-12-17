uniform vec3 sun, zenith, horizon, glow, sunCol, moonDir, secondDir;
uniform float sunRad, moonRad, secondRad, day, sunset, atmosphere, mars, venus, glare;
uniform sampler2D moonMap, grain;
varying vec3 ray;
float disc(float d, float r) {
  float s=max(0.000002,fwidth(d)*.48);
  return smoothstep(-s,s,r-d)*min(1.0,r/s);
}
vec3 satellite(vec3 col, vec3 eye, vec3 pos, float r, bool useMap) {
  if (r <= 0.) return col;
  float d=distance(eye,pos);
  if(d>r+.025) return col;
  vec3 norm=normalize((eye-pos)/r - pos * sqrt(max(.0,1.-d*d/(r*r))));
  vec3 west=normalize(cross(vec3(.0,1.,.0),pos));
  vec3 north=cross(pos,west);
  vec2 uv=vec2(atan(dot(norm,west),-dot(norm,pos))*.159155+.5,asin(clamp(dot(norm,north),-1.,1.))*.31831+.5);
  vec3 albedo=useMap ? texture2D(moonMap,uv).rgb : vec3(.73,.65,.56);
  vec3 lit=albedo*(.11+1.85*pow(max(dot(norm,sun),.0),.55));
  return mix(col,lit+col*atmosphere*.78*day,disc(d,r));
}
void main() {
  vec3 e=normalize(ray);
  float h=max(.0,e.y);
  float d=distance(e,sun);
  vec3 col=mix(horizon,zenith,1.-exp(-h*(2.45+sunset*3.1)));
  float warmth=exp(-d*d*1.6)*sunset;
  if(atmosphere>.5 && venus<.5 && mars<.5){
    vec2 p=e.xz/(h+.025)*.084 + vec2(.37,.2);
    float n=texture2D(grain,p*vec2(.55,1.1)).r+.27*texture2D(grain,p*3.2).r;
    float clouds=smoothstep(.71,.99,n)*smoothstep(.0,.13,h);
    vec3 shade=mix(vec3(.28,.29,.4),vec3(.99,.88,.79),day);
    col=mix(col,shade*mix(.14,1.,day)+vec3(.4,.1,.0)*warmth,clouds*.65);
    col+=vec3(.55,.21,.03)*warmth;
  }
  if(mars>.5) {
    col=mix(col,glow,sunset*exp(-d*d*4.5));
    col+=vec3(.13,.21,.25)*exp(-d*d*52.)*sunset;
  }
  col=satellite(col,e,moonDir,moonRad,mars<.5);
  col=satellite(col,e,secondDir,secondRad,false);
  float g=exp(-d*7.)*.16+exp(-d*36.)*.22+.15*exp(-d*140.);
  col+=sunCol*g*glare*(.22+.78*atmosphere);
  if(venus<.5)col=mix(col,sunCol*1.27,disc(d,sunRad));
  float noise=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  gl_FragColor=vec4(col+(noise-.5)*.006,1.);
}
