/* ==== script.js ==== */
(() => {
  /* ---------- 常數 & 變數 ---------- */
  const STORAGE_KEY = 'score_records';
  const seatCountInp = document.getElementById('seatCount');
  const scoreCountInp = document.getElementById('scoreCount');
  const genBtn = document.getElementById('genBtn');
  const totalBtn = document.getElementById('totalBtn');
  const avgBtn = document.getElementById('avgBtn');
  const rankBtn = document.getElementById('rankBtn');
  const doneBtn = document.getElementById('doneBtn');
  const newRecordBtn = document.getElementById('newRecordBtn');
  const loadRecordBtn = document.getElementById('loadRecordBtn');
  const saveRecordBtn = document.getElementById('saveRecordBtn');
  const newRecordName = document.getElementById('newRecordName');
  const recordSelect = document.getElementById('recordSelect');
  const table = document.getElementById('scoreTable');
  let tbody = table.querySelector('tbody');
  let records = [];               // 讀自 localStorage 的所有紀錄
  let currentRecordId = null;     // 正在編輯的紀錄 ID

  /* ---------- 1. 讓 Enter 跳格 ---------- */
 
/**
* 把焦點從目前的儲存格移到同欄位的下一格。
* 若已是最後一列，則保持在原位（可自行改成搬到下一欄第一列）。
* @param {HTMLTableCellElement} cell 目前取得焦點的 td
*/
function moveFocusDown(cell) {
const colIdx = cell.cellIndex; // 目前的欄位編號
const row = cell.parentElement; // <tr>
const nextRow = row.nextElementSibling; // 下一列 <tr>

if (nextRow) {
const target = nextRow.cells[colIdx];
if (target && target.matches('td.editable')) {
target.focus();
// 把游標放在內容末端（方便直接輸入）
const range = document.createRange();
range.selectNodeContents(target);
range.collapse(false);
const sel = window.getSelection();
sel.removeAllRanges();
sel.addRange(range);
}
} else {
// 已是最後一列 → 這裡選擇「不移動」或自行搬到下一欄的第一列
// 若想改成「換欄」可以在此寫：
// const table = cell.closest('table');
// const totalCols = cell.parentElement.parentElement.rows[0].cells.length;
// if (colIdx < totalCols - 1) { /* 移到下一欄第一列 */ }
}
}

  // 委派方式：一次掛在 document 上，未來動態新增的 td 都會自動受到影響
  function enableEnterJump() {
    document.addEventListener('keydown', e => {
      if (e.key === 'Enter' && e.target.matches('td.editable')) {
        e.preventDefault();          // 防止換行
        moveFocusDown(e.target);
      }
    });
  }

  /* ---------- 2. 產生表格 ---------- */
  function generateTable(seatCount, scoreCount) {
    // 產生表頭
    const thead = table.querySelector('thead');
    thead.innerHTML = '';
    const headerRow = document.createElement('tr');

    // 座位欄（固定 1 欄）
    const seatTh = document.createElement('th');
    seatTh.textContent = '座位';
    headerRow.appendChild(seatTh);

    // 科目欄位
    for (let i = 1; i <= scoreCount; i++) {
      const th = document.createElement('th');
      th.textContent = `科目 ${i}`;
      headerRow.appendChild(th);
    }

    // 總分、平均、排名
    const totalTh = document.createElement('th');
    totalTh.textContent = '總分';
    headerRow.appendChild(totalTh);

    const avgTh = document.createElement('th');
    avgTh.textContent = '平均';
    headerRow.appendChild(avgTh);

    const rankTh = document.createElement('th');
    rankTh.textContent = '排名';
    headerRow.appendChild(rankTh);

    thead.appendChild(headerRow);

    // 產生 tbody
    tbody.innerHTML = '';
    for (let r = 0; r < seatCount; r++) {
      const tr = document.createElement('tr');

      // 座位編號
      const seatTd = document.createElement('td');
      seatTd.textContent = `第 ${r + 1} 位`;
      tr.appendChild(seatTd);

      // 科目成績（可編輯）
      for (let c = 0; c < scoreCount; c++) {
        const td = document.createElement('td');
        td.className = 'editable';
        td.contentEditable = 'true';
        td.addEventListener('input', () => {
          // 使用者編輯時即時清除總分/平均/排名，避免舊資料誤導
          const totalCell = tr.cells[seatCount + scoreCount];
          const avgCell = tr.cells[seatCount + scoreCount + 1];
          const rankCell = tr.cells[seatCount + scoreCount + 2];
          totalCell.textContent = '';
          avgCell.textContent = '';
          rankCell.textContent = '';
        });
        tr.appendChild(td);
      }

      // 總分、平均、排名欄位（預設空白）
      const totalTd = document.createElement('td');
      const avgTd = document.createElement('td');
      const rankTd = document.createElement('td');
      tr.appendChild(totalTd);
      tr.appendChild(avgTd);
      tr.appendChild(rankTd);

      tbody.appendChild(tr);
    }
  }

  /* ---------- 3. 計算總分 ---------- */
  function calculateTotals() {
    const rows = tbody.querySelectorAll('tr');
    const scoreCount = parseInt(scoreCountInp.value, 10);
    const seatColIdx = 0; // 座位欄位索引（固定 0）

    rows.forEach(tr => {
      let sum = 0;
      // 從第 1 個可編輯的格子開始（座位欄之後的科目格子）
      for (let i = 1; i <= scoreCount; i++) {
        const td = tr.cells[seatColIdx + i];
        const val = parseFloat(td.textContent) || 0;
        sum += val;
      }
      // 總分儲存在「科目格子」之後的第一格
      const totalCell = tr.cells[seatColIdx + scoreCount + 1];
      totalCell.textContent = sum;
    });
  }

  /* ---------- 4. 計算平均 ---------- */
  function calculateAverages() {
    const rows = tbody.querySelectorAll('tr');
    const scoreCount = parseInt(scoreCountInp.value, 10);
    const seatColIdx = 0;

    rows.forEach(tr => {
      const totalCell = tr.cells[seatColIdx + scoreCount + 1];
      const total = parseFloat(totalCell.textContent) || 0;
      if (total === '' || isNaN(total)) {
        // 若尚未有總分，先算一次
        let sum = 0;
        for (let i = 1; i <= scoreCount; i++) {
          const td = tr.cells[seatColIdx + i];
          const val = parseFloat(td.textContent) || 0;
          sum += val;
        }
        totalCell.textContent = sum;
        // 再用這個 sum 計算平均
        const avg = sum / scoreCount;
        const avgCell = tr.cells[seatColIdx + scoreCount + 2];
        avgCell.textContent = avg.toFixed(2);
      } else {
        const avg = total / scoreCount;
        const avgCell = tr.cells[seatColIdx + scoreCount + 2];
        avgCell.textContent = avg.toFixed(2);
      }
    });
  }

  /* ---------- 4‑1. 計算「前 N 名」的平均總分 ---------- */
  function calculateTopNAverage() {
    const n = parseInt(prompt('請輸入要取前幾名計算平均總分（N）', '3'), 10);
    if (isNaN(n) || n <= 0) {
      alert('N 必須是正整數');
      return;
    }

    // 先確保已經有排名（若沒有則先排一次）
    if (!tbody.querySelector('tr td:nth-last-child(1)').textContent) {
      calculateRanks(); // 內部會自動算總分
    }

    const rows = Array.from(tbody.querySelectorAll('tr'));
    // 排名已經寫在最後一欄，直接取前 N 筆
    const topRows = rows.slice(0, Math.min(n, rows.length));
    const totalIdx = 1 + parseInt(scoreCountInp.value, 10) + 1; // 座位 + 科目 + 總分

    const sum = topRows.reduce((acc, tr) => {
      const total = parseFloat(tr.cells[totalIdx].textContent) || 0;
      return acc + total;
    }, 0);

    const avg = sum / topRows.length;
    alert(`前 ${topRows.length} 名的平均總分為 ${avg.toFixed(2)}`);
  }

  /* ---------- 5. 計算排名 ---------- */
  function calculateRanks() {
    const rows = Array.from(tbody.querySelectorAll('tr'));
    const scoreCount = parseInt(scoreCountInp.value, 10);
    const seatColIdx = 0;

    // 先算總分（若尚未計算的話）
    rows.forEach(tr => {
      let sum = 0;
      for (let i = 1; i <= scoreCount; i++) {
        const td = tr.cells[seatColIdx + i];
        const val = parseFloat(td.textContent) || 0;
        sum += val;
      }
      const totalCell = tr.cells[seatColIdx + scoreCount + 1];
      totalCell.textContent = sum;
    });

    // 依總分由高到低排序，取得每列的 rank
    const sorted = rows
      .map(tr => ({
        tr,
        total: parseFloat(tr.cells[seatColIdx + scoreCount + 1].textContent) || 0
      }))
      .sort((a, b) => b.total - a.total);

    sorted.forEach((item, idx) => {
      const rankCell = item.tr.cells[seatColIdx + scoreCount + 3]; // 排名欄位
      rankCell.textContent = idx + 1;
    });
  }

  /* ---------- 6. 完成編輯 ---------- */
  function finishEditing() {
    // 失去焦點並把所有 td 裡的換行符號（如果有）去除
    const editables = tbody.querySelectorAll('td.editable');
    editables.forEach(td => td.blur());
  }

  /* ---------- 7. 紀錄存取（不變） ---------- */
  function loadFromStorage() {
    const raw = localStorage.getItem(STORAGE_KEY);
    records = raw ? JSON.parse(raw) : [];
    refreshRecordSelect();
  }

  function refreshRecordSelect() {
    recordSelect.innerHTML = '<option value="">--- 請選擇紀錄 ---</option>';
    records.forEach(rec => {
      const opt = document.createElement('option');
      opt.value = rec.id;
      opt.textContent = rec.name;
      recordSelect.appendChild(opt);
    });
  }

  function saveCurrentRecord() {
    if (!currentRecordId) return;
    const rec = records.find(r => r.id === currentRecordId);
    if (!rec) return;
    rec.seatCount = seatCountInp.value;
    rec.scoreCount = scoreCountInp.value;
    rec.tableHTML = table.outerHTML;   // 完整表格（含 thead & tbody）
    localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  }

  function loadRecord(id) {
    const rec = records.find(r => r.id === id);
    if (!rec) return;
    seatCountInp.value = rec.seatCount;
    scoreCountInp.value = rec.scoreCount;
    table.outerHTML = rec.tableHTML;   // 直接還原整個表格
    // 重新取得引用（因為外層的 table 被換掉了）
    const newTable = document.getElementById('scoreTable');
    tbody = newTable.querySelector('tbody');
    // 更新全域變數（之後的操作仍可正常）
    window.table = newTable;
    currentRecordId = id;
  }

  /* ---------- 8. 事件綁定 ---------- */
  function bindEvents() {
    genBtn.addEventListener('click', () => {
      const seat = parseInt(seatCountInp.value, 10);
      const score = parseInt(scoreCountInp.value, 10);
      if (seat <= 0 || score <= 0) {
        alert('座位數與科目數必須都是正整數');
        return;
      }
      generateTable(seat, score);
      // 產生新表格後，先清除舊的紀錄資訊
      currentRecordId = null;
    });

    totalBtn.addEventListener('click', calculateTotals);
    avgBtn.addEventListener('click', () => {
      const rows = tbody.querySelectorAll('tr');
      const scoreCount = parseInt(scoreCountInp.value, 10);
      const seatColIdx = 0;

      rows.forEach(tr => {
        const totalCell = tr.cells[seatColIdx + scoreCount + 1];
        const total = parseFloat(totalCell.textContent) || 0;
        const avgCell = tr.cells[seatColIdx + scoreCount + 2];
        avgCell.textContent = (total / scoreCount).toFixed(2);
      });
    });
    rankBtn.addEventListener('click', calculateRanks);
    doneBtn.addEventListener('click', finishEditing);

    // ---------- 紀錄相關 ----------
    newRecordBtn.addEventListener('click', () => {
      const name = newRecordName.value.trim();
      if (!name) {
        alert('請先輸入新紀錄的名稱');
        return;
      }
      const id = Date.now().toString();
      const rec = {
        id,
        name,
        seatCount: seatCountInp.value,
        scoreCount: scoreCountInp.value,
        tableHTML: table.outerHTML
      };
      records.push(rec);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
      refreshRecordSelect();
      newRecordName.value = '';
    });

    loadRecordBtn.addEventListener('click', () => {
      const id = recordSelect.value;
      if (!id) {
        alert('請先在下拉式選單中選擇要載入的紀錄');
        return;
      }
      loadRecord(id);
    });

    saveRecordBtn.addEventListener('click', () => {
      if (!currentRecordId) {
        alert('目前沒有已載入的紀錄可儲存，請先「產生表格」或「載入紀錄」');
        return;
      }
      saveCurrentRecord();
      alert('已將目前的表格內容寫回本機儲存');
    });
  }

  /* ---------- 初始化 ---------- */
  enableEnterJump();   // 讓所有可編輯的 td 支援 Enter 跳格
  loadFromStorage();   // 讀取已存在的紀錄（若有）
  bindEvents();        // 綁定 UI 按鈕事件
})();
