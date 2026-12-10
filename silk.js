/* Silk: fondo animado propio (WebGL). Si no hay WebGL, se queda el degradado CSS. */
(function(){
var FS=`precision highp float;
uniform vec2 r;uniform float t;uniform float flip;uniform float base;uniform float slope;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){
 vec2 uv=gl_FragCoord.xy/r; if(flip>.5) uv.y=1.-uv.y;
 float a=r.x/r.y; float x=uv.x*a;
 float w=n(vec2(x*1.3+t*.05,uv.y*1.6-t*.03));
 /* borde del pliegue */
 float f=base+slope*uv.x*min(a/1.6,1.)+.16*sin(x*1.55+.9+t*.06)+.06*sin(x*3.7-t*.05)+.05*(w-.5);
 float d=uv.y-f;
 vec3 orange=vec3(1.,.48,.17),peach=vec3(.98,.70,.42),pink=vec3(.93,.25,.45),
      lav=vec3(.74,.62,.96),purple=vec3(.47,.20,.86),deep=vec3(.20,.06,.52);
 /* campo calido de fondo */
 float k=smoothstep(0.,1.,uv.x+.25*(w-.5));
 vec3 warm=mix(mix(peach,orange,smoothstep(.1,.55,k)),mix(pink,lav,.5),smoothstep(.55,1.,k));
 warm=mix(warm,pink,.35*smoothstep(.3,0.,uv.x));
 /* cinta de seda */
 float dd=-d;
 vec3 silk=mix(lav,purple,smoothstep(0.,.10,dd));
 silk=mix(silk,deep,smoothstep(.10,.42,dd));
 silk+=.10*vec3(.6,.4,1.)*exp(-dd*40.);
 float lines=.5+.5*sin((dd+.015*sin(x*2.+t*.1))*420.);
 silk*=1.-.07*lines*smoothstep(0.,.05,dd)*smoothstep(.5,.15,dd);
 float m=smoothstep(.004,-.004,d);
 vec3 c=mix(warm,silk,m);
 /* sombra bajo el borde */
 c*=1.-.25*exp(-max(d,0.)*30.)*(1.-m);
 /* integra con el negro: arriba se funde a negro */
 float fade=smoothstep(1.02,.38,uv.y);
 c*=fade*.92;
 gl_FragColor=vec4(c,1.);}`;
var VS='attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
function mount(el,flip,base,slope){
 var cv=document.createElement('canvas');cv.className='silk';cv.setAttribute('aria-hidden','true');
 var gl=cv.getContext('webgl',{antialias:false,premultipliedAlpha:false,preserveDrawingBuffer:true});if(!gl)return;
 function sh(type,src){var s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);return gl.getShaderParameter(s,gl.COMPILE_STATUS)?s:null;}
 var v=sh(gl.VERTEX_SHADER,VS),f=sh(gl.FRAGMENT_SHADER,FS);if(!v||!f)return;
 var pr=gl.createProgram();gl.attachShader(pr,v);gl.attachShader(pr,f);gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))return;
 gl.useProgram(pr);var b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);
 gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
 var lp=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(lp);gl.vertexAttribPointer(lp,2,gl.FLOAT,false,0,0);
 var ur=gl.getUniformLocation(pr,'r'),ut=gl.getUniformLocation(pr,'t');gl.uniform1f(gl.getUniformLocation(pr,'flip'),flip?1:0);gl.uniform1f(gl.getUniformLocation(pr,'base'),base);gl.uniform1f(gl.getUniformLocation(pr,'slope'),slope);
 el.appendChild(cv);el.classList.add('has-silk');
 var still=matchMedia('(prefers-reduced-motion: reduce)').matches,on=true,t0=performance.now()-20000;
 function size(){var d=Math.min(devicePixelRatio||1,1.5),w=Math.round(cv.clientWidth*d),h=Math.round(cv.clientHeight*d);
  if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;gl.viewport(0,0,w,h);}}
 function draw(now){size();gl.uniform2f(ur,cv.width,cv.height);gl.uniform1f(ut,(now-t0)/1000);gl.drawArrays(gl.TRIANGLES,0,3);}
 function loop(now){if(!on)return;draw(now);if(!still)requestAnimationFrame(loop);}
 if('IntersectionObserver' in window)new IntersectionObserver(function(e){var was=on;on=e[0].isIntersecting;if(on&&!was)requestAnimationFrame(loop);}).observe(el);
 addEventListener('resize',function(){if(still)draw(performance.now());});
 requestAnimationFrame(loop);
}
document.querySelectorAll('.hero .glow').forEach(function(g){mount(g,false,.14,.36);});
document.querySelectorAll('.contact .glow').forEach(function(g){mount(g,true,.40,0.);});
})();
