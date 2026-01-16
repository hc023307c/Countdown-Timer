// 簡易多組計時器
// 每個計時器各自倒數，時間到會嗶一聲＋顯示是哪一個計時器完成

(function () {
  const labelInput = document.getElementById("labelInput");
  const hoursSelect = document.getElementById("hoursSelect");
  const minutesSelect = document.getElementById("minutesSelect");
  const secondsSelect = document.getElementById("secondsSelect");
  const addTimerBtn = document.getElementById("addTimerBtn");
  const formError = document.getElementById("formError");

  const timersContainer = document.getElementById("timersContainer");
  const emptyHint = document.getElementById("emptyHint");
  const clearFinishedBtn = document.getElementById("clearFinishedBtn");

  const notificationBar = document.getElementById("notificationBar");
  const notificationText = document.getElementById("notificationText");

  let nextTimerId = 1;
  const timers = new Map(); // id -> timerData

  // 初始化下拉選單
  function populateSelects() {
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

    // 預設常用 0:05:00
    hoursSelect.value = 0;
    minutesSelect.value = 5;
    secondsSelect.value = 0;
  }

  populateSelects();

  // 播放簡單嗶聲（Web Audio）
  function playBeep() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "sine";
    osc.frequency.value = 880;
    osc.connect(gain);
    gain.connect(ctx.destination);

    const now = ctx.currentTime;
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(0.5, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);

    osc.start(now);
    osc.stop(now + 0.7);

    osc.onended = () => ctx.close();
  }

  // 顯示提醒文字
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

  // 秒數轉文字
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
    if (timers.size === 0) {
      emptyHint.style.display = "block";
    } else {
      emptyHint.style.display = "none";
    }
  }

  // 建立一個計時器卡片
  function createTimer(label, totalSeconds) {
    const id = nextTimerId++;
    const timerData = {
      id,
      label,
      totalSeconds,
      remainingSeconds: totalSeconds,
      status: "paused", // running | paused | finished
      intervalId: null,
      elements: {}
    };

    // DOM 結構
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

    const deleteBtn = document.createElement("button");
    deleteBtn.className = "timer-btn danger";
    deleteBtn.textContent = "刪除";

    controls.appendChild(startPauseBtn);
    controls.appendChild(resetBtn);
    controls.appendChild(deleteBtn);

    body.appendChild(remainingEl);
    body.appendChild(controls);

    card.appendChild(header);
    card.appendChild(body);

    timersContainer.appendChild(card);

    // 儲存元素
    timerData.elements = {
      card,
      statusEl,
      remainingEl,
      startPauseBtn
    };

    timers.set(id, timerData);
    updateEmptyHint();

    // 綁定事件
    startPauseBtn.addEventListener("click", () => toggleTimer(id));
    resetBtn.addEventListener("click", () => resetTimer(id));
    deleteBtn.addEventListener("click", () => deleteTimer(id));
  }

  // 開始或暫停計時器
  function toggleTimer(id) {
    const timer = timers.get(id);
    if (!timer || timer.status === "finished") return;

    if (timer.status === "running") {
      // 變成暫停
      clearInterval(timer.intervalId);
      timer.intervalId = null;
      timer.status = "paused";
      timer.elements.statusEl.textContent = "已暫停";
      timer.elements.statusEl.className = "timer-status paused";
      timer.elements.startPauseBtn.textContent = "開始";
      return;
    }

    // 從暫停 → 開始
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

        playBeep();
        const labelText = timer.label || "未命名計時器";
        showNotification(`「${labelText}」的時間到了！`);
        alert(`「${labelText}」時間到了！`);

        return;
      }

      timer.elements.remainingEl.textContent = formatTime(
        timer.remainingSeconds
      );
    }, 1000);
  }

  // 重設
  function resetTimer(id) {
    const timer = timers.get(id);
    if (!timer) return;

    if (timer.intervalId) {
      clearInterval(timer.intervalId);
      timer.intervalId = null;
    }

    timer.remainingSeconds = timer.totalSeconds;
    timer.status = "paused";
    timer.elements.remainingEl.textContent = formatTime(timer.totalSeconds);
    timer.elements.statusEl.textContent = "已暫停";
    timer.elements.statusEl.className = "timer-status paused";
    timer.elements.startPauseBtn.textContent = "開始";
    timer.elements.card.classList.remove("finished");
  }

  // 刪除計時器
  function deleteTimer(id) {
    const timer = timers.get(id);
    if (!timer) return;

    if (timer.intervalId) {
      clearInterval(timer.intervalId);
    }

    timer.elements.card.remove();
    timers.delete(id);
    updateEmptyHint();
  }

  // 清除已經 finished 的計時器
  clearFinishedBtn.addEventListener("click", () => {
    const toDelete = [];
    timers.forEach((timer, id) => {
      if (timer.status === "finished") {
        toDelete.push(id);
      }
    });
    toDelete.forEach(deleteTimer);
  });

  // 新增計時器按鈕
  addTimerBtn.addEventListener("click", () => {
    formError.textContent = "";

    const label = labelInput.value.trim();
    const h = parseInt(hoursSelect.value, 10) || 0;
    const m = parseInt(minutesSelect.value, 10) || 0;
    const s = parseInt(secondsSelect.value, 10) || 0;

    const totalSeconds = h * 3600 + m * 60 + s;

    if (totalSeconds <= 0) {
      formError.textContent = "請設定大於 0 秒的時間。";
      return;
    }

    createTimer(label, totalSeconds);

    // 為了上課方便，保留時間設定，只清空文字說明
    labelInput.value = "";
  });
})();
