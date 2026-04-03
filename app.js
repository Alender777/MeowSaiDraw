(function () {
  const STORAGE_A = "lottery_catrace_names_a";
  const STORAGE_B = "lottery_catrace_names_b";

  const tabA = document.getElementById("tabA");
  const tabB = document.getElementById("tabB");
  const panelA = document.getElementById("panelA");
  const panelB = document.getElementById("panelB");
  const namesA = document.getElementById("namesA");
  const namesB = document.getElementById("namesB");
  const grid = document.getElementById("nameGrid");
  const gridLabel = document.getElementById("gridLabel");
  const drawBtn = document.getElementById("drawBtn");
  const resultBanner = document.getElementById("resultBanner");

  let activePool = "A";
  let drawing = false;

  function loadStorage() {
    try {
      namesA.value = localStorage.getItem(STORAGE_A) || "";
      namesB.value = localStorage.getItem(STORAGE_B) || "";
    } catch (_) {}
  }

  function saveAllPools() {
    try {
      localStorage.setItem(STORAGE_A, namesA.value);
      localStorage.setItem(STORAGE_B, namesB.value);
    } catch (_) {}
  }

  function parseNames(text) {
    return text
      .split(/\r?\n/)
      .map((s) => s.trim())
      .filter(Boolean);
  }

  function renderGrid() {
    saveAllPools();
    const text = activePool === "A" ? namesA.value : namesB.value;
    const list = parseNames(text);
    grid.innerHTML = "";
    resultBanner.classList.remove("show");
    resultBanner.textContent = "";

    list.forEach((name) => {
      const el = document.createElement("div");
      el.className = "cell";
      el.textContent = name;
      grid.appendChild(el);
    });

    gridLabel.textContent =
      activePool === "A" ? "目前顯示：A圖 名單" : "目前顯示：B圖 名單";
  }

  function setPool(pool) {
    activePool = pool;
    tabA.setAttribute("aria-pressed", pool === "A" ? "true" : "false");
    tabB.setAttribute("aria-pressed", pool === "B" ? "true" : "false");
    panelA.hidden = pool !== "A";
    panelB.hidden = pool !== "B";
    renderGrid();
  }

  tabA.addEventListener("click", () => {
    if (activePool !== "A") setPool("A");
  });
  tabB.addEventListener("click", () => {
    if (activePool !== "B") setPool("B");
  });

  namesA.addEventListener("input", () => {
    saveAllPools();
    if (activePool === "A") renderGrid();
  });
  namesB.addEventListener("input", () => {
    saveAllPools();
    if (activePool === "B") renderGrid();
  });

  function clearLit() {
    grid.querySelectorAll(".cell").forEach((c) => {
      c.classList.remove("lit", "winner");
    });
  }

  function sleep(ms) {
    return new Promise((r) => setTimeout(r, ms));
  }

  async function runDrawAnimation(winnerIndex, total) {
    const cells = () => Array.from(grid.querySelectorAll(".cell"));
    let step = 0;
    const maxSteps = 28 + Math.floor(Math.random() * 12);
    let delay = 45;

    while (step < maxSteps) {
      clearLit();
      let idx;
      if (step < maxSteps - 8) {
        idx = Math.floor(Math.random() * total);
      } else {
        const bias = (maxSteps - step) / 8;
        idx = Math.random() < bias ? winnerIndex : Math.floor(Math.random() * total);
      }
      const list = cells();
      if (list[idx]) list[idx].classList.add("lit");
      await sleep(delay);
      step++;
      delay = Math.min(220, delay + (step > maxSteps - 10 ? 18 : 6));
    }

    clearLit();
    const finalList = cells();
    if (finalList[winnerIndex]) {
      finalList[winnerIndex].classList.add("lit");
      await sleep(280);
      finalList[winnerIndex].classList.remove("lit");
      finalList[winnerIndex].classList.add("winner");
    }
  }

  drawBtn.addEventListener("click", async () => {
    if (drawing) return;
    const text = activePool === "A" ? namesA.value : namesB.value;
    const list = parseNames(text);
    if (list.length === 0) {
      resultBanner.textContent = "請先在名單裡至少輸入一位參加者。";
      resultBanner.classList.add("show");
      return;
    }

    drawing = true;
    drawBtn.disabled = true;
    resultBanner.classList.remove("show");
    clearLit();

    const winnerIndex = Math.floor(Math.random() * list.length);
    await runDrawAnimation(winnerIndex, list.length);

    const name = list[winnerIndex];
    const label = activePool === "A" ? "A圖" : "B圖";
    resultBanner.textContent = `🎉 ${label} 中獎：${name} 🎉`;
    resultBanner.classList.add("show");

    drawing = false;
    drawBtn.disabled = false;
  });

  loadStorage();
  renderGrid();
})();
