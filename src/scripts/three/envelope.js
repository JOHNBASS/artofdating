// 信封的貼圖：用 canvas 畫，不用另外載圖片。首頁的飄浮信封和玩家頁開膠囊的信封共用。
// 只畫「空白的信封」：沒有字、沒有收件人，跟首頁照片一樣不放任何線索。
import { CanvasTexture, SRGBColorSpace } from 'three';

export function envelopeTexture({ paper = '#f3ebe4', line = '#c9b8ab', seal = '#8e3b46' } = {}) {
  const w = 512;
  const h = 336;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d');

  // 紙：米白，邊緣稍微深一點，看起來像舊紙
  const grad = g.createRadialGradient(w / 2, h / 2, h * 0.2, w / 2, h / 2, w * 0.62);
  grad.addColorStop(0, paper);
  grad.addColorStop(1, '#e4d6c9');
  g.fillStyle = grad;
  g.fillRect(0, 0, w, h);

  // 封口的三角形和兩側的摺線
  g.strokeStyle = line;
  g.lineWidth = 3;
  g.lineJoin = 'round';
  g.beginPath();
  g.moveTo(6, 6);
  g.lineTo(w / 2, h * 0.56);
  g.lineTo(w - 6, 6);
  g.stroke();
  g.globalAlpha = 0.55;
  g.beginPath();
  g.moveTo(6, h - 6);
  g.lineTo(w * 0.42, h * 0.5);
  g.moveTo(w - 6, h - 6);
  g.lineTo(w * 0.58, h * 0.5);
  g.stroke();
  g.globalAlpha = 1;

  // 酒紅色的封蠟
  g.fillStyle = seal;
  g.beginPath();
  g.arc(w / 2, h * 0.56, 26, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = 'rgba(255,255,255,0.28)';
  g.lineWidth = 2;
  g.beginPath();
  g.arc(w / 2, h * 0.56, 17, 0, Math.PI * 2);
  g.stroke();

  // 細邊框
  g.strokeStyle = 'rgba(43,32,36,0.18)';
  g.lineWidth = 4;
  g.strokeRect(2, 2, w - 4, h - 4);

  const tex = new CanvasTexture(c);
  tex.colorSpace = SRGBColorSpace;
  tex.anisotropy = 4;
  return { texture: tex, aspect: w / h };
}
