// 劇本殺加密：npm run seal
//
// 讀 private/沒寄出的信/（不進 git）裡的劇本、DM 稿、密碼，
// 加密後寫到 src/data/mystery-sealed.json。這個輸出檔可以公開上傳，沒有密碼看不到內容。
//
//   roles/<角色 id>.md   每個角色的劇本，用「## 第一幕／## 第二幕／## 第三幕」分幕；
//                        每一幕用 {{斷點:提示}} 切段，玩家讀到斷點先停，互動完按「繼續讀」
//   dm.mjs               老闆（梅姐）台詞、線索卡、信、沒傳出去的訊息、選擇與結局、真相、行前準備、每一段的 BGM
//   passwords.json       DM 密碼、角色代碼、第二三幕密碼
import { readFile, writeFile, access } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { seal, actKey, ITERATIONS } from '../src/scripts/mystery/crypto.js';
import { toHostTokens } from '../src/scripts/mystery/host.js';
import { mystery } from '../src/data/mystery.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dir = path.join(root, 'private', '沒寄出的信');
const out = path.join(root, 'src', 'data', 'mystery-sealed.json');

const problems = [];
const check = (ok, msg) => ok || problems.push(msg);

try {
  await access(dir);
} catch {
  console.error(`找不到劇本資料夾：${dir}\n劇本只存在原作者的電腦上（private/ 不進 git）。`);
  process.exit(1);
}

// ---------- 簡單的 Markdown → HTML ----------
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const inline = (s) =>
  esc(String(s))
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/~~(.+?)~~/g, '<del>$1</del>');

