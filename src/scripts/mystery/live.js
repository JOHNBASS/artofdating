// 劇本殺的即時連線：DM 控制台和六支玩家手機，透過 Firebase Realtime Database 同步。
// 用資料庫的 REST 介面和 Server-Sent Events（EventSource），不用裝 Firebase SDK。
//
// 房間：rooms/<32 碼房間碼>。房間碼由 DM 密碼算出來，加密在劇本裡，只有拿到劇本的人才知道。
// 資料庫規則在 database.rules.json（不能列出所有房間，欄位和長度都有限制）。
//
// 房間裡的資料：
//   phase            DM 現在在哪一段（流程 id，例如 round1）
//   cue              小劇場同步：{ kind: 'scene'|'turns', id, line, total, title, who, next, at }
//   guess            「猜，還是問？」：{ target, stage: 'open'|'shown', at }
//   guesses/<角色>   每個人的猜測 { text, at }
//   chats/<id>       約私聊 { from, to, msg, round, state: 'ask'|'yes'|'later', at }
//   online/<角色>    手機最後一次回報連線的時間

export const TS = { '.sv': 'timestamp' };
export const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

// 約私聊時可以選的一句話（不含劇情，可以公開）
export const chatAsks = ['想問你一件當年的事', '想跟你說一件事', '想聽聽你這十年過得怎樣', '想跟你對一下線索'];

// 把 path（例如 /guesses/amu）上的值換成 value；value 是 null 就刪掉
function setIn(root, path, value) {
  const keys = path.split('/').filter(Boolean);
  if (!keys.length) return value ?? {};
  const out = { ...(root || {}) };
  let cur = out;
  keys.forEach((k, i) => {
    if (i === keys.length - 1) {
      if (value === null) delete cur[k];
      else cur[k] = value;
    } else {
      cur[k] = { ...(cur[k] && typeof cur[k] === 'object' ? cur[k] : {}) };
      cur = cur[k];
    }
  });
  return out;
}

export function connectLive({ db, room, onData, onStatus = () => {} }) {
  const base = `${db.replace(/\/$/, '')}/rooms/${room}`;
  let data = {};
  let es = null;
  let closed = false;

  const open = () => {
    es = new EventSource(`${base}.json`);
    es.addEventListener('put', (e) => {
      const msg = JSON.parse(e.data);
      data = setIn(data, msg.path, msg.data);
      onData(data);
    });
    es.addEventListener('patch', (e) => {
      const msg = JSON.parse(e.data);
      for (const [k, v] of Object.entries(msg.data || {})) data = setIn(data, `${msg.path}/${k}`, v);
      onData(data);
    });
    es.addEventListener('cancel', () => onStatus('denied'));
    es.onopen = () => onStatus('on');
    es.onerror = () => onStatus(es.readyState === EventSource.CLOSED ? 'off' : 'retry');
  };
  open();

  // 手機鎖屏、切到別的 app 再回來，連線可能已經斷了：重新連
  const revive = () => {
    if (closed || document.hidden) return;
    if (!es || es.readyState === EventSource.CLOSED) {
      es?.close();
      open();
    }
  };
  document.addEventListener('visibilitychange', revive);
  window.addEventListener('online', revive);

  const req = async (method, path, body) => {
    try {
      const r = await fetch(`${base}${path ? `/${path}` : ''}.json`, {
        method,
        body: body === undefined ? undefined : JSON.stringify(body),
      });
      return r.ok;
    } catch {
      return false;
    }
  };

  return {
    set: (path, value) => req('PUT', path, value),
    update: (path, obj) => req('PATCH', path, obj),
    remove: (path) => req('DELETE', path),
    get data() {
      return data;
    },
    close() {
      closed = true;
      es?.close();
      document.removeEventListener('visibilitychange', revive);
      window.removeEventListener('online', revive);
    },
  };
}

// 手機最近 90 秒內有回報，就算在線上
export const isOnline = (t) => typeof t === 'number' && Date.now() - t < 90_000;
