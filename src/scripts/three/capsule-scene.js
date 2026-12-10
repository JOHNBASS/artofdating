// 玩家頁：輸入第二、三幕密碼成功的那一刻，播一段 3D 的「打開時光膠囊」：
// 密碼鎖彈開 → 鐵盒蓋子掀開、裡面透出暖光 → 一封空白的信升起來 → 淡出，下面就是剛解開的那一幕。
// 大約 3 秒，只播一次；點一下畫面、按「跳過」或 Esc 就直接結束。回傳 Promise，播完才 resolve。
import {
  WebGLRenderer,
  Scene,
  PerspectiveCamera,
  BoxGeometry,
  TorusGeometry,
  PlaneGeometry,
  MeshStandardMaterial,
  MeshBasicMaterial,
  Mesh,
  Group,
  HemisphereLight,
  DirectionalLight,
  PointLight,
  DoubleSide,
  AdditiveBlending,
  CanvasTexture,
  SRGBColorSpace,
  MathUtils,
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

const DURATION = 3.2;
const ease = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : 1 - Math.pow(1 - t, 3));
const easeInOut = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
// 把整段時間切成幾個小段：phase(t, 開始, 結束) → 0..1
const phase = (t, a, b) => MathUtils.clamp((t - a) / (b - a), 0, 1);

// 圓形漸層貼圖：盒子裡透出的光、盒子底下柔邊的影子都用它
function radialTexture(stops) {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (const [at, color] of stops) r.addColorStop(at, color);
  g.fillStyle = r;
  g.fillRect(0, 0, 128, 128);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}

