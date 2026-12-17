#version 300 es
precision highp float;
uniform sampler2D traceTable;
uniform sampler2D noiseMap;
uniform sampler2D sky;
uniform vec2 lens;
uniform float focus;
uniform vec3 angles;
uniform vec4 observer; // radius, energy parameter, inward velocity, radius of shadow
uniform float phase;
uniform float disk;
out vec4 color;

const float PI = 3.14159265359;
const float TAU = 6.28318530718;
const float INV_TAU = 1./TAU;

// WebGL2 guarantees nearest filtering of R32F. Interpolate explicitly to
// avoid depending on optional float-linear support.
float ray(float x, float phi) {
  vec2 texSize=vec2(textureSize(traceTable,0));
  vec2 uv=vec2(clamp(x*texSize.x-.5,0.,texSize.x-1.0001),phi<0.?0.:1.+(texSize.y-2.)*(phi/(4.*PI)));
  ivec2 at=ivec2(uv);
  vec2 f=fract(uv);
  return mix(
    mix(texelFetch(traceTable,at,0).r,texelFetch(traceTable,at+ivec2(1,0),0).r,f.x),
    mix(texelFetch(traceTable,at+ivec2(0,1),0).r,texelFetch(traceTable,at+ivec2(1,1),0).r,f.x),f.y
  );
}

vec3 background(vec3 dir,float shift){
  vec2 uv=vec2(atan(dir.z,dir.x)*INV_TAU+.5,asin(clamp(dir.y,-1.,1.))/PI+.5);
  vec3 c=textureLod(sky,uv,0.).rgb;
  float g=clamp(shift,.22,2.);
  return c*c*pow(g,1.3)*vec3(1.,.84+.16*g,.6+.4*g);
}

vec3 emission(float u, float az, float kT, float angularMomentum) {
  float r=1./u;
  float band=smoothstep(3.,3.23,r)*(1.-smoothstep(6.7,10.,r));
  float omega=sqrt(.5*u*u*u);
  // Frequency measured at camera / frequency in the orbiting gas.
  float g=sqrt(1.-1.5*u)/max(.001,kT+omega*angularMomentum);
  float shear=log(r);
  float a=az*INV_TAU+phase*omega;
  // Large coherent filaments survive a grazing view of the disk. Integer
  // angular frequencies make the turbulent field periodic at atan's seam.
  float arm=textureLod(noiseMap,vec2(a+shear*.54,shear*.22),.7).r;
  float v=shear+.024*arm;
  float x=textureLod(noiseMap,vec2(a+v*.10,v*1.1),1.25).r;
  float y=textureLod(noiseMap,vec2(a*3.-v*2.7+.05*x,v*6.+.009*x),1.).r;
  float z=textureLod(noiseMap,vec2(a+v*.4,v*.77),.6).r;
  float banding=.5+.5*cos(shear*99.+7.*arm+sin(28.*shear));
  float grain=pow(.3*arm+.3*x+.12*y+.18*z+.10*banding,3.);
  float strength=.16+grain*7.;
  float heat=pow(3.1*u,1.45);
  float temp=clamp(heat*g*(.8+.42*strength),0.,1.42);
  vec3 base=mix(vec3(.82,.075,.009),vec3(1.0,.38,.089),smoothstep(.07,.55,temp));
  base=mix(base,vec3(1.,.82,.57),smoothstep(.66,1.44,temp));
  return base*strength*band*pow(heat,2.1)*pow(min(g,2.),2.3)*2.6;
}

void main(){
  // Stereographic field of view accommodates even an observer inside Rs.
  vec2 p=(gl_FragCoord.xy-lens)/focus;
  vec3 d=vec3(2.*p,1.-dot(p,p))/(1.+dot(p,p));
  float pitch=angles.y,yaw=angles.x,t=angles.z;
  d.yz=mat2(cos(pitch),-sin(pitch),sin(pitch),cos(pitch))*d.yz;
  d.xz=mat2(cos(yaw),-sin(yaw),sin(yaw),cos(yaw))*d.xz;
  float theta=acos(clamp(d.z,-1.,1.));
  float alpha=observer.w;
  float delta=theta-alpha;
  float index=.5+.5*sign(delta)*sqrt(abs(delta)/(delta>0.?PI-alpha:alpha));
  vec2 transverse=d.xy/max(.000001,length(d.xy));
  vec3 radial=vec3(cos(t),sin(t),0.);
  vec3 tangent=vec3(-sin(t)*transverse.y,cos(t)*transverse.y,transverse.x);
  float kT=observer.y-observer.z*d.z;
  float Lz=-observer.x*d.x*cos(t);
  vec3 c=vec3(.00028,.00035,.00068);
  float end=ray(index,-1.);
  if(delta>0. && end>0. && kT>0.){
    vec3 dir=radial*cos(end)+tangent*sin(end);
    c+=background(dir,1./kT);
  }
  if(disk>.01 && kT>0.){
    // A circular null orbit is at 1.5 Rs. No gas is rendered inside the
    // innermost stable circular orbit at 3 Rs. Trace up to four crossings.
    float p0=atan(radial.y,-tangent.y);
    for(int i=0;i<4;i++){
      float phi=p0+float(i)*PI;
      float u=ray(index,phi);
      if(u>.1 && u<1./3.){
        vec3 s=radial*cos(phi)+tangent*sin(phi);
        c+=disk*emission(u,atan(s.z,s.x),kT,Lz);
      }
    }
    // A display halo for unresolved high-order images.
    float line=exp(-abs(delta)/max(.0003,1.6/focus));
    c+=disk*vec3(1.,.46,.11)*(.83*line+.04*exp(-abs(delta)/.015));
  }
  vec3 mapped=1.-exp(-c);
  color=vec4(pow(mapped,vec3(.46)),1.);
}
