// 劇本殺的即時連線（Firebase 專案 artofdating-live，Realtime Database 在新加坡）。
// 這裡只放資料庫網址，本來就是公開的；誰能讀寫由 database.rules.json 決定。
// 改成空字串，就會關掉「輪到你了」「猜，還是問？」「約私聊」這些連線功能，遊戲照常進行。
export const liveDb = 'https://artofdating-live-default-rtdb.asia-southeast1.firebasedatabase.app';