export function playCapsule({ label = '' } = {}) {
  return new Promise((resolve) => {
    let renderer;
    try {
      renderer = new WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      resolve();
      return;
    }

    // 外層：蓋住整個畫面的深色幕，canvas、標題、跳過按鈕都在裡面
    const overlay = document.createElement('div');
    overlay.className = 'mx-capsule';
    overlay.setAttribute('role', 'presentation');
    overlay.innerHTML = `
      <p class="mx-capsule__label"></p>
      <button type="button" class="mx-capsule__skip">跳過</button>`;
    overlay.querySelector('.mx-capsule__label').textContent = label;
    overlay.prepend(renderer.domElement);
    document.body.append(overlay);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const scene = new Scene();
    const camera = new PerspectiveCamera(38, 1, 0.1, 50);

    scene.add(new HemisphereLight('#fff1e0', '#2b2024', 1.1));
    const key = new DirectionalLight('#ffe2c0', 2.2);
    key.position.set(3, 5, 4);
    scene.add(key);
    const inner = new PointLight('#ffb36b', 0, 6, 1.6);
    inner.position.set(0, 0.35, 0);
    scene.add(inner);

    // 鐵盒：有點鏽的舊鐵皮色
    const tin = new MeshStandardMaterial({ color: '#8a7766', metalness: 0.55, roughness: 0.5 });
    const tinDark = new MeshStandardMaterial({ color: '#3a2c25', metalness: 0.2, roughness: 0.9 });
    const W = 2.2;
    const D = 1.5;
    const H = 0.9;
    const box = new Group();
    const parts = [];
    const add = (geo, mat, x, y, z, parent = box) => {
      const m = new Mesh(geo, mat);
      m.position.set(x, y, z);
      parent.add(m);
      parts.push(geo);
      return m;
    };
    const t = 0.06;
    add(new BoxGeometry(W, t, D), tinDark, 0, -H / 2, 0); // 底
    add(new BoxGeometry(W, H, t), tin, 0, 0, D / 2 - t / 2); // 前
    add(new BoxGeometry(W, H, t), tin, 0, 0, -D / 2 + t / 2); // 後
    add(new BoxGeometry(t, H, D), tin, -W / 2 + t / 2, 0, 0); // 左
    add(new BoxGeometry(t, H, D), tin, W / 2 - t / 2, 0, 0); // 右
    add(new BoxGeometry(W - 2 * t, 0.02, D - 2 * t), tinDark, 0, -H / 2 + 0.05, 0); // 內襯

    // 蓋子：轉軸在後緣
    const lidPivot = new Group();
    lidPivot.position.set(0, H / 2, -D / 2);
    box.add(lidPivot);
    add(new BoxGeometry(W + 0.08, 0.1, D + 0.08), tin, 0, 0.05, D / 2, lidPivot);
    add(new BoxGeometry(W + 0.08, 0.22, 0.04), tin, 0, -0.06, D + 0.04, lidPivot); // 蓋子前緣

    // 密碼鎖：掛在正面
    const brass = new MeshStandardMaterial({ color: '#b08a4a', metalness: 0.8, roughness: 0.35 });
    const lock = new Group();
    lock.position.set(0, H / 2 - 0.12, D / 2 + 0.08);
    box.add(lock);
    add(new BoxGeometry(0.34, 0.3, 0.14), brass, 0, -0.12, 0, lock);
    const shackle = add(new TorusGeometry(0.11, 0.025, 8, 24, Math.PI), brass, 0, 0.03, 0, lock);

    // 盒子裡的光
    const glowTex = radialTexture([[0, 'rgba(255,214,150,1)'], [0.35, 'rgba(255,180,110,0.45)'], [1, 'rgba(255,160,90,0)']]);
    const shadowTex = radialTexture([[0, 'rgba(0,0,0,0.75)'], [0.55, 'rgba(0,0,0,0.35)'], [1, 'rgba(0,0,0,0)']]);
    const glowMat = new MeshBasicMaterial({ map: glowTex, transparent: true, opacity: 0, blending: AdditiveBlending, depthWrite: false });
    const glow = new Mesh(new PlaneGeometry(4.5, 4.5), glowMat);
    parts.push(glow.geometry);
    glow.position.set(0, 0.6, 0);
    scene.add(glow);
    const floorMat = new MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false });
    const shadow = new Mesh(new PlaneGeometry(4.2, 4.2), floorMat);
    parts.push(shadow.geometry);
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = -H / 2 - 0.01;
    shadow.scale.set(1, 0.65, 1);
    box.add(shadow);

    // 升起來的信
    const { texture: envTex, aspect } = envelopeTexture();
    const envMat = new MeshBasicMaterial({ map: envTex, side: DoubleSide, transparent: true, opacity: 0 });
    const letter = new Mesh(new PlaneGeometry(aspect * 0.9, 0.9), envMat);
    parts.push(letter.geometry);
    letter.position.set(0, -0.1, 0);
    letter.rotation.x = -Math.PI / 2;
    scene.add(letter);

    box.rotation.y = -0.45;
    scene.add(box);

    const resize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      // 鏡頭的視角是上下的；直的手機螢幕左右比較窄，照寬度算要退多遠，盒子（含掀開的蓋子）才放得進
      const halfW = 1.75;
      const fitWidth = halfW / (Math.tan(MathUtils.degToRad(camera.fov / 2)) * camera.aspect) + 0.8;
      const far = Math.max(6.2, fitWidth);
      camera.userData.far = far;
      camera.updateProjectionMatrix();
    };
    resize();
    window.addEventListener('resize', resize);

    let done = false;
    const clock = ticker();
    let time = 0;
    const finish = () => {
      if (done) return;
      done = true;
      overlay.classList.add('is-out');
      setTimeout(cleanup, 420);
    };
    const cleanup = () => {
      renderer.setAnimationLoop(null);
      window.removeEventListener('resize', resize);
      window.removeEventListener('keydown', onKey);
      for (const g of parts) g.dispose();
      for (const m of [tin, tinDark, brass, glowMat, floorMat, envMat]) m.dispose();
      glowTex.dispose();
      shadowTex.dispose();
      envTex.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      overlay.remove();
      document.body.style.overflow = prevOverflow;
      resolve();
    };
    const onKey = (e) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') finish();
    };
    window.addEventListener('keydown', onKey);
    overlay.addEventListener('click', finish);
    const skip = overlay.querySelector('.mx-capsule__skip');
    skip.focus({ preventScroll: true });

    renderer.setAnimationLoop(() => {
      time += clock.delta();
      const far = camera.userData.far;

      // 0.0–0.6 盒子出現、鏡頭慢慢推近
      const enter = ease(phase(time, 0, 0.6));
      box.position.y = MathUtils.lerp(-0.4, 0, enter);
      box.rotation.y = MathUtils.lerp(-0.75, -0.3, easeInOut(phase(time, 0, 2.4)));
      camera.position.set(0, MathUtils.lerp(2.4, 2.0, enter), MathUtils.lerp(far + 1.2, far, ease(phase(time, 0, 1.6))));
      camera.lookAt(0, 0.15, 0);

      // 0.55–1.0 鎖彈開、掉下去
      const pop = phase(time, 0.55, 0.75);
      shackle.position.y = 0.03 + ease(pop) * 0.12;
      const drop = phase(time, 0.8, 1.25);
      lock.position.y = H / 2 - 0.12 - drop * drop * 1.4;
      lock.rotation.z = drop * 0.9;
      lock.visible = drop < 1;

      // 1.0–1.9 蓋子掀開，光變亮
      const open = easeInOut(phase(time, 1.0, 1.9));
      lidPivot.rotation.x = -open * 1.95;
      inner.intensity = open * 14;
      glowMat.opacity = open * 0.9;
      glow.lookAt(camera.position);

      // 1.6–2.8 信從盒子裡升起來、轉向你
      const rise = ease(phase(time, 1.6, 2.8));
      envMat.opacity = Math.min(1, phase(time, 1.6, 1.9) * 1.2);
      letter.position.y = MathUtils.lerp(-0.1, 1.55, rise);
      letter.position.z = MathUtils.lerp(0, 0.6, rise);
      letter.rotation.x = MathUtils.lerp(-Math.PI / 2, -0.25, rise);
      letter.rotation.z = Math.sin(time * 2.2) * 0.04 * rise;
      letter.scale.setScalar(MathUtils.lerp(0.85, 1.25, rise));

      renderer.render(scene, camera);
      if (time > DURATION) finish();
    });

    requestAnimationFrame(() => overlay.classList.add('is-on'));
  });
}
