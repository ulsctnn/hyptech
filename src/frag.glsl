
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 u_res; uniform float u_time; uniform vec2 u_mouse;
vec3 purple=vec3(.557,.208,.525), magenta=vec3(.753,.188,.478), crimson=vec3(.859,.039,.235),
     red=vec3(.973,.184,.208), orange=vec3(1.,.42,.227), amber=vec3(1.,.69,.353), pink=vec3(1.,.647,.659);
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;mat2 m=mat2(1.6,1.2,-1.2,1.6);for(int i=0;i<5;i++){v+=a*noise(p);p=m*p;a*=.5;}return v;}
vec3 ramp(float t){
  t=clamp(t,0.,1.)*6.;
  if(t<1.) return mix(purple,magenta,t);
  if(t<2.) return mix(magenta,crimson,t-1.);
  if(t<3.) return mix(crimson,red,t-2.);
  if(t<4.) return mix(red,orange,t-3.);
  if(t<5.) return mix(orange,amber,t-4.);
  return mix(amber,pink,t-5.);
}
void main(){
  vec2 uv=gl_FragCoord.xy/u_res; vec2 p=uv; p.x*=u_res.x/u_res.y;
  float t=u_time*.07;
  vec2 m=u_mouse; m.x*=u_res.x/u_res.y;
  vec2 q=vec2(fbm(p*1.3+vec2(0.,t)), fbm(p*1.3+vec2(5.2,1.3)-t));
  vec2 r=vec2(fbm(p*1.6+2.2*q+vec2(1.7,9.2)+t*1.3), fbm(p*1.6+2.2*q+vec2(8.3,2.8)-t*1.1));
  float d=distance(p,m);
  float ripple=exp(-d*3.2)*.22;
  float f=fbm(p*1.1+2.4*r+ripple*vec2(sin(t*9.),cos(t*8.)));
  // diagonal sunset bias: purple bottom-left corner & top-right pink/amber like the logo
  float diag=(uv.x*.55+uv.y*.45);
  float v=mix(f,diag,.38);
  v+= (f-.5)*.9 + ripple;
  vec3 col=ramp(smoothstep(.12,.92,v));
  // soft purple wash in corners
  col=mix(col,purple,smoothstep(.55,1.2,distance(uv,vec2(0.,1.)))*0.0+smoothstep(.9,.0,distance(uv,vec2(0.,1.)))*.35);
  col=mix(col,magenta,smoothstep(.55,.0,distance(uv,vec2(1.,.12)))*.3);
  col+=.06*(hash(gl_FragCoord.xy+u_time)-.5);
  gl_FragColor=vec4(col,1.);
}