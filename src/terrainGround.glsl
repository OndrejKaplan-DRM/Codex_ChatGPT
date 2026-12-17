uniform sampler2D grain, shade;
uniform vec3 sun, horizon, ground, tint, fill;
uniform float power, day, atmosphere, mars, venus, wet, alpine, dunes, time;
uniform int kind;
varying vec3 world, norm;
varying vec4 lightSpace;
float shadow(vec3 normal) {
  vec3 p=.5*lightSpace.xyz+.5;
  float edge=max(abs(p.x-.5),abs(p.y-.5));
  if(edge>=.5||p.z<0.||p.z>1.)return 1.;
  float bias=.000045+.00023*(1.-max(0.,dot(normal,sun)));
  float sum=.0;
  for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){
    sum+=step(p.z-bias,texture2D(shade,p.xy+vec2(float(x),float(y))/1024.).r);
  }
  return mix(sum/9.,1.,smoothstep(.4,.5,edge));
}
void main() {
  vec3 eye=world-cameraPosition;
  float d=length(eye);
  eye/=d;
  vec3 n=normalize(norm);
  vec2 q=world.xz+world.y*vec2(.28,.45);
  vec4 a=texture2D(grain,q*.037);
  vec4 b=texture2D(grain,q*.226);
  vec4 c=texture2D(grain,q*.91);
  vec2 slope=(a.gb-.5)*.21+(b.gb-.5)*.37+(c.gb-.5)*.52;
  float m=(a.r-.5)*.7+(b.r-.5)*.46+(c.r-.5)*.37+(c.a-.5)*.29;
  float visibility=shadow(n);
  vec3 base=ground;
  float waterShine=.0;
  vec3 lights=vec3(.0);
  if(kind==0){
    float rock=smoothstep(.15,.55,1.-n.y+.32*m);
    if(wet>.5){
      base=mix(vec3(.78,.68,.48),vec3(.36,.43,.16),smoothstep(.15,2.,world.y+m*1.2));
      base=mix(base,vec3(.37,.36,.33),rock);
      base=mix(base,vec3(.96,.97,1.),alpine*smoothstep(165.,245.,world.y+m*68.)*(1.-rock));
    }
    if(mars>.5||venus>.5){
      float bands=sin(world.y*.92+a.r)*.06+.055*sin(world.y*.23);
      base+=bands*smoothstep(2.,11.,world.y);
    }
    n=normalize(n+vec3(slope.x,.0,slope.y)*(.95-dunes*.63));
    base*=1.+m*.89;
  } else if(kind==1){
    vec2 uv=q*.061;
    vec2 waves=(texture2D(grain,uv*.17+time*.003).gb+texture2D(grain,uv*.49-time*.006).gb-1.);
    waves+=.29*vec2(sin(world.x*.95+time+sin(world.z)),sin(world.z*3.1+time+sin(world.x)));
    n=normalize(vec3(waves.x*.21,1.,waves.y*.21));
    float rim=pow(1.-clamp(-dot(eye,n),0.,1.),4.);
    base=mix(vec3(.056,.37,.38),horizon,rim*.92);
    waterShine=pow(max(0.,dot(reflect(eye,n),sun)),230.)*(.46+.54*visibility)*power;
  } else if(kind==2){
    n=normalize(n+vec3(slope.x,.0,slope.y)*.55);
    base=(wet>.5?vec3(.37,.35,.34):ground)*(.68+m*.5);
  } else if(kind==3)base=vec3(.25,.17,.1);
  else if(kind==4||kind==5){
    n=vec3(0.,1.,0.);
    base=(kind==4?vec3(.095,.23,.12):vec3(.34,.44,.1))*(.94+m*.56);
  }else if(kind==6){
    vec2 w=vec2(world.x+world.z,world.y)*vec2(.36,.29);
    base=vec3(.32,.43,.46);
    float win=step(.24,fract(w.y))*step(.15,fract(w.x))*(1.-abs(n.y));
    base*=1.-.26*win;
    lights=win*step(.61,texture2D(grain,floor(w)*.039).r)*vec3(1.,.68,.23)*(1.-day);
  }
  vec3 shadeCol=fill*(.65+.35*max(.0,n.y));
  float direct=max(.0,dot(n,sun))*mix(.1,1.,visibility);
  vec3 col=base*(shadeCol+tint*power*direct)+lights;
  if(kind==1)col+=waterShine*tint*1.6+base*.32*day;
  float haze=(1.-exp(-d*.0017))*atmosphere;
  vec3 mist=horizon+pow(max(dot(eye,sun),.0),6.)*tint*power*.28;
  col=mix(col,mist,haze*.94);
  if(atmosphere<.5)col*=1.-.14*smoothstep(70.,1650.,d);
  gl_FragColor=vec4(col,1.);
}
