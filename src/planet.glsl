#version 300 es
precision highp float;
uniform vec2 size;
uniform float radius;
uniform float roll;
uniform float incline;
uniform float rotation;
uniform float polar;
uniform int body;
uniform sampler2D surface;
uniform sampler2D rings;
uniform sampler2D clouds;
uniform sampler2D night;
out vec4 color;

const float PI = 3.14159265359;
vec3 light;
vec3 axis;

float hash(vec2 p) {
    vec3 p3=fract(vec3(p.xyx)*0.1031);
    p3 += dot(p3, p3.yzx+33.33);
    return fract((p3.x+p3.y)*p3.z);
}
float noise(vec2 p) {
    vec2 i=floor(p),f=fract(p);
    vec2 u=f*f*(3.-2.*f);
    return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+1.),u.x),u.y);
}

// A ray through an oblate spheroid with equatorial radius 1.
float oblateDot(vec3 a,vec3 b) {
    return dot(a,b)+(1./(polar*polar)-1.)*dot(axis,a)*dot(axis,b);
}
float hit(vec3 p,vec3 ray, out float closest) {
    float a=oblateDot(ray,ray);
    float b=oblateDot(ray,p)/a;
    closest=oblateDot(p,p)-a*b*b;
    return sqrt(max(0.,(1.-closest)/a))-b;
}
vec4 ringProfile(float r, float lod) {
    if(body==7) {
        float a=0.;
        for(int i=0;i<6;i++) {
            float rr=float[6](1.64,1.67,1.75,1.80,1.865,2.0)[i];
            float width=(i==5?2.45:1.75)*max(1.,exp2(lod)*radius/1170.)/radius;
            a+= (1.-smoothstep(0.,width,abs(r-rr)))*(i==5?.64:.29);
        }
        return vec4(.53,.63,.69,clamp(a,0.,.78));
    }
    // Place Cassini's division at ~1.96 equatorial radii.
    float u=(r-1.11)/1.255;
    vec4 tex=textureLod(rings,vec2(u,0.5),lod);
    float a=tex.a;
    float fine=0.024*sin(u*1100.)+0.013*cos(u*450.)+0.023*sin(u*2370.);
    vec3 c=tex.rgb*vec3(1.58,1.56,1.54)+fine*max(.0,1.-lod*.31);
    float stripe=smoothstep(.285,.31,u)*(1.-smoothstep(.648,.675,u));
    c+=vec3(.08,.069,.055)*stripe;
    a=clamp(a*1.14+fine*.38,0.,1.);
    return vec4(c,a);
}
vec3 atmosphereTint() {
    if (body==3) return vec3(.24,.57,1.);
    if (body==4) return vec3(.63,.39,.29);
    if (body==1) return vec3(.03);
    if (body==21) return vec3(.96,.55,.18); // Titan
    if (body>8) return vec3(.015);
    if (body>6) return vec3(.35,.68,1.);
    return vec3(.89,.76,.58);
}