function md(text) {
  const lines = String(text).replace(/\r/g, '').split('\n');
  const html = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) {
      i++;
      continue;
    }
    let m;
    if ((m = line.match(/^(#{3,4})\s+(.*)$/))) {
      const h = m[1].length;
      html.push(`<h${h}>${inline(m[2])}</h${h}>`);
      i++;
    } else if (/^---+\s*$/.test(line)) {
      html.push('<hr />');
      i++;
    } else if (/^>/.test(line)) {
      const inner = [];
      while (i < lines.length && /^>/.test(lines[i])) inner.push(lines[i++].replace(/^>\s?/, ''));
      html.push(`<blockquote>${md(inner.join('\n'))}</blockquote>`);
    } else if (/^\s*[-*]\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) items.push(lines[i++].replace(/^\s*[-*]\s+/, ''));
      html.push(`<ul>${items.map((t) => `<li>${inline(t)}</li>`).join('')}</ul>`);
    } else if (/^\s*\d+\.\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) items.push(lines[i++].replace(/^\s*\d+\.\s+/, ''));
      html.push(`<ol>${items.map((t) => `<li>${inline(t)}</li>`).join('')}</ol>`);
    } else {
      const para = [];
      while (i < lines.length && lines[i].trim() && !/^(#{3,4}\s|>|\s*[-*]\s|\s*\d+\.\s|---)/.test(lines[i])) para.push(lines[i++]);
      html.push(`<p>${para.map(inline).join('<br />')}</p>`);
    }
  }
  return html.join('\n');
}

// ---------- 讀資料 ----------
const dm = await import(pathToFileURL(path.join(dir, 'dm.mjs')).href);
const passwords = JSON.parse(await readFile(path.join(dir, 'passwords.json'), 'utf8'));
const roleIds = mystery.roles.map((r) => r.id);

check(passwords.dm && passwords.dm.length >= 8, 'passwords.json 的 dm 密碼至少要 8 個字');
for (const id of roleIds) check(passwords.roles?.[id], `passwords.json 少了角色 ${id} 的代碼`);
check(passwords.acts?.['2'] && passwords.acts?.['3'], 'passwords.json 要有第二、三幕的密碼（acts.2、acts.3）');
const codes = Object.values(passwords.roles || {});
check(new Set(codes).size === codes.length, '每個角色的代碼要不一樣');

// 即時連線的房間碼：由 DM 密碼算出來（密碼不變，房間就不變），加密在每個角色的第一幕和 DM 資料裡
const room = createHash('sha256').update(`aod-room:${passwords.dm}`).digest('hex').slice(0, 32);

const clueById = Object.fromEntries(dm.clues.map((c) => [c.id, c]));
const taskById = Object.fromEntries((dm.tasks || []).map((t) => [t.id, t]));
const clueHtml = (c) =>
  `<div class="clue"><p class="clue-id">${esc(c.id)}</p><h4>${inline(c.title)}</h4>${md(c.text)}</div>`;
const letterHtml = (id) => `<blockquote class="letter">${md(dm.letters[id])}</blockquote>`;
// 手機裡那則沒傳出去的訊息（第二幕出現，第三幕「送出時刻」輪流坐到前面唸給大家聽）
const unsentHtml = (id) =>
  dm.unsent?.[id]
    ? `<div class="mx-unsent"><p class="to">給：${inline(dm.unsent[id].to)}</p><p class="msg">${inline(dm.unsent[id].text)}</p><p class="state">未傳送</p></div>`
    : '';
// 結局小劇場：每個選項是一顆按鈕，點了才出現那個選項的台詞（玩家頁的程式負責切換）
const choicesHtml = (id) =>
  (dm.choices[id] || [])
    .map(
      (g) => `<div class="mx-choice" data-group="${esc(g.id)}">
        <p class="choice-label">${inline(g.label)}</p>
        <div class="choices">${g.options
          .map(
            (o) =>
              `<button type="button" class="choice" data-pick="${esc(o.id)}" aria-pressed="false"><strong>${esc(o.id)}. ${inline(o.label)}</strong>${o.desc ? `<span>${inline(o.desc)}</span>` : ''}</button>`,
          )
          .join('')}</div>
        ${g.options.map((o) => `<div class="mx-perform" data-perform="${esc(o.id)}" hidden><p class="k">你的台詞（照唸，或用自己的話說）</p>${md(o.perform)}</div>`).join('')}
      </div>`,
    )
    .join('');

// 小劇場：台詞只寫在 dm.mjs，依角色產生；me 是這份劇本的角色，他的台詞用粗體、加底色
const roleNameById = Object.fromEntries(mystery.roles.map((r) => [r.id, r.name]));
const sceneHtml = (sid, me = null) => {
  const sc = dm.sceneScripts?.[sid];
  if (!sc) return '';
  // data-ln、data-who：小劇場同步（「輪到你了」）時，手機用來找到現在演到哪一句
  const lines = sc.lines
    .map(([who, text], i) => {
      if (!who) return `<p class="stage${text.startsWith('【') ? ' part' : ''}" data-ln="${i}" data-who="">${inline(text)}</p>`;
      const mine = who === me;
      // 【某某的內心】：替那個角色說出心裡的話
      const os = text.startsWith('【');
      const name = esc(roleNameById[who] || who) + (mine ? '（你）' : '');
      return `<p class="line${mine ? ' is-mine' : ''}${os ? ' is-os' : ''}" data-ln="${i}" data-who="${esc(who)}"><span class="who">${name}</span>${mine ? `<strong>${inline(text)}</strong>` : `<span>${inline(text)}</span>`}</p>`;
    })
    .join('');
  // 演完先討論：小劇場結束後，大家一起討論的題目（再往下一段）
  const talk = sc.talk?.prompts?.length
    ? `<div class="scene-talk"><p class="k">演完，大家先討論${sc.talk.min ? `（約 ${sc.talk.min} 分鐘）` : ''}</p><ul>${sc.talk.prompts.map((q) => `<li>${inline(q)}</li>`).join('')}</ul></div>`
    : '';
  return `<div class="scene" data-scene="${esc(sid)}"><p class="scene-when">${inline(sc.when)}</p><p class="scene-setup">${inline(sc.setup)}</p><div class="scene-lines">${lines}</div>${sc.end ? `<p class="scene-end">${inline(sc.end)}</p>` : ''}${talk}</div>`;
};
for (const [sid, sc] of Object.entries(dm.sceneScripts || {})) {
  const speakers = new Set(sc.lines.map(([w]) => w).filter(Boolean));
  for (const id of roleIds) check(speakers.has(id), `小劇場 ${sc.no}${sc.title} 裡，${roleNameById[id]} 沒有台詞`);
  for (const w of speakers) check(roleIds.includes(w), `小劇場 ${sc.title} 有不認得的角色 ${w}`);
  // 小劇場不用「內心的聲音」（使用者覺得太亂），心裡的話寫成演員自己的表情和停頓
  for (const [w, t] of sc.lines) check(!(w && /^【.+的內心】/.test(t)), `小劇場 ${sc.title} 有內心的聲音：${t.slice(0, 20)}…`);
}

// 劇本：## 第一幕 … ## 第三幕
const actNames = { 第一幕: 1, 第二幕: 2, 第三幕: 3 };
const scripts = {};
for (const id of roleIds) {
  // 老闆的稱呼先換成記號，網頁解密後再依設定換成梅姐或梅叔
  const src = toHostTokens(await readFile(path.join(dir, 'roles', `${id}.md`), 'utf8'));
  const acts = {};
  let cur = null;
  for (const line of src.replace(/\r/g, '').split('\n')) {
    const m = line.match(/^##\s+(.+?)\s*$/);
    if (m && !line.startsWith('###')) {
      cur = actNames[m[1]] || null;
      check(cur, `${id}.md 有不認得的分幕標題「${m[1]}」（要用 第一幕／第二幕／第三幕）`);
      if (cur) acts[cur] = [];
    } else if (cur) acts[cur].push(line);
  }
  scripts[id] = {};
  for (const n of [1, 2, 3]) {
    check(acts[n], `${id}.md 少了第${'一二三'[n - 1]}幕`);
    let html = md((acts[n] || []).join('\n'));
    html = html
      .replace(/<p>\{\{信\}\}<\/p>/g, () => letterHtml(id))
      .replace(/<p>\{\{訊息\}\}<\/p>/g, () => unsentHtml(id))
      .replace(/<p>\{\{選擇\}\}<\/p>/g, () => choicesHtml(id))
      // {{任務:r1}}：這個角色在這一輪（或這段小劇場演完之後）要做的事
      .replace(/<p>\{\{任務:(\w+)\}\}<\/p>/g, (_, tid) => {
        const items = taskById[tid]?.roles?.[id];
        check(items?.length, `${id}.md 用到不存在的任務 ${tid}（或 dm.mjs 的 tasks 少了 ${id}）`);
        return items?.length ? `<ol class="mx-tasks">${items.map((t) => `<li>${inline(t)}</li>`).join('')}</ol>` : '';
      })
      .replace(/<p>\{\{小劇場:(\w+)\}\}<\/p>/g, (_, sid) => {
        check(dm.sceneScripts?.[sid], `${id}.md 用到不存在的小劇場 ${sid}`);
        return sceneHtml(sid, id);
      })
      .replace(/<p>\{\{線索:(\w+)\}\}<\/p>/g, (_, cid) => {
        check(clueById[cid], `${id}.md 用到不存在的線索 ${cid}`);
        return clueById[cid] ? clueHtml(clueById[cid]) : '';
      });
    // 斷點：{{斷點:提示文字}}（單獨一行）。讀到這裡先停，大家一起互動完、梅姐說「請繼續回憶」，玩家按按鈕才看到下一段
    const pieces = html.split(/<p>\{\{斷點:(.+?)\}\}<\/p>/);
    if (pieces.length > 1) {
      let out = `<div class="mx-chunk" data-chunk="0">${pieces[0]}</div>`;
      for (let i = 1; i < pieces.length; i += 2) {
        const k = (i + 1) / 2;
        out += `<div class="mx-break" data-break="${k}"><p class="k">停在這裡</p><p>${pieces[i]}</p><button type="button" class="btn-primary" data-continue="${k}">我做完了，繼續讀</button></div><div class="mx-chunk" data-chunk="${k}" hidden>${pieces[i + 1]}</div>`;
      }
      html = out;
    }
    check(pieces.length > 1, `${id}.md 第 ${n} 幕沒有斷點（{{斷點:⋯}}）`);
    check(!/\{\{(?!HOST)/.test(html), `${id}.md 第 ${n} 幕有沒換掉的 {{⋯}}（要單獨一行）`);
    scripts[id][n] = toHostTokens(html);
  }
  for (const sid of Object.keys(dm.sceneScripts || {})) check(src.includes(`{{小劇場:${sid}}}`), `${id}.md 少了小劇場 ${sid}`);
  for (const t of dm.tasks || []) check(src.includes(`{{任務:${t.id}}}`), `${id}.md 少了任務 ${t.id}（${t.title}）`);
  check(dm.letters[id], `dm.mjs 的 letters 少了 ${id}`);
  check(dm.unsent?.[id]?.text, `dm.mjs 的 unsent 少了 ${id}`);
  check(src.includes('{{訊息}}'), `${id}.md 少了 {{訊息}}（手機裡那則沒傳出去的訊息）`);
  check(dm.choices[id]?.length, `dm.mjs 的 choices 少了 ${id}`);
}

// DM 稿：流程 id 要和公開資料一致
for (const p of mystery.phases) check(dm.phases[p.id], `dm.mjs 的 phases 少了「${p.title}」（${p.id}）`);
for (const id of roleIds) for (const g of dm.choices[id] || []) for (const o of g.options) check(o.perform, `${id} 的選項 ${o.id} 少了 perform（結局台詞）`);
check(dm.endingOrder.length === roleIds.length && roleIds.every((id) => dm.endingOrder.includes(id)), 'endingOrder 要剛好列出六個角色');
check(dm.reunionOrder?.length === roleIds.length && roleIds.every((id) => dm.reunionOrder.includes(id)), 'reunionOrder 要剛好列出六個角色');
check(dm.sendOrder?.length === roleIds.length && roleIds.every((id) => dm.sendOrder.includes(id)), 'sendOrder（送出時刻點名的順序）要剛好列出六個角色');
for (const t of dm.tasks || []) {
  check(mystery.phases.some((p) => p.id === t.phase), `任務 ${t.id} 的 phase「${t.phase}」不是流程裡的段落`);
  for (const rid of roleIds) check(t.roles?.[rid]?.length, `任務 ${t.id}（${t.title}）少了 ${roleNameById[rid]}`);
}
check(dm.loveOrder?.length === roleIds.length && roleIds.every((id) => dm.loveOrder.includes(id)), 'loveOrder（十年後的感情近況輪流說的順序）要剛好列出六個角色');
// 小劇場同步會用標題找到「重逢的第一句話」和「結局小劇場」
for (const id of roleIds) {
  check(scripts[id][1]?.includes('<h3>重逢的第一句話</h3>'), `${id}.md 第一幕要有「### 重逢的第一句話」`);
  check(scripts[id][1]?.includes('<h3>十年後的感情近況</h3>'), `${id}.md 第一幕要有「### 十年後的感情近況」`);
  check(scripts[id][3]?.includes('<h3>送出時刻</h3>'), `${id}.md 第三幕要有「### 送出時刻」`);
  check(scripts[id][3]?.includes('<h3>結局小劇場</h3>'), `${id}.md 第三幕要有「### 結局小劇場」`);
}
check(dm.truths?.length && dm.epilogues?.length, 'dm.mjs 要有 truths（還原清單）和 epilogues（最後一句話）');

// BGM：每一段都要有音樂，曲目 key 要存在，網址要是 YouTube 影片
const ytUrl = /^https:\/\/www\.youtube\.com\/watch\?v=[\w-]{11}$/;
if (dm.bgm) {
  for (const [k, t] of Object.entries(dm.bgm.tracks)) check(t.title && ytUrl.test(t.url), `bgm.tracks.${k} 要有 title 和 YouTube 網址`);
  for (const p of mystery.phases) check(dm.bgm.cues[p.id]?.length, `bgm.cues 少了「${p.title}」（${p.id}）`);
  for (const [k, cues] of Object.entries(dm.bgm.cues)) {
    check(mystery.phases.some((p) => p.id === k), `bgm.cues.${k} 不是流程裡的段落`);
    for (const [when, key] of cues) check(!key || dm.bgm.tracks[key], `bgm.cues.${k}「${when}」用到不存在的曲目 ${key}`);
  }
  for (const s of dm.bgm.playlist || []) check(s.title && ytUrl.test(s.url), `社團歌單「${s.title}」要有 YouTube 網址`);
}

if (problems.length) {
  console.error('劇本有問題，沒有加密：\n- ' + problems.join('\n- '));
  process.exit(1);
}

const dmData = {
  npc: { ...dm.npc, facts: dm.npc.facts.map((f) => ({ topic: inline(f.topic), say: inline(f.say) })) },
  clues: dm.clues.map((c) => ({ id: c.id, title: inline(c.title), round: inline(c.round), holder: inline(c.holder), html: md(c.text) })),
  letters: Object.fromEntries(roleIds.map((id) => [id, md(dm.letters[id])])),
  unsent: Object.fromEntries(roleIds.map((id) => [id, { to: inline(dm.unsent[id].to), text: inline(dm.unsent[id].text) }])),
  prep: (dm.prep || []).map(inline),
  hostNote: md(dm.hostNote || ''),
  choices: Object.fromEntries(
    roleIds.map((id) => [
      id,
      dm.choices[id].map((g) => ({
        id: g.id,
        label: inline(g.label),
        options: g.options.map((o) => ({ id: o.id, label: inline(o.label), desc: inline(o.desc || ''), perform: md(o.perform) })),
      })),
    ]),
  ),
  endingOrder: dm.endingOrder,
  reunionOrder: dm.reunionOrder,
  sendOrder: dm.sendOrder,
  loveOrder: dm.loveOrder,
  tasks: (dm.tasks || []).map((t) => ({ id: t.id, phase: t.phase, title: inline(t.title), roles: Object.fromEntries(roleIds.map((rid) => [rid, (t.roles[rid] || []).map(inline)])) })),
  room,
  // 小劇場同步用：每一段的台詞（誰說、說什麼）
  sceneLines: Object.fromEntries(
    Object.entries(dm.sceneScripts || {}).map(([sid, sc]) => [
      sid,
      { no: inline(sc.no), title: inline(sc.title), round: inline(sc.round), lines: sc.lines.map(([who, text]) => ({ who, text: inline(text) })) },
    ]),
  ),
  scenes: dm.scenes.map((x) => ({ id: x.id || null, no: inline(x.no), title: inline(x.title), round: inline(x.round), cast: inline(x.cast), how: inline(x.how) })),
  sceneHtml: Object.fromEntries(Object.keys(dm.sceneScripts || {}).map((sid) => [sid, sceneHtml(sid)])),
  truths: dm.truths.map((t) => ({ id: t.id, text: inline(t.text), hint: inline(t.hint) })),
  epilogues: dm.epilogues.map((e) => ({ min: e.min, title: inline(e.title), text: inline(e.text) })),
  bgm: dm.bgm
    ? {
        tracks: Object.fromEntries(Object.entries(dm.bgm.tracks).map(([k, t]) => [k, { title: inline(t.title), len: inline(t.len || ''), url: t.url, cc: !!t.cc }])),
        cues: Object.fromEntries(Object.entries(dm.bgm.cues).map(([k, cues]) => [k, cues.map(([when, track, how]) => ({ when: inline(when), track: track || null, how: inline(how || '') }))])),
        playlist: (dm.bgm.playlist || []).map((s) => ({ title: inline(s.title), year: s.year, url: s.url })),
        tips: (dm.bgm.tips || []).map(inline),
      }
    : null,
  phases: Object.fromEntries(
    Object.entries(dm.phases).map(([k, p]) => [k, { say: (p.say || []).map(inline), do: (p.do || []).map(inline), tips: (p.tips || []).map(inline) }]),
  ),
  truth: { summary: inline(dm.truth.summary), timeline: dm.truth.timeline.map(([t, s]) => [inline(t), inline(s)]) },
  reveal: md(dm.reveal),
  questionCards: dm.questionCards.map(inline),
  observer: dm.observer.map(inline),
  appreciation: inline(dm.appreciation),
  scripts,
  passwords: { roles: passwords.roles, acts: passwords.acts },
};

// ---------- 加密 ----------
const sealed = { v: 1, iterations: ITERATIONS, sealedAt: new Date().toISOString().slice(0, 10), roles: {}, dm: null };
for (const id of roleIds) {
  sealed.roles[id] = {};
  for (const n of [1, 2, 3]) {
    const body = { role: id, act: n, html: scripts[id][n] };
    if (n === 1) body.room = room; // 第一幕解開就連得上
    sealed.roles[id][n] = await seal(body, actKey(passwords.roles[id], n, passwords.acts[n]));
  }
}
const dmSealed = JSON.parse(toHostTokens(JSON.stringify(dmData)));
check(!/\{\{(?!HOST)/.test(JSON.stringify(dmSealed)), 'dm.mjs 有不認得的 {{⋯}}（指老闆的「她」要寫成 {{她}}）');
if (problems.length) {
  console.error('DM 資料有問題，沒有加密：\n- ' + problems.join('\n- '));
  process.exit(1);
}
sealed.dm = await seal(dmSealed, actKey(passwords.dm, 1));

await writeFile(out, JSON.stringify(sealed) + '\n');
const kb = (JSON.stringify(sealed).length / 1024).toFixed(0);
console.log(`已加密 ${roleIds.length} 個角色 × 3 幕，和 DM 資料 → ${path.relative(root, out)}（${kb} KB）`);
console.log(`DM 密碼：${passwords.dm}　第二幕：${passwords.acts['2']}　第三幕：${passwords.acts['3']}`);
console.log('角色代碼：' + roleIds.map((id) => `${mystery.roles.find((r) => r.id === id).name} ${passwords.roles[id]}`).join('　'));
