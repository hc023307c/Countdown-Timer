// app.js
// 多組倒數計時器 + 可選音樂
// ✅ 每個計時器有自己的音樂（時間到後 loop 播放）
// ✅ 每個計時器都有「停止此計時器音樂」
// ✅ 上方「停止目前音樂」= 把所有計時器音樂一次全部關掉

(function () {
  const labelInput = document.getElementById("labelInput");
  const hoursSelect = document.getElementById("hoursSelect");
  const minutesSelect = document.getElementById("minutesSelect");
  const secondsSelect = document.getElementById("secondsSelect");
  const musicSelect = document.getElementById("musicSelect");
  const addTimerBtn = document.getElementById("addTimerBtn");
  const formError = document.getElementById("formError");

  const timersContainer = document.getElementById("timersContainer");
  const emptyHint = document.getElementById("emptyHint");
  const clearFinishedBtn = document.getElementById("clearFinishedBtn");
  const stopSoundBtn = document.getElementById("stopSoundBtn");

  const notificationBar = document.getElementById("notificationBar");
  const notificationText = document.getElementById("notificationText");

  let nextTimerId = 1;
  const timers = new Map(); // id -> timerData

  // ===== 工具：找某個 musicId 的 track =====
  function getTrackById(id) {
    return MUSIC_TRACKS.find((t) => t.id === id) || null;
  }

  // ===== 音樂播放控制：針對單一計時器 =====
  function stopTimerMusic(timer) {
    if (timer.audio) {
      timer.audio.pause();
      timer.audio.currentTime = 0;
      timer.audio = null;
    }
  }

  function playLoopMusicForTimer(timer) {
    stopTimerMusic(timer);

    const track = getTrackById(timer.musicId);
    if (!track) return;

    const src = MUSIC_BASE_PATH + track.file;
    const audio = new Audio(src);
    audio.loop = true;
    audio.volume = 0.7; // 可依教室狀況調整音量

    audio
      .play()
      .then(() => {
        timer.audio = audio;
      })
      .catch((err) => {
        console.warn("音樂播放失敗：", err);
      });
  }

  // ===== 全部靜音：把所有計時器的音樂都停掉 =====
  function stopAllTimerMusic() {
    timers.forEach((timer) => {
      stopTimerMusic(timer);
    });
  }

  // ===== 通知區 =====
  let notificationTimeout = null;

  function showNotification(message) {
    notificationText.textContent = message;
    notificationBar.classList.remove("hidden");

    if (notificationTimeout) {
      clearTimeout(notificationTimeout);
    }
    notificationTimeout = setTimeout(() => {
      notificationBar.classList.add("hidden");
    }, 8000);
  }

  // ===== 時間格式 =====
  function formatTime(totalSeconds) {
    const h = Math.floor(totalSeconds / 3600);
    const m = Math.floor((totalSeconds % 3600) / 60);
    const s = totalSeconds % 60;
    return (
      h.toString().padStart(2, "0") +
      ":" +
      m.toString().padStart(2, "0") +
      ":" +
      s.toString().padStart(2, "0")
    );
  }

  function updateEmptyHint() {
    emptyHint.style.display = timers.size === 0 ? "block" : "none";
  }

  // ===== 初始化時間下拉選單 =====
  function populateTimeSelects() {
    for (let h = 0; h <= 12; h++) {
      const opt = document.createElement("option");
      opt.value = h;
      opt.textContent = h.toString().padStart(2, "0");
      hoursSelect.appendChild(opt);
    }

    for (let m = 0; m < 60; m++) {
      const opt1 = document.createElement("option");
      const opt2 = document.createElement("option");
      opt1.value = opt2.value = m;
      opt1.textContent = opt2.textContent = m.toString().padStart(2, "0");
      minutesSelect.appendChild(opt1);
      secondsSelect.appendChild(opt2);
    }

    // 預設 0:05:00
    hoursSelect.value = 0;
    minutesSelect.value = 5;
    secondsSelect.value = 0;
  }

  // ===== 初始化音樂下拉選單 =====
  function populateMusicSelect() {
    musicSelect.innerHTML = "";

    MUSIC_TRACKS.forEach((track) => {
      const opt = document.createElement("option");
      opt.value = track.id;
      opt.textContent = track.label;
      musicSelect.appendChild(opt);
    });

    const defaultTrack = MUSIC_TRACKS.find(
      (t) => t.id === DEFAULT_MUSIC_ID
    );
    if (defaultTrack) {
      musicSelect.value = defaultTrack.id;
    }
  }

  populateTimeSelects();
  populateMusicSelect();

  // ===== 建立計時器卡片 =====
  function createTimer(label, totalSeconds, musicId) {
    const id = nextTimerId++;
    const timerData = {
      id,
      label,
      totalSeconds,
      remainingSeconds: totalSeconds,
      status: "paused", // running | paused | finished
      intervalId: null,
      musicId,
      audio: null, // ⭐ 每個計時器自己的 audio
      elements: {}
    };

    const card = document.createElement("div");
    card.className = "timer-card";
    card.dataset.timerId = id;

    const header = document.createElement("div");
    header.className = "timer-header";

    const labelEl = document.createElement("p");
    labelEl.className = "timer-label";
    labelEl.textContent = label || "未命名計時器";

    const statusEl = document.createElement("span");
    statusEl.className = "timer-status paused";
    statusEl.textContent = "已暫停";

    header.appendChild(labelEl);
    header.appendChild(statusEl);

    const body = document.createElement("div");
    body.className = "timer-body";

    const remainingEl = document.createElement("div");
    remainingEl.className = "timer-remaining";
    remainingEl.textContent = formatTime(totalSeconds);

    const controls = document.createElement("div");
    controls.className = "timer-controls";

    const startPauseBtn = document.createElement("button");
    startPauseBtn.className = "timer-btn";
    startPauseBtn.textContent = "開始";

    const resetBtn = document.createElement("button");
    resetBtn.className = "timer-btn";
    resetBtn.textContent = "重設";

    // ⭐ 新增：單一計時器自己的「停止音樂」
    const stopMusicBtn = document.createElement("button");
    stopMusicBtn.className = "timer-btn";
    stopMusicBtn.textContent = "停止此計時器音樂";

    const deleteBtn = document.createElement("button");
    deleteBtn.className = "timer-btn danger";
    deleteBtn.textContent = "刪除";

    controls.appendChild(startPauseBtn);
    controls.appendChild(resetBtn);
    controls.appendChild(stopMusicBtn);
    controls.appendChild(deleteBtn);

    body.appendChild(remainingEl);
    body.appendChild(controls);

    card.appendChild(header);
    card.appendChild(body);

    timersContainer.appendChild(card);

    timerData.elements = {
      card,
      statusEl,
      remainingEl,
      startPauseBtn,
      stopMusicBtn
    };

    timers.set(id, timerData);
    updateEmptyHint();

    // 綁定事件（記得用 timerData，而不是重查 map，避免事件順序問題）
    startPauseBtn.addEventListener("click", () => toggleTimer(timerData));
    resetBtn.addEventListener("click", () => resetTimer(timerData));
    stopMusicBtn.addEventListener("click", () => stopTimerMusic(timerData));
    deleteBtn.addEventListener("click", () => deleteTimer(timerData));
  }

  // ===== 開始/暫停（用 timer 物件，而不是 id） =====
  function toggleTimer(timer) {
    if (!timer || timer.status === "finished") return;

    if (timer.status === "running") {
      // -> 暫停
      clearInterval(timer.intervalId);
      timer.intervalId = null;
      timer.status = "paused";
      timer.elements.statusEl.textContent = "已暫停";
      timer.elements.statusEl.className = "timer-status paused";
      timer.elements.startPauseBtn.textContent = "開始";
      return;
    }

    // -> 開始
    timer.status = "running";
    timer.elements.statusEl.textContent = "計時中";
    timer.elements.statusEl.className = "timer-status running";
    timer.elements.startPauseBtn.textContent = "暫停";

    timer.intervalId = setInterval(() => {
      timer.remainingSeconds -= 1;
      if (timer.remainingSeconds <= 0) {
        timer.remainingSeconds = 0;
        timer.elements.remainingEl.textContent = formatTime(0);
        clearInterval(timer.intervalId);
        timer.intervalId = null;
        timer.status = "finished";

        timer.elements.statusEl.textContent = "已結束";
        timer.elements.statusEl.className = "timer-status finished";
        timer.elements.card.classList.add("finished");

        // ⭐ 時間到：播這個計時器自己選的音樂（loop 播放）
        playLoopMusicForTimer(timer);

        const labelText = timer.label || "未命名計時器";
        showNotification(`「${labelText}」的時間到了！`);

        return;
      }

      timer.elements.remainingEl.textContent = formatTime(
        timer.remainingSeconds
      );
    }, 1000);
  }

  // ===== 重設 =====
  function resetTimer(timer) {
    if (!timer) return;

    if (timer.intervalId) {
      clearInterval(timer.intervalId);
      timer.intervalId = null;
    }

    // 重設也順便把這個計時器的音樂關掉
    stopTimerMusic(timer);

    timer.remainingSeconds = timer.totalSeconds;
    timer.status = "paused";
    timer.elements.remainingEl.textContent = formatTime(timer.totalSeconds);
    timer.elements.statusEl.textContent = "已暫停";
    timer.elements.statusEl.className = "timer-status paused";
    timer.elements.startPauseBtn.textContent = "開始";
    timer.elements.card.classList.remove("finished");
  }

  // ===== 刪除 =====
  function deleteTimer(timer) {
    if (!timer) return;

    if (timer.intervalId) {
      clearInterval(timer.intervalId);
    }

    // 刪除時也順便把該計時器的音樂關掉
    stopTimerMusic(timer);

    timer.elements.card.remove();
    timers.delete(timer.id);
    updateEmptyHint();
  }

  // ===== 清除已結束 =====
  clearFinishedBtn.addEventListener("click", () => {
    const toDelete = [];
    timers.forEach((timer) => {
      if (timer.status === "finished") {
        toDelete.push(timer);
      }
    });
    toDelete.forEach((t) => deleteTimer(t));
  });

  // ===== 停止目前音樂（全部靜音） =====
  stopSoundBtn.addEventListener("click", () => {
    stopAllTimerMusic();
  });

  // ===== 新增計時器 =====
  addTimerBtn.addEventListener("click", () => {
    formError.textContent = "";

    const label = labelInput.value.trim();
    const h = parseInt(hoursSelect.value, 10) || 0;
    const m = parseInt(minutesSelect.value, 10) || 0;
    const s = parseInt(secondsSelect.value, 10) || 0;
    const totalSeconds = h * 3600 + m * 60 + s;

    const musicId = musicSelect.value || DEFAULT_MUSIC_ID;

    if (totalSeconds <= 0) {
      formError.textContent = "請設定大於 0 秒的時間。";
      return;
    }

    createTimer(label, totalSeconds, musicId);

    // 保留時間與音樂設定，只清空說明文字，方便連續新增
    labelInput.value = "";
  });
})();