void main(){
    light=body==6?vec3(-0.907, 0.072, 0.415):vec3(-0.787, 0.422, 0.450);
    vec2 xy=(gl_FragCoord.xy-0.5*size)/radius;
    float pixel=1./radius;
    float sr=sin(roll),cr=cos(roll),si=sin(incline),ci=cos(incline);
    axis=vec3(-sr*ci,cr*ci,si);
    vec3 side=vec3(cr,sr,0.);
    vec3 front=cross(side,axis);
    vec3 p=vec3(xy,0.);
    if(body!=0 && dot(xy,xy)>1.64 && (body!=6 && body!=7 || abs(dot(p,axis))>abs(si)*2.365)) { color=vec4(0.); return; }
    float closest;
    float z=hit(p,vec3(0,0,1),closest);
    float limb=sqrt(max(closest,0.))-1.;
    vec3 pos=vec3(xy,z);
    float h=dot(pos,axis);
    vec3 n=normalize(pos+axis*h*(1./(polar*polar)-1.));
    float ndl=dot(n,light);
    float a=1.-smoothstep(-.55*pixel,.55*pixel,limb);
    vec3 tint=atmosphereTint();
    vec3 rgb=vec3(0.);
    float glow=0.;
    if (limb<.001+pixel) {
        float longitude=atan(dot(pos,side),dot(pos,front));
        float latitude=asin(clamp(h/polar,-1.,1.));
        vec2 uv=vec2(.5+longitude/(2.*PI)+rotation,.5-latitude/PI);
        float lod=max(0.,log2(float(textureSize(surface,0).x)/(radius*PI*2.7)));
        vec3 base=textureLod(surface,uv,lod).rgb;
        if(body==0) {
            float warmth=noise(uv*vec2(490,320));
            rgb=pow(base,vec3(1.,1.18,1.18))*vec3(1.5,1.29,.94);
            rgb+=vec3(.26,.17,.035)*warmth;
            rgb*=.75+.28*pow(max(0.,n.z),.33);
        } else {
            if(body==6) {
                base=(base-.65)*1.24+.635;
                base*=vec3(1.,.992,.98);
                base+=0.014*sin(latitude*720.)*cos(latitude*199.)+0.009*sin(latitude*1371.);
            }
            if(body==3) {
                base*=vec3(1.19,1.15,1.12);
                vec3 cl=textureLod(clouds,uv+vec2(rotation*.019,0.),max(lod-1.,0.)).rgb;
                float spec=pow(max(0.,dot(n,normalize(light+vec3(0.,0.,1.)))),38.);
                base+=vec3(.45,.44,.38)*spec*smoothstep(0.,.16,base.b-base.r);
                base=mix(base,vec3(1.),cl.r*.94);
            }
            if(body==8) base=mix(base,vec3(.34,.61,.78),.27);
            if(body==2) base*=vec3(1.1,.98,.85);
            if(body==29) base*=1.33; // Exposure for the low-brightness Charon albedo map.
            if(body==1) base*=1.24;
            float day=pow(smoothstep(-.072,1.,ndl),.36);
            float shade=1.;
            // Rings cast a shadow on the cloud tops.
            if (body==6 && abs(dot(axis,light))>.001) {
                float t=-h/dot(axis,light);
                float r=length(pos+t*light);
                if (t>0. && r<2.365 && r>1.11) shade=1.-.78*ringProfile(r,2.4).a;
            }
            float edge=pow(1.-max(0.,n.z),3.);
            vec3 sky=vec3(.009,.013,.024);
            rgb=sky+base*(vec3(.039,.042,.054)+day*1.03*shade);
            rgb*=1.-edge*.24;
            float lit=smoothstep(-.35,.8,ndl);
            rgb+=tint*edge*lit*(body==3?.94:.33)*shade;
            rgb+=vec3(.12,.17,.29)*edge*(1.-lit)*.4;
            if(body==3){
                vec3 street=textureLod(night,uv,lod).rgb;
                rgb+=street*vec3(1.18,.99,.73)*(1.-smoothstep(-.27,.05,ndl));
                rgb+=vec3(.015,.05,.135)*smoothstep(-.2,.75,ndl);
            }
        }
    }
    if(limb>-.5*pixel) {
        float d=max(0.,limb);
        float lit=smoothstep(-.56,.81, dot(normalize(xy),light.xy));
        glow=(.06*exp(-d*11.)+.42*exp(-d*137.))*lit;
        if(body==21) glow+=.45*exp(-d*50.)*lit;
        if(body==3) glow+=.56*exp(-d*64.)*lit;
        if(body==0){
            float azimuth=atan(xy.y,xy.x);
            float rays=noise(vec2(azimuth*48.,d*6.))*.53 + noise(vec2(azimuth*170.,d*18.))*.27;
            glow=(.55+rays)*exp(-d*16.)+.42*exp(-d*5.)+.16*exp(-d*2.8);
            // Fade to zero before the rim of a square atlas tile.
            float extent=min(size.x,size.y)*.5/radius-1.;
            if(extent>.15 && extent<.38) glow*=1.-smoothstep(extent*.34,extent,d);
            tint=vec3(1.,.40,.035)+vec3(0.,.31,.07)*exp(-d*35.);
        }
        rgb=mix(rgb,tint,(1.-a)*glow/max(.0001,a+(1.-a)*glow));
        a=min(1.,a+(1.-a)*glow);
    }
    // Ring plane, with the planet's shadow projected along the light vector.
    if ((body==6 || body==7) && abs(si)>.0001) {
        float rz=-dot(p,axis)/si;
        vec3 q=vec3(xy,rz);
        float r=length(q);
        if (r>1.11 && r<2.365 && (rz>z || closest>1.)) {
            float filterW=length(vec2(dot(q,side),dot(q,front)/si))/r;
            float lod=max(0.,log2(filterW*1170./radius));
            vec4 ice=ringProfile(r,lod);
            float b;
            float along=hit(q,light,b);
            float obscured=along>0.?1.-smoothstep(.976,1.024,b):0.;
            float exposure=(dot(axis,light)*si>0.?1.:.45);
            ice.rgb*=mix(vec3(exposure),vec3(.088,.098,.13),obscured);
            ice.rgb+=vec3(.018,.021,.029);
            float alpha=ice.a+a*(1.-ice.a);
            rgb=mix(rgb,ice.rgb,ice.a/max(alpha,.0001));
            a=alpha;
        }
    }
    rgb+=(hash(gl_FragCoord.xy)-.5)*.009;
    color=vec4(rgb,a);
}
