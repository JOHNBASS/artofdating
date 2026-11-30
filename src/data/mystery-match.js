// 劇本殺《沒寄出的信》的角色問卷：玩家回答幾題，找出最適合自己演的角色，結果傳給主辦人參考。
// 配對看的是「演起來自不自在」：說話方式、生氣的樣子、怎麼感覺被在乎、喜歡安定還是出發、想演多少戲。
// 不看感情裡的傷口，也不放任何劇情和秘密（這個檔案是公開的）。
//
// 每個選項的 to：給哪些角色幾分；why：結果頁「為什麼是他」會列出來的那句話（用「你」來說）。

export const matchMeta = {
  title: '你適合演誰？',
  subtitle: '《沒寄出的信》角色問卷',
  intro: '先選男生或女生，再回答 8 個問題，2 分鐘。看看同性別的三個角色裡，誰演起來最像你、最自在。結果會傳給主辦人，分角色時參考。',
  note: '這不是心理測驗，也沒有好壞。台詞都寫好了，演誰都可以照唸就好。',
};

// 第 0 題：你是男生還是女生。這個劇本不反串，角色依本人的性別分配，只在同性別的三個角色裡配對
export const genderQuestion = {
  q: '你是男生還是女生？',
  hint: '角色依你本人的性別分配，不反串。男生從三個男生角色裡配，女生從三個女生角色裡配。',
  options: [
    { id: '男', label: '男生' },
    { id: '女', label: '女生' },
  ],
};

