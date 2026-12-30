(()=>{"use strict";(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,89941,a=>{var b=a.i(43476),c=a.i(18566),d=a.i(71645),e=a.i(34964);let f=`
attribute vec2 position;
void main() { gl_Position = vec4(position, 0.0, 1.0); }
`,g=`
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

uniform vec2 uCenter;
uniform float uR;
uniform mat3 uTurn;    // object to world
uniform float uTick;   // 0 = play button, 1 = tick
uniform float uBar;    // 1 = the bar
uniform float uSplit;  // how far apart the bar's three pieces are
uniform float uRing;   // how much of the logo's ring is drawn
uniform float uReach;  // a sphere this big holds the whole shape
uniform float uShow;
uniform vec2 uLight;

const float EYE = 5.2;

float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }

float segment(vec2 p, vec2 a, vec2 b) {
  vec2 pa = p - a, ba = b - a;
  return length(pa - ba * clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0));
}

float play(vec2 q) {
  const float k = 1.7320508;
  const float r = 0.60;
  vec2 p = vec2(abs(q.y) - r, q.x + 0.06 + r / k);
  if (p.x + k * p.y > 0.0) p = vec2(p.x - k * p.y, -k * p.x - p.y) / 2.0;
  p.x -= clamp(p.x, -2.0 * r, 0.0);
  return -length(p) * sign(p.y) - 0.19;
}

float tick(vec2 p) {
  return min(segment(p, vec2(-0.56, 0.00), vec2(-0.16, -0.40)),
             segment(p, vec2(-0.16, -0.40), vec2(0.62, 0.44))) - 0.165;
}

float block(vec3 p, vec3 b, float r) {
  vec3 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0) - r;
}

// The bar's pieces are to scale: 90, 5 and 5 parts of 2.0.
vec3 pieces(vec3 p) {
  float s = uSplit;
  return vec3(
    block(p - vec3(-0.10 - s * 0.24, 0.0, 0.0), vec3(0.90, 0.30, 0.30), 0.035),
    block(p - vec3(0.852 + s * 0.12, 0.0, 0.0), vec3(0.049, 0.30, 0.30), 0.022),
    block(p - vec3(0.952 + s * 0.40, 0.0, 0.0), vec3(0.049, 0.30, 0.30), 0.022));
}

float ring(vec3 p) {
  float a = uRing * 3.14159;
  vec2 sc = vec2(sin(a), cos(a));
  p.x = abs(p.x);
  float k = sc.y * p.x > sc.x * p.y ? dot(p.xy, sc) : length(p.xy);
  return sqrt(max(dot(p, p) + 1.21 - 2.2 * k, 0.0)) - 0.062;
}

float map(vec3 p) {
  float d = 1e5;
  if (uBar < 0.999) {
    float flat2 = mix(play(p.xy), tick(p.xy), uTick) + 0.085;
    vec2 w = vec2(flat2, abs(p.z) - 0.115);
    d = min(max(w.x, w.y), 0.0) + length(max(w, 0.0)) - 0.085;
  }
  if (uBar > 0.001) {
    vec3 b = pieces(p);
    float bar = min(b.x, min(b.y, b.z));
    d = uBar > 0.999 ? bar : mix(d, bar, uBar);
  }
  if (uRing > 0.002) d = min(d, ring(p));
  return d;
}

vec3 normalAt(vec3 p) {
  vec2 e = vec2(1.0, -1.0) * 0.0012;
  return normalize(e.xyy * map(p + e.xyy) + e.yyx * map(p + e.yyx) +
                   e.yxy * map(p + e.yxy) + e.xxx * map(p + e.xxx));
}

// A dark photo studio: one soft key light, a long tube overhead, a rim light and a warm floor.
vec3 studio(vec3 d, float blur) {
  vec3 key = normalize(vec3(-0.55 + uLight.x * 0.7, 0.62 + uLight.y * 0.4, 0.75));
  float toKey = dot(d, key);
  vec3 c = vec3(1.0, 0.95, 0.86) * (2.6 * smoothstep(0.84 - blur, 0.97, toKey) + 0.42 * pow(max(toKey, 0.0), 3.0));
  float tube = d.y - 0.42 - 0.22 * d.x;
  c += vec3(1.0, 0.97, 0.92) * 1.5 * smoothstep(0.13 + blur, 0.02, abs(tube)) * smoothstep(-0.5, 0.3, d.z);
  c += vec3(1.0, 0.82, 0.55) * 2.0 * smoothstep(0.80 - blur, 0.97, dot(d, normalize(vec3(0.96, -0.12, 0.10))));
  c += vec3(1.0, 0.55, 0.22) * 0.16 * smoothstep(0.0, -0.9, d.y);
  c += 0.012 + 0.05 * max(d.y, 0.0);
  return c;
}

void main() {
  vec2 uv = (gl_FragCoord.xy - uCenter) / uR;
  float far = dot(uv, uv);
  float grain = (hash(gl_FragCoord.xy) - 0.5) / 200.0;

  // Warm air behind the metal. It has no alpha of its own, so it adds to the page.
  vec3 air = vec3(0.30, 0.17, 0.045) * exp(-far * 0.8) * 0.24 * uShow;
  vec4 back = vec4(max(air + grain * step(0.002, air.r), 0.0), 0.0);

  vec3 eye = vec3(0.0, 0.0, EYE);
  vec3 ray = normalize(vec3(uv, -EYE));
  float b = dot(eye, ray);
  float h = b * b - (EYE * EYE - uReach * uReach);
  if (h < 0.0) { gl_FragColor = back; return; }

  // March in the object's own space. v * M multiplies by the transpose, which undoes the turn.
  vec3 ro = eye * uTurn;
  vec3 rd = ray * uTurn;
  float t = -b - sqrt(h);
  float end = -b + sqrt(h);
  float nearest = 1e5;
  float at = t;
  for (int i = 0; i < 64; i++) {
    float d = map(ro + rd * t);
    if (d < nearest) { nearest = d; at = t; }
    if (d < 0.0008 || t > end) break;
    t += d * 0.86;
  }
  float cover = 1.0 - clamp((nearest - 0.0008) * uR * 0.9, 0.0, 1.0);
  if (cover <= 0.0) { gl_FragColor = back; return; }

  vec3 p = ro + rd * at;
  vec3 n = normalAt(p);

  // The flat faces are very slightly domed, so light rolls over them.
  float face = smoothstep(0.75, 0.98, abs(n.z));
  n = normalize(n + vec3(p.xy * 0.34 * face, 0.0));

  vec3 metal = vec3(1.0, 0.63, 0.19);
  float rough = 0.10;
  if (uBar > 0.5) {
    vec3 parts = pieces(p);
    if (parts.y < parts.x && parts.y < parts.z) { metal = vec3(0.93, 0.90, 0.83); rough = 0.22; }
    if (parts.z < parts.x && parts.z < parts.y) { metal = vec3(0.17, 0.165, 0.155); rough = 0.16; }
  }

  vec3 world = uTurn * n;
  float facing = max(dot(world, -ray), 0.0);
  vec3 shine = studio(reflect(ray, world), rough);
  vec3 soft = studio(world, 0.55);
  vec3 tint = metal + (1.0 - metal) * 0.45 * pow(1.0 - facing, 5.0);
  vec3 col = tint * (shine * 0.86 + soft * 0.11);

  // Creases and undersides fall into shadow.
  float crease = clamp(map(p + n * 0.14) / 0.14, 0.0, 1.0);
  col *= 0.35 + 0.65 * crease;

  // Filmic curve: deep blacks, highlights that roll off to pale gold.
  col = clamp(col * (2.51 * col + 0.03) / (col * (2.43 * col + 0.59) + 0.14), 0.0, 1.0);
  col = pow(col, vec3(0.4545)) + grain;
  float alpha = cover * uShow;
  gl_FragColor = vec4(clamp(col, 0.0, 1.0) * alpha + back.rgb * (1.0 - alpha), alpha);
}
`,h=["x","y","size","rx","ry","rz","tick","bar","split","ring","show"],i={x:.7,y:.45,size:.46,rx:.12,ry:-.55,rz:0,tick:0,bar:0,split:0,ring:0,show:1},j=2*Math.PI,k=[{in:"#door",at:0,pose:i,tall:{x:.64,y:.25,size:.37}},{in:"#what",at:0,pose:{x:.74,y:.5,size:.42,ry:.5,rx:-.1},tall:{x:.5,y:.24,size:.36}},{in:"#what",at:.34,pose:{ry:1.15}},{in:"#what",at:.52,pose:{ry:2.05,tick:1}},{in:"#what",at:.88,pose:{ry:j-.4,rx:.1}},{in:"#what",at:1,plus:.8,pose:{y:-.45,ry:j+.5,show:0},tall:{y:-.45}},{in:"#hundred",at:0,plus:-.9,pose:{x:.5,y:1.3,size:.41,rx:.9,ry:j-1.2,bar:1},tall:{x:.5,y:1.3,size:.3}},{in:"#hundred",at:.08,pose:{y:.47,rx:.42,ry:j-.5,show:1},tall:{y:.42}},{in:"#hundred",at:.3,pose:{ry:j-.42}},{in:"#hundred",at:.72,pose:{split:1,rx:.34,ry:j-.3}},{in:"#hundred",at:1,pose:{ry:j-.22}},{in:"#hundred",at:1,plus:.7,pose:{y:-.4,show:0},tall:{y:-.4}},{in:"#closing",at:0,plus:-.9,pose:{x:.5,y:.95,size:.215,bar:0,split:0,rx:.5,ry:j-2.6},tall:{x:.5,y:.9,size:.3}},{in:"#closing",at:0,plus:-.45,pose:{y:.55,show:1,ry:j-1.5},tall:{y:.55}},{in:"#closing",at:0,pose:{y:.36,rx:.08,ry:j,ring:1},tall:{y:.32}}],l=[{at:0,pose:{...i,x:.5,y:.5,size:1.5,ry:-1.45,show:0},tall:{x:.5,y:.5}},{at:.8,pose:{size:.9,ry:-.5,show:1}},{at:1.5,pose:{size:.7,ry:1.2}},{at:1.9,pose:{size:.55,ry:2.1,tick:1}},{at:3.1,pose:{x:.73,y:.49,size:.32,ry:j-.38,rx:.1,ring:1},tall:{x:.5,y:.26,size:.33}}];function m(a,b,c){let d=i;return a.map((a,e)=>{let{x:f,y:g,size:h,...i}=a.pose;return d=c?{...d,...i,...a.tall}:{...d,...i,x:f??d.x,y:g??d.y,size:h??d.size},{at:b[e],pose:d}})}function n(a){let b=a.createProgram();for(let[c,d]of[[a.VERTEX_SHADER,f],[a.FRAGMENT_SHADER,g]]){let e=a.createShader(c);a.shaderSource(e,d),a.compileShader(e),a.attachShader(b,e)}return a.linkProgram(b),b}function o({home:a}){let c=(0,d.useRef)(null),[f,g]=(0,d.useState)(!1);return((0,d.useEffect)(()=>{if(!f)return function(a,b,c){let d,f,g=a.getContext("webgl",{alpha:!0,antialias:!1});if(!g)return void c();let i=g.getExtension("KHR_parallel_shader_compile"),j=n(g),o=!1,p=matchMedia("(prefers-reduced-motion: reduce)").matches,q=matchMedia("(pointer: coarse)").matches,r={x:0,y:0},s={x:0,y:0},t=[],u=!1,v=0,w=1.75,x=0,y=0,z=16,A=!1,B=0,C=1;function D(){let[b,c]=[a.clientWidth,a.clientHeight];B=parseFloat(getComputedStyle(a).minHeight)||a.clientHeight,C=Math.max(b,1);let d=Math.min(devicePixelRatio||1,Math.sqrt((q?9e5:18e5)/Math.max(b*c,1)),w);w=d;let[e,f]=[Math.max(1,Math.round(b*d)),Math.max(1,Math.round(c*d))];(a.width!==e||a.height!==f)&&(a.width=e,a.height=f,g.viewport(0,0,e,f))}function E(){let c=B>a.clientWidth;if(!b){t=m(l,l.map(a=>a.at),c);return}let d=k.map(a=>document.querySelector(a.in));if(d.includes(null))return;let e=k.map((a,b)=>{let c=d[b].getBoundingClientRect(),e=Math.max(c.height-B,0);return c.top+scrollY+a.at*e+(a.plus??0)*B});t=m(k,e,c)}function F(a){"touch"!==a.pointerType&&(r.x=a.clientX/innerWidth*2-1,r.y=1-a.clientY/innerHeight*2)}function G(a){a.preventDefault(),o=!0,d=void 0}function H(){o=!1,i=g.getExtension("KHR_parallel_shader_compile"),j=n(g),g.viewport(0,0,a.width,a.height),(0,e.d)()}let I=new ResizeObserver(()=>{D(),E(),(0,e.d)()});D(),E(),I.observe(a),I.observe(document.body),p||addEventListener("pointermove",F,{passive:!0}),a.addEventListener("webglcontextlost",G),a.addEventListener("webglcontextrestored",H);let J=(0,e.G)(k=>{try{return function({scroll:c,target:k,speed:l,now:m,took:n}){if(o||!t.length)return!1;if(!d){if(i&&!g.getProgramParameter(j,i.COMPLETION_STATUS_KHR))return!0;d=function(a,b){if(!a.getProgramParameter(b,a.LINK_STATUS)){let c=a.getAttachedShaders(b)?.map(b=>a.getShaderInfoLog(b));throw Error(`The gold can't be drawn: ${a.getProgramInfoLog(b)} ${c?.join(" ")}`)}a.useProgram(b),a.bindBuffer(a.ARRAY_BUFFER,a.createBuffer()),a.bufferData(a.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),a.STATIC_DRAW);let c=a.getAttribLocation(b,"position");return a.enableVertexAttribArray(c),a.vertexAttribPointer(c,2,a.FLOAT,!1,0,0),{center:a.getUniformLocation(b,"uCenter"),r:a.getUniformLocation(b,"uR"),turn:a.getUniformLocation(b,"uTurn"),tick:a.getUniformLocation(b,"uTick"),bar:a.getUniformLocation(b,"uBar"),split:a.getUniformLocation(b,"uSplit"),ring:a.getUniformLocation(b,"uRing"),reach:a.getUniformLocation(b,"uReach"),show:a.getUniformLocation(b,"uShow"),light:a.getUniformLocation(b,"uLight")}}(g,j),y=m}v||=m;let q=function(a,b){let c,d=a.findIndex(a=>a.at>b);if(0===d)return a[0].pose;if(d<0)return a[a.length-1].pose;let e=a[d-1],f=a[d],g=(c=(b-e.at)/(f.at-e.at))*c*(3-2*c),i={...e.pose};for(let a of h)i[a]+=(f.pose[a]-e.pose[a])*g;return i}(t,b?p?k:c:p?1/0:(m-v)/1e3);if(q.show<.004)return u||g.clear(g.COLOR_BUFFER_BIT),u=!0,!b&&!p;!u&&(z+=(Math.min(n,200)-z)*.1,m-y<900||(f&&(z>.85*f.pace&&(w=f.quality,A=!0,D()),f=void 0),n>24?x+=Math.min(n/24,2.5):x=Math.max(0,x-.5),A||x<10||w<=.7||(f={pace:z,quality:w},w=Math.max(.7*w,.7),x=0,y=m,D()))),u=!1;let E=(0,e.A)(Math.min(n,64),320);s.x+=(r.x-s.x)*E,s.y+=(r.y-s.y)*E;let F=p?0:m/1e3,G=p?0:l,H=b&&!p?1-Math.pow(1-Math.min(Math.max((m-v)/1800,0),1),4):1,I={...q,rx:q.rx+.06*Math.sin(.55*F)-.22*s.y-.32*G,ry:q.ry+.13*Math.sin(.4*F)+.35*s.x-(1-H)*2.4,rz:q.rz+.1*G},J=a.width/C,K=Math.min(C,B)*J;return g.uniform2f(d.center,q.x*a.width,a.height-q.y*B*J),g.uniform1f(d.r,q.size*K*(.8+.2*H)),g.uniformMatrix3fv(d.turn,!1,function({rx:a,ry:b,rz:c}){let[d,e,f,g,h,i]=[Math.cos(a),Math.sin(a),Math.cos(b),Math.sin(b),Math.cos(c),Math.sin(c)];return[f*h,d*i+e*g*h,e*i-d*g*h,-f*i,d*h-e*g*i,e*h+d*g*i,g,-e*f,d*f]}(I)),g.uniform1f(d.tick,q.tick),g.uniform1f(d.bar,q.bar),g.uniform1f(d.split,q.split),g.uniform1f(d.ring,q.ring),g.uniform1f(d.reach,function({bar:a,split:b,ring:c}){return Math.max(1.02,a>0?1.1+.4*b:0,1.18*(c>0))}(q)),g.uniform1f(d.show,q.show*H),g.uniform2f(d.light,s.x+.25*Math.sin(.3*F),s.y),g.drawArrays(g.TRIANGLES,0,3),!p}(k)}catch(a){return console.error(a),o=!0,c(),!1}});return()=>{J(),I.disconnect(),removeEventListener("pointermove",F),a.removeEventListener("webglcontextlost",G),a.removeEventListener("webglcontextrestored",H),g.deleteProgram(j)}}(c.current,a,()=>g(!0))},[a,f]),f)?(0,b.jsxs)("svg",{className:"stage-flat",viewBox:"0 0 100 100","aria-hidden":"true",children:[(0,b.jsxs)("linearGradient",{id:"flat-gold",x2:"0.6",y2:"1",children:[(0,b.jsx)("stop",{stopColor:"#f4d984"}),(0,b.jsx)("stop",{offset:"0.5",stopColor:"#d4af37"}),(0,b.jsx)("stop",{offset:"1",stopColor:"#8f6a17"})]}),(0,b.jsx)("g",{fill:"none",stroke:"url(#flat-gold)",strokeLinecap:"round",strokeLinejoin:"round",children:a?(0,b.jsx)("path",{d:"M28 20 82 50 28 80Z",fill:"url(#flat-gold)",strokeWidth:"16"}):(0,b.jsxs)(b.Fragment,{children:[(0,b.jsx)("circle",{cx:"50",cy:"50",r:"46",strokeWidth:"5"}),(0,b.jsx)("path",{d:"M30 51 L44 65 L72 35",strokeWidth:"13"})]})})]}):(0,b.jsx)("canvas",{ref:c,className:"stage-gold","data-home":a,"aria-hidden":"true"})}a.s(["Stage",0,function(){let a=(0,c.usePathname)();return(0,b.jsx)(o,{home:"/"===a},a)}],89941)},34964,a=>{let b=new Set,c={scroll:0,target:0,speed:0,now:0,took:16},d=0,e=0,f=(a,b)=>1-Math.exp(-a/b);function g(a){let h=e?a-e:16,i=Math.min(h,64);e=a;let j=window.scrollY,k=j-c.scroll;Math.abs(k)>3*innerHeight&&(c.scroll=j,k=0),c.scroll+=k*f(i,105),.25>Math.abs(j-c.scroll)&&(c.scroll=j);let l=Math.min(Math.max(k/innerHeight*2,-1),1);c.speed+=(l-c.speed)*f(i,130),.001>Math.abs(c.speed)&&(c.speed=0),c.target=j,c.now=a,c.took=h;let m=c.scroll!==j||0!==c.speed;for(let a of b)m=a(c)||m;d=m?requestAnimationFrame(g):0,m||(e=0)}function h(){d||(d=requestAnimationFrame(g))}a.s(["A",0,f,"G",0,function(a){return b.size||(c.scroll=window.scrollY,c.speed=0,addEventListener("scroll",h,{passive:!0})),b.add(a),h(),()=>{b.delete(a),b.size||(removeEventListener("scroll",h),cancelAnimationFrame(d),d=0,e=0)}},"d",0,h,"o",0,function(a){let b,c=matchMedia("(prefers-reduced-motion: no-preference) and (min-height: 480px)"),d=()=>{b?.(),b=c.matches?a():void 0};return d(),c.addEventListener?.("change",d),()=>{c.removeEventListener?.("change",d),b?.()}}],34964)}]);})()