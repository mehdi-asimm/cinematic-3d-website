// Draws a dark scene the way a camera would see it: glow around bright things, a soft vignette, a little grain.
// With glow at 0 the result looks exactly like a plain render, so a scene can move from one to the other unseen.
import { HalfFloatType, LinearFilter, Mesh, OrthographicCamera, PlaneGeometry, Scene, ShaderMaterial, Vector2, WebGLRenderTarget } from 'three';

export function createFilm(renderer) {
  const opt = { type: HalfFloatType, minFilter: LinearFilter, magFilter: LinearFilter, depthBuffer: false };
  const main = new WebGLRenderTarget(4, 4, { ...opt, depthBuffer: true, samples: 4 }), [quarter, a, b] = Array.from({ length: 3 }, () => new WebGLRenderTarget(4, 4, opt));
  const ortho = new OrthographicCamera(-1, 1, 1, -1, 0, 1), scene = new Scene(), quad = new Mesh(new PlaneGeometry(2, 2)); quad.frustumCulled = false; scene.add(quad);
  const pass = (uniforms, fragment) => new ShaderMaterial({ uniforms, depthTest: false, depthWrite: false, toneMapped: false, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `varying vec2 u;${fragment}` });
  const run = (mat, target) => { quad.material = mat; renderer.setRenderTarget(target); renderer.render(scene, ortho); };
  const bright = pass({ s: { value: main.texture } }, 'uniform sampler2D s;void main(){vec3 c=clamp(texture2D(s,u).rgb,vec3(0.),vec3(9.));float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.7,2.2,l),1.);}');
  const blur = pass({ s: { value: null }, d: { value: new Vector2() } }, 'uniform sampler2D s;uniform vec2 d;void main(){vec3 c=texture2D(s,u).rgb*.2270;c+=(texture2D(s,u+d*1.3846).rgb+texture2D(s,u-d*1.3846).rgb)*.3162;c+=(texture2D(s,u+d*3.2308).rgb+texture2D(s,u-d*3.2308).rgb)*.0703;gl_FragColor=vec4(c,1.);}');
  // The same tone curve as three's NeutralToneMapping, so brand colours stay true in both ways of drawing
  const finish = pass({ s: { value: main.texture }, g: { value: b.texture }, glow: { value: 0 }, asp: { value: 1 } }, `uniform sampler2D s,g;uniform float glow,asp;
    vec3 neutral(vec3 c){float x=min(c.r,min(c.g,c.b)),o=x<.08?x-6.25*x*x:.04;c-=o;float p=max(c.r,max(c.g,c.b));if(p<.76)return c;float d=.24,n=1.-d*d/(p+d-.76);c*=n/p;return mix(c,vec3(n),1.-1./(.15*(p-n)+1.));}
    float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
    void main(){vec3 c=texture2D(s,u).rgb+texture2D(g,u).rgb*.5*glow;vec2 v=(u-.5)*vec2(min(asp,1.6)/1.6,1.);c*=1.-dot(v,v)*.9*glow;
      c=neutral(c);c=mix(c*12.92,1.055*pow(max(c,0.),vec3(1./2.4))-.055,step(.0031308,c));c+=(h(u*917.)-.5)*.018;gl_FragColor=vec4(c,1.);}`);
  const step = new Vector2(), smear = (from, to, x, y) => { blur.uniforms.s.value = from.texture; blur.uniforms.d.value.copy(step.set(x / a.width, y / a.height)); run(blur, to); };
  return {
    size(w, h, dpr) { const [x, y] = [Math.round(w * dpr), Math.round(h * dpr)]; main.setSize(x, y); quarter.setSize(Math.max(2, x >> 2), Math.max(2, y >> 2)); a.setSize(Math.max(2, x >> 3), Math.max(2, y >> 3)); b.setSize(a.width, a.height); finish.uniforms.asp.value = w / h; },
    draw(world, camera, glow) {
      renderer.setRenderTarget(main); renderer.render(world, camera);
      if (glow) { run(bright, quarter); smear(quarter, a, 1, 0); smear(a, b, 0, 1); smear(b, a, 1.7, 0); smear(a, b, 0, 1.7); smear(b, a, 2.9, 0); smear(a, b, 0, 2.9); }
      finish.uniforms.glow.value = glow; run(finish, null);
    },
  };
}
