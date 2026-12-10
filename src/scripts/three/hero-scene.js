// 首頁英雄區的 3D 氛圍：照片上一層透明的 canvas，冬天下午的細雪和暖色光塵慢慢落下，
// 幾封空白的信在光裡飄著（《沒寄出的信》）。滑鼠移動時有一點視差，捲動時雪跟著往上帶一點。
// 只在英雄區看得到時才畫；切到別的分頁、捲走了就停。
import {
  WebGLRenderer,
  Scene,
  PerspectiveCamera,
  BufferGeometry,
  Float32BufferAttribute,
  ShaderMaterial,
  Points,
  PlaneGeometry,
  MeshBasicMaterial,
  Mesh,
  Group,
  Color,
  DoubleSide,
  AdditiveBlending,
  NormalBlending,
} from 'three';
import { envelopeTexture } from './envelope.js';


// 每一格經過的秒數（最多算 0.05 秒，切回分頁時不會一下跳很遠）
function ticker() {
  let last = performance.now();
  return {
    delta() {
      const now = performance.now();
      const d = Math.min((now - last) / 1000, 0.05);
      last = now;
      return d;
    },
  };
}

const VERT = /* glsl */ `
  uniform float uTime;
  uniform float uSize;
  uniform float uPixel;
  uniform float uScroll;
  attribute float aSeed;
  attribute float aScale;
  varying float vAlpha;
  void main() {
    vec3 p = position;
    // 慢慢往下落，左右飄；落到底從上面再出現（範圍 -6..6）
    float fall = mod(p.y - uTime * (0.18 + aSeed * 0.22) + uScroll * 2.0 + 6.0, 12.0) - 6.0;
    p.y = fall;
    p.x += sin(uTime * (0.3 + aSeed * 0.5) + aSeed * 40.0) * 0.35;
    p.z += cos(uTime * 0.25 + aSeed * 20.0) * 0.2;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * aScale * uPixel / -mv.z;
    // 上下兩端淡出，看不到「從邊緣冒出來」
    vAlpha = smoothstep(6.0, 3.5, abs(fall)) * (0.45 + aSeed * 0.55);
  }
`;

const FRAG = /* glsl */ `
  uniform vec3 uColor;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.0, d);
    gl_FragColor = vec4(uColor, a * a * vAlpha);
    #include <colorspace_fragment>
  }
`;

function makeParticles({ count, color, size, blending, spread }) {
  const pos = new Float32Array(count * 3);
  const seed = new Float32Array(count);
  const scale = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    pos[i * 3] = (Math.random() - 0.5) * spread;
    pos[i * 3 + 1] = (Math.random() - 0.5) * 12;
    pos[i * 3 + 2] = (Math.random() - 0.5) * 6 - 1;
    seed[i] = Math.random();
    scale[i] = 0.4 + Math.random() * 0.9;
  }
  const geo = new BufferGeometry();
  geo.setAttribute('position', new Float32BufferAttribute(pos, 3));
  geo.setAttribute('aSeed', new Float32BufferAttribute(seed, 1));
  geo.setAttribute('aScale', new Float32BufferAttribute(scale, 1));
  const mat = new ShaderMaterial({
    vertexShader: VERT,
    fragmentShader: FRAG,
    transparent: true,
    depthWrite: false,
    blending,
    uniforms: {
      uTime: { value: 0 },
      uSize: { value: size },
      uPixel: { value: 1 },
      uScroll: { value: 0 },
      uColor: { value: new Color(color) },
    },
  });
  return new Points(geo, mat);
}

