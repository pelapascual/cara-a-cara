// Deforma una imagen cuadrada en vivo (WebGL). Coordenadas de 0 a 1, con y hacia abajo.
const FRAG = `precision mediump float;varying vec2 p;uniform sampler2D t;
uniform vec4 b[5];uniform vec4 j;uniform float open;uniform vec4 src;uniform vec4 d1;uniform vec4 d2;uniform vec4 face;
float el(vec2 q,vec2 c,vec2 r){vec2 e=(q-c)/r;return dot(e,e);}
vec2 warp(vec2 q){for(int i=0;i<5;i++){if(b[i].z>0.){vec2 d=q-b[i].xy;float r=dot(d,d)/(b[i].z*b[i].z);if(r<1.){float f=(1.-r)*(1.-r);q=b[i].xy+d*(1.-b[i].w*f);}}}return q;}
vec3 cara(vec2 q){
 if(j.z>0.){float ax=abs(q.x-j.x)/j.z;
  if(ax<1.&&q.y>j.y){float o=open*sqrt(1.-ax*ax);float bot=j.y+o+j.w*(1.-.55*pow(ax,4.));
   if(q.y<bot){if(q.y>j.y+o)return texture2D(t,warp(q-vec2(0.,o))).rgb;
    float g=el(q,vec2(j.x,j.y+open),vec2(j.z*.6,open*.5));return g<1.?vec3(.86,.36,.42):vec3(.2,.03,.06);}}}
 return texture2D(t,warp(q)).rgb;}
void main(){vec2 q=p;vec3 c;
 if(face.z>0.){float e=el(q,face.xy,face.zw);vec2 m=face.xy+(q-face.xy)*2.;
  vec2 big=face.xy+(q-face.xy)*.86;c=texture2D(t,big).rgb;
  vec2 skin=face.xy+(q-face.xy)*vec2(.12,.12)+vec2(0.,-face.w*.62);if(e<1.)c=mix(texture2D(t,skin).rgb,c,smoothstep(.72,1.,e));
  float k=el(m,face.xy,face.zw*.86);if(k<1.)c=mix(texture2D(t,m).rgb,c,smoothstep(.72,1.,k));}
 else c=cara(q);
 for(int i=0;i<2;i++){vec4 d=i==0?d1:d2;if(d.z>0.){float e=el(q,d.xy,d.zw);if(e<1.)c=mix(texture2D(t,src.xy+(q-d.xy)/d.zw*src.zw).rgb,c,smoothstep(.6,1.,e));}}
 gl_FragColor=vec4(c,1.);}`;
export function lienzo(canvas) {
  const gl = canvas.getContext('webgl', { preserveDrawingBuffer: true, antialias: false });
  if (!gl) { const g = canvas.getContext('2d'); return s => g.drawImage(s, 0, 0, canvas.width, canvas.height); } // sin WebGL: sin deformar
  const prog = gl.createProgram();
  for (const [k, s] of [[gl.VERTEX_SHADER, 'attribute vec2 a;varying vec2 p;void main(){p=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}'], [gl.FRAGMENT_SHADER, FRAG]]) { const h = gl.createShader(k); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(h)); gl.attachShader(prog, h); }
  gl.linkProgram(prog); gl.useProgram(prog); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const a = gl.getAttribLocation(prog, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  const u = n => gl.getUniformLocation(prog, n), U = { b: u('b'), j: u('j'), open: u('open'), src: u('src'), d1: u('d1'), d2: u('d2'), face: u('face') }, Z = [0, 0, 0, 0]; let last;
  return (s, w = {}) => {
    if (s !== last || !(s instanceof HTMLImageElement)) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, s); last = s;
    const b = new Float32Array(20); (w.b ?? []).slice(0, 5).forEach((q, i) => b.set(q, i * 4)); gl.uniform4fv(U.b, b);
    gl.uniform4fv(U.j, w.jaw ?? Z); gl.uniform1f(U.open, w.open ?? 0); gl.uniform4fv(U.src, w.src ?? Z); gl.uniform4fv(U.d1, w.d1 ?? Z); gl.uniform4fv(U.d2, w.d2 ?? Z); gl.uniform4fv(U.face, w.face ?? Z);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };
}
// m = cuánto abre la boca ahora (0 a 1), t = segundos desde que empezó
export function deFoto(g, t, m) {
  const pulso = .5 + .5 * Math.sin(t * 5), b = (g.ojos ?? []).map(([x, y, r], i) => [x, y, r, Math.min(1, t / 3) * (.35 + .35 * Math.sin(t * 4 + i * 2.4))]);
  if (g.boca) b.unshift([...g.boca, -.25 + m * .85]);
  return { b, jaw: g.jaw, open: g.jaw ? Math.max(.05, m) * g.jaw[3] * 1.1 : 0, pulso };
}
export function deVos(e, c, t, m) { // c = puntos de tu cara en el cuadro
  const k = Math.min(1, t / 1.6), w = c.ancho;
  if (e === 'nariz') return { b: [[...c.nariz, w * .42, k * (.72 + .13 * Math.sin(t * 7))]] };
  if (e === 'ojos') return { b: [[...c.ojoI, w * .27, k * (.72 + .12 * Math.sin(t * 6))], [...c.ojoD, w * .27, k * (.72 + .12 * Math.cos(t * 6))], [...c.boca, w * .3, -k * 1.1]] };
  if (e === 'habla') return { jaw: [c.boca[0], c.boca[1], w * .3, Math.max(.05, c.menton[1] - c.boca[1])], open: m * w * .36, b: [[...c.ojoI, w * .2, .4 * m], [...c.ojoD, w * .2, .4 * m]] };
  if (e === 'chica') return { face: [c.centro[0], c.centro[1], w * .5, w * .68] };
  if (e === 'bocas') { const r = [w * .24, w * (.1 + .1 * m)]; return { src: [...c.boca, w * .27, w * .15], d1: [...c.ojoI, ...r], d2: [...c.ojoD, ...r] }; }
  return { b: [[c.boca[0] - w * .3, c.boca[1] - w * .05, w * .36, k * (.6 + .16 * Math.sin(t * 9))], [c.boca[0] + w * .3, c.boca[1] - w * .05, w * .36, k * (.6 + .16 * Math.sin(t * 9))], [...c.boca, w * .16, -k]] };
}