export const matchQuestions = [
  {
    q: '聚會的時候，你通常是？',
    options: [
      { label: '帶氣氛、找話題的人', to: { aliang: 2, xiaoqing: 1 }, why: '你是聚會裡帶氣氛的人' },
      { label: '默默幫大家倒水、收東西的人', to: { ashan: 2, anan: 1 }, why: '你習慣默默把事情做好' },
      { label: '在旁邊觀察，記得誰說了什麼', to: { amu: 2, feifei: 1 }, why: '你會安靜觀察、記住細節' },
      { label: '跟最熟的一兩個人聊很深', to: { anan: 2, amu: 1 }, why: '你喜歡跟少數人聊得很深' },
    ],
  },
  {
    q: '心裡想到一件事，你通常會？',
    options: [
      { label: '邊說邊想，說出來才知道自己在想什麼', to: { xiaoqing: 2, aliang: 1 }, why: '你是邊說邊想的人' },
      { label: '想清楚了才開口', to: { amu: 2, ashan: 1 }, why: '你想清楚才開口' },
      { label: '直接說，不喜歡拐彎抹角', to: { feifei: 2, aliang: 1 }, why: '你有話直說' },
      { label: '先看看大家的反應，再委婉地說', to: { anan: 3 }, why: '你說話習慣委婉' },
    ],
  },
  {
    q: '生氣的時候，你比較像？',
    options: [
      { label: '火山：馬上爆出來，事後常常後悔', to: { aliang: 2, xiaoqing: 1 }, why: '你生氣的時候像火山' },
      { label: '一陣風：來得快去得快，說完就沒事', to: { feifei: 2, xiaoqing: 1 }, why: '你的脾氣來得快、去得也快' },
      { label: '冰山：表面平靜，心裡先凍起來', to: { ashan: 2, anan: 1 }, why: '你生氣的時候像冰山' },
      { label: '先離開現場，等自己冷靜', to: { amu: 2, anan: 1 }, why: '你需要先離開、冷靜一下' },
    ],
  },
  {
    q: '什麼時候，你最覺得被在乎？',
    options: [
      { label: '有人跟你說「謝謝你」「有你真好」', to: { xiaoqing: 3 }, why: '一句肯定的話，對你很重要' },
      { label: '有人默默幫你把事情做好', to: { ashan: 3 }, why: '你從行動裡感覺到在乎' },
      { label: '有人放下手機，專心陪你一整個下午', to: { anan: 2, amu: 2 }, why: '專心的陪伴，是你最在意的' },
      { label: '有人送你一個「他想到你」的小東西', to: { feifei: 3 }, why: '「他想到我」的小禮物，最打動你' },
      { label: '一個擁抱、拍拍肩、擊個掌', to: { aliang: 3 }, why: '拍拍肩、一個擁抱，最讓你安心' },
    ],
  },
  {
    q: '一個沒有安排的週末，你最想？',
    options: [
      { label: '臨時訂機票，去一個沒去過的地方', to: { feifei: 2, aliang: 1 }, why: '你喜歡出發，去沒去過的地方' },
      { label: '約一群朋友，把行程排滿', to: { aliang: 2, xiaoqing: 1 }, why: '你喜歡熱熱鬧鬧' },
      { label: '去常去的那間店，點一樣的東西', to: { ashan: 2, amu: 1 }, why: '熟悉的地方讓你安心' },
      { label: '在家整理、烤點心，等朋友來', to: { anan: 2, xiaoqing: 1 }, why: '你喜歡把家裡弄好，等朋友來' },
    ],
  },
  {
    q: '朋友最常說你？',
    options: [
      { label: '「你好會帶氣氛」', to: { aliang: 2, xiaoqing: 1 }, why: '朋友說你很會帶氣氛' },
      { label: '「你好細心」', to: { amu: 2, anan: 1 }, why: '朋友說你很細心' },
      { label: '「你好直接」', to: { feifei: 2 }, why: '朋友說你很直接' },
      { label: '「你好可靠」', to: { ashan: 2, amu: 1 }, why: '朋友說你很可靠' },
      { label: '「你好會照顧人」', to: { anan: 2, xiaoqing: 1 }, why: '朋友說你很會照顧人' },
      { label: '「你笑聲好大」', to: { xiaoqing: 2 }, why: '朋友說你笑聲很大' },
    ],
  },
  {
    q: '拍團體照的時候，你通常在哪裡？',
    options: [
      { label: '正中間，喊「一、二、三」的人', to: { aliang: 2 }, why: '拍照時你站中間、喊口令' },
      { label: '拿著相機，拍別人的人', to: { feifei: 2 }, why: '你常常是拿相機的那個人' },
      { label: '最旁邊，半個人在畫面外', to: { ashan: 2 }, why: '拍照時你習慣站最旁邊' },
      { label: '前排比 YA，笑得最大聲', to: { xiaoqing: 2 }, why: '拍照時你在前排笑最大聲' },
      { label: '規規矩矩站好，表情認真', to: { amu: 2, anan: 1 }, why: '拍照時你規規矩矩站好' },
    ],
  },
  {
    q: '今天這場戲，你希望自己的角色？',
    options: [
      { label: '台詞多一點，站在舞台中間', to: { xiaoqing: 2, aliang: 2 }, why: '你想演台詞多、站中間的角色' },
      { label: '藏著一個秘密，要不要說出來由我決定', to: { anan: 2, feifei: 1 }, why: '你想演一個藏著秘密的角色' },
      { label: '話不多，但很關鍵', to: { ashan: 2, amu: 2 }, why: '你想演話不多、但很關鍵的角色' },
      { label: '負責找線索、看穿別人', to: { feifei: 2, amu: 1 }, why: '你想負責找線索、看穿別人' },
    ],
  },
];

// 算分：answers 是每一題選的選項序號；allowed 是可以演的角色 id。回傳照分數排好的 [{ id, score, why[] }]
export function rankRoles(answers, allowed) {
  const score = Object.fromEntries(allowed.map((id) => [id, { id, score: 0, why: [] }]));
  answers.forEach((pick, qi) => {
    const o = matchQuestions[qi]?.options[pick];
    if (!o) return;
    for (const [id, pts] of Object.entries(o.to)) {
      if (!score[id]) continue;
      score[id].score += pts;
      if (pts >= 2) score[id].why.push(o.why);
    }
  });
  // 同分時：先比「很符合」（一題拿 2 分以上）的題數；還是同分，就用這份答案決定一個固定的順序，
  // 不會每次都讓排在前面的角色贏
  const seed = answers.reduce((h, a, i) => (h * 31 + (a + 1) * (i + 7)) % 9973, 17);
  const tie = (id) => (seed * (allowed.indexOf(id) + 3)) % 97;
  return allowed
    .map((id) => score[id])
    .sort((a, b) => b.score - a.score || b.why.length - a.why.length || tie(a.id) - tie(b.id));
}