export function mountHeroScene(host) {
  if (!host || host.querySelector('.hero3d')) return () => {};

  let renderer;
  try {
    renderer = new WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
  } catch {
    return () => {};
  }
  const canvas = renderer.domElement;
  canvas.className = 'hero3d';
  canvas.setAttribute('aria-hidden', 'true');
  host.append(canvas);

  const scene = new Scene();
  const camera = new PerspectiveCamera(45, 1, 0.1, 50);
  camera.position.set(0, 0, 8);

  const small = host.clientWidth < 520;
  // 兩層：近處的細雪（白）＋遠處的暖色光塵（疊加發光）
  const snow = makeParticles({ count: small ? 70 : 140, color: '#fffaf3', size: 84, blending: NormalBlending, spread: 9 });
  const dust = makeParticles({ count: small ? 40 : 80, color: '#ffc98a', size: 64, blending: AdditiveBlending, spread: 10 });
  dust.position.z = -2;
  scene.add(dust, snow);

  // 三封空白的信：放在照片上緣、左右兩側，不擋住中間的時光膠囊
  const { texture, aspect } = envelopeTexture();
  const envGeo = new PlaneGeometry(aspect, 1);
  const letters = new Group();
  const spots = [
    { x: -1.55, y: 2.35, z: 0.4, s: 0.62, r: 0.18 },
    { x: 1.85, y: 1.5, z: -0.6, s: 0.55, r: -0.22 },
    { x: 1.25, y: 3.15, z: -1.8, s: 0.5, r: 0.08 },
  ];
  const envMat = new MeshBasicMaterial({ map: texture, transparent: true, opacity: 0, side: DoubleSide, depthWrite: false });
  for (const [i, sp] of spots.entries()) {
    const m = new Mesh(envGeo, envMat);
    m.position.set(sp.x, sp.y, sp.z);
    m.scale.setScalar(sp.s);
    m.rotation.z = sp.r;
    m.userData = { ...sp, phase: i * 2.1 };
    letters.add(m);
  }
  scene.add(letters);

  // 尺寸：跟著照片框
  const resize = () => {
    const w = host.clientWidth;
    const h = host.clientHeight;
    if (!w || !h) return;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(ratio);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // 直的框（手機）把鏡頭拉遠一點，信封才不會跑出畫面
    camera.position.z = w / h < 0.8 ? 9.5 : 8;
    camera.updateProjectionMatrix();
    for (const p of [snow, dust]) p.material.uniforms.uPixel.value = ratio * (h / 700);
  };
  const ro = new ResizeObserver(resize);
  ro.observe(host);
  resize();

  // 滑鼠視差（只有滑鼠才有，手指觸控不追）
  const target = { x: 0, y: 0 };
  const fine = window.matchMedia('(pointer: fine)').matches;
  const onPointer = (e) => {
    target.x = (e.clientX / window.innerWidth - 0.5) * 2;
    target.y = (e.clientY / window.innerHeight - 0.5) * 2;
  };
  if (fine) window.addEventListener('pointermove', onPointer, { passive: true });

  const clock = ticker();
  let time = 0;
  const frame = () => {
    const dt = clock.delta();
    time += dt;
    const scroll = Math.min(window.scrollY / Math.max(host.clientHeight, 1), 1.5);
    for (const p of [snow, dust]) {
      p.material.uniforms.uTime.value = time;
      p.material.uniforms.uScroll.value = scroll;
    }
    camera.position.x += (target.x * 0.45 - camera.position.x) * 0.04;
    camera.position.y += (-target.y * 0.3 - camera.position.y) * 0.04;
    camera.lookAt(0, 0, 0);

    // 信封淡入，之後慢慢上下浮、輕輕轉
    envMat.opacity = Math.min(envMat.opacity + dt * 0.5, 0.85);
    for (const m of letters.children) {
      const u = m.userData;
      m.position.y = u.y + Math.sin(time * 0.6 + u.phase) * 0.12 - scroll * 0.6;
      m.rotation.z = u.r + Math.sin(time * 0.4 + u.phase) * 0.06;
      m.rotation.y = Math.sin(time * 0.35 + u.phase) * 0.35;
      m.rotation.x = Math.cos(time * 0.3 + u.phase) * 0.12;
    }
    renderer.render(scene, camera);
  };

  // 只在看得到的時候畫
  let visible = false;
  const sync = () => renderer.setAnimationLoop(visible && !document.hidden ? frame : null);
  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible) clock.delta();
    sync();
  });
  io.observe(host);
  document.addEventListener('visibilitychange', sync);

  requestAnimationFrame(() => canvas.classList.add('is-on'));

  return () => {
    renderer.setAnimationLoop(null);
    io.disconnect();
    ro.disconnect();
    document.removeEventListener('visibilitychange', sync);
    window.removeEventListener('pointermove', onPointer);
    for (const p of [snow, dust]) {
      p.geometry.dispose();
      p.material.dispose();
    }
    envGeo.dispose();
    envMat.dispose();
    texture.dispose();
    renderer.dispose();
    canvas.remove();
  };
}
