/* Opening film on /vibration-therapy-placentia: a drop of liquid metal shuddering over a black pool.
   It plays by itself and takes no taps, drags or scroll, so the page always scrolls.
   window.film = { paused, light, redraw() } is shared by all the vibration scripts. */
{
  const canvas = document.getElementById("drop");
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const film = window.film = { paused: false, light: false, watchers: [], redraw() { this.watchers.forEach(f => f()); } };
  const gl = canvas.getContext("webgl", { alpha: false, antialias: false, powerPreference: "high-performance" });
  if (gl) {
    const vs = "attribute vec2 v;void main(){gl_Position=vec4(v,0.,1.);}";
    const fs = `precision highp float;uniform vec2 res,off;uniform float T,E,day,zoom;uniform vec3 mode;
const vec3 C=vec3(0.,.92,0.);
float n3(float x){return mode.z*cos(x*mode.y)+(1.-mode.z)*cos(x*mode.x);}
float rad(vec3 d){float a=atan(d.z,d.x),s=sqrt(max(0.,1.-d.y*d.y)),b=atan(d.y,d.x),q=sqrt(max(0.,1.-d.z*d.z));
 float w=sin(T*5.2),k=sin(T*4.1+1.3);
 return .62+E*(.15*n3(a+T*.12)*s*s*w+.10*cos(b*3.-T*.2)*q*q*q*k+.06*(3.*d.y*d.y-1.)*sin(T*3.1))+.012*sin(d.y*22.-T*9.)*E*s;}
float smin(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
vec3 bead(float i){float t=T*.55+i*2.1,r=.62+.34*sin(i*4.7+T*.17);return C+vec3(cos(t+i)*r,(.25+.5*abs(sin(t*1.7+i*3.)))-.55,sin(t+i)*r);}
float drop(vec3 p){vec3 q=p-C;float l=length(q);if(l>1.5)return l-1.25;
 float d=(l-rad(q/max(l,1e-4)))*.62;
 for(int i=0;i<4;i++){float f=float(i);d=smin(d,length(p-bead(f))-(.05+.028*sin(f*2.3)),.13);}return d;}
float pool(vec2 p){float r=length(p);return E*.022*sin(r*17.-T*9.)*exp(-r*.75)+.006*sin(p.x*3.1+T)*sin(p.y*2.7-T*.8);}
// The room: one ceiling panel and two tall lights. In light mode the room is white with dark flags.
vec3 env(vec3 d){float l=.012;
 if(d.y>.02){vec2 q=d.xz/d.y;float e=smoothstep(1.5,1.1,abs(q.x+.35))*smoothstep(1.,.6,abs(q.y-.2));l+=e*1.35;}
 float a=atan(d.x,d.z),v=smoothstep(-.28,.05,d.y)*smoothstep(.95,.5,d.y);
 l+=v*(smoothstep(.2,.1,abs(a-1.35))*1.25+smoothstep(.22,.10,abs(a+1.75))*1.3+smoothstep(.05,.02,abs(a+2.15))*.8+smoothstep(.9,.0,abs(a-2.8))*.5+smoothstep(.8,.0,abs(a+.4))*.28);
 l+=exp(-abs(d.y)*7.)*.05;
 return vec3(mix(l,1.02-l*.72,day));}
vec3 oil(float x){return .5+.5*cos(6.2832*(x+vec3(.0,.33,.62)));}
vec3 nor(vec3 p){vec2 e=vec2(.0025,-.0025);return normalize(e.xyy*drop(p+e.xyy)+e.yyx*drop(p+e.yyx)+e.yxy*drop(p+e.yxy)+e.xxx*drop(p+e.xxx));}
vec3 metal(vec3 p,vec3 rd){vec3 n=nor(p),r=reflect(rd,n);float f=1.-max(0.,-dot(rd,n));vec3 c=env(r);
 if(r.y<0.){vec2 h=p.xz-r.xz*p.y/r.y;c=mix(c,vec3(mix(.05,.82,day)),.5);c+=vec3(1.)*.6*pow(max(0.,sin(length(h)*17.-T*9.)),6.)*exp(-length(h)*1.1)*E*mix(1.,-.8,day);}
 vec3 film=oil(f*1.35+p.y*.55+n.x*.25+T*.03);
 c*=mix(vec3(1.),film*1.7,.16+.5*f);c+=film*pow(f,3.)*mix(.5,.10,day);
 return mix(c,c*vec3(.86,.9,.97),.5);}
void main(){vec2 uv=(gl_FragCoord.xy*2.-res)/res.y-off;
 float a=T*.11,dist=zoom+.28*sin(T*.19);vec3 ro=vec3(sin(a)*dist,1.12+.24*sin(T*.13),cos(a)*dist),ta=vec3(0.,.8,0.);
 vec3 f=normalize(ta-ro),s=normalize(cross(f,vec3(0.,1.,0.))),u=cross(s,f),rd=normalize(uv.x*s+uv.y*u+2.05*f);
 float g=dot(uv,uv);vec3 bg=mix(vec3(.016,.017,.019)+vec3(.05,.052,.058)*exp(-g*.9),vec3(.925,.93,.935)+.05*exp(-g*.8),day),col=bg;
 float b=dot(ro-C,rd),h=b*b-dot(ro-C,ro-C)+1.69,t=-1.;
 if(h>0.){float x=max(0.,-b-sqrt(h)),m=-b+sqrt(h);for(int i=0;i<54;i++){float d=drop(ro+rd*x);if(d<.0014){t=x;break;}x+=d;if(x>m)break;}}
 if(t>0.)col=metal(ro+rd*t,rd);
 else if(rd.y<0.){float x=-ro.y/rd.y;vec3 p=ro+rd*x;vec2 e=vec2(.004,0.);float c0=pool(p.xz);
  vec3 n=normalize(vec3(c0-pool(p.xz+e.xy),.004,c0-pool(p.xz+e.yx))),r=reflect(rd,n);r.y=abs(r.y);
  vec3 c=env(r)*mix(.30,.92,day);float hb=dot(p-C,r),hh=hb*hb-dot(p-C,p-C)+1.45;
  if(hh>0.){float y=max(0.,-hb-sqrt(hh));for(int i=0;i<26;i++){float d=drop(p+r*y);if(d<.006){c=metal(p+r*y,r)*mix(.55,.8,day);break;}y+=d*1.15;if(y>4.)break;}}
  float fr=.25+.75*pow(1.-max(0.,-dot(rd,n)),2.);
  col=mix(bg,mix(bg*.6,c,fr),exp(-length(p.xz)*.42));}
 col=mix(col/(1.+col*.28),col,day);col=pow(max(col,0.),vec3(mix(.80,1.,day)));
 col+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233))+T)*43758.5453)-.5)*.022;gl_FragColor=vec4(col,1.);}`;
    const p = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); }
    gl.linkProgram(p); gl.useProgram(p);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.bindAttribLocation(p, 0, "v"); gl.vertexAttribPointer(gl.getAttribLocation(p, "v"), 2, gl.FLOAT, false, 0, 0);
    const u = Object.fromEntries(["res", "off", "T", "E", "day", "zoom", "mode"].map(k => [k, gl.getUniformLocation(p, k)]));
    // Resolution follows the device: sharp where it is fast, softer where it is not
    let T = 7.2, last = 0, seen = true, W = 0, H = 0, scale = 1, slow = 0, fast = 0;
    function size() { W = canvas.clientWidth; H = canvas.clientHeight; const d = Math.min(devicePixelRatio || 1, 2), cap = Math.min(1, Math.sqrt(1.1e6 / (W * H * d * d || 1))); canvas.width = Math.max(1, W * d * cap * scale); canvas.height = Math.max(1, H * d * cap * scale); gl.viewport(0, 0, canvas.width, canvas.height); draw(); }
    function draw() {
      const wide = W > 1000, beat = T / 9, i = Math.floor(beat), f = beat - i, set = [3, 5, 4, 6], blend = Math.min(1, f * 4);
      gl.uniform2f(u.res, canvas.width, canvas.height); gl.uniform2f(u.off, wide ? Math.min(.62, W / H * .4) : 0, wide ? -.02 : -.02);
      gl.uniform1f(u.T, T); gl.uniform1f(u.day, film.light ? 1 : 0); gl.uniform1f(u.zoom, wide ? 3.1 : 2.7 * Math.max(1, .95 * H / W));
      gl.uniform1f(u.E, .4 + .6 * Math.pow(Math.sin(Math.PI * f), 2)); gl.uniform3f(u.mode, set[(i + 3) % 4], set[i % 4], blend * blend * (3 - 2 * blend));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    function frame(now) {
      const gap = now - last; last = now;
      if (seen && !film.paused && !still.matches && !document.hidden) {
        T += Math.min(.05, gap / 1000); draw();
        if (gap > 30 && gap < 250) slow++; else slow = Math.max(0, slow - .5);
        if (slow > 20 && scale > .45) { scale *= .8; slow = 0; size(); }
      }
      requestAnimationFrame(frame);
    }
    new IntersectionObserver(e => { seen = e[0].isIntersecting; }).observe(canvas);
    new ResizeObserver(size).observe(canvas); film.watchers.push(draw); size(); requestAnimationFrame(frame);
  }
}
