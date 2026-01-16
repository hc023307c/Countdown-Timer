// music_db.js
// ===== 音樂 JS DB =====
// 之後要新增 / 改音樂，只要改這裡，不用動 HTML / app.js

// 音檔所在目錄（如果你改資料夾名稱，在這裡改即可）
const MUSIC_BASE_PATH = "sounds/";

// 音樂清單
// id: 程式內用的識別
// file: 對應 wav 檔名
// label: 給畫面選單顯示的名稱
const MUSIC_TRACKS = [
  {
    id: "soft_chime_1",
    file: "soft_chime_1.wav",
    label: "柔和鈴聲 1"
  },
  {
    id: "soft_chime_2",
    file: "soft_chime_2.wav",
    label: "柔和鈴聲 2"
  },
  {
    id: "soft_piano_like_1",
    file: "soft_piano_like_1.wav",
    label: "輕鋼琴和弦 1"
  },
  {
    id: "soft_piano_like_2",
    file: "soft_piano_like_2.wav",
    label: "輕鋼琴和弦 2"
  },
  {
    id: "ambient_pad_1",
    file: "ambient_pad_1.wav",
    label: "柔和氛圍 1"
  },
  {
    id: "ambient_pad_2",
    file: "ambient_pad_2.wav",
    label: "柔和氛圍 2"
  },
  {
    id: "loop_soft_low_1",
    file: "loop_soft_low_1.wav",
    label: "低頻柔和循環 1"
  },
  {
    id: "loop_soft_low_2",
    file: "loop_soft_low_2.wav",
    label: "低頻柔和循環 2"
  }
];

// 預設新增計時器時選的音樂（用 id 對應上面）
const DEFAULT_MUSIC_ID = "soft_piano_like_1";
