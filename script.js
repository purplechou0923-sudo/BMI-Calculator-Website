
// =====================================
// 1. 建立資料陣列
// =====================================

// 從 localStorage 讀取以前保存的紀錄
let records = [];

try {
  records = JSON.parse(
    localStorage.getItem("bmiRecords")
  ) || [];
} catch (error) {
  records = [];
}


// =====================================
// 2. 切換分頁
// =====================================

function showPage(pageId, button) {

  // 找到所有分頁
  let pages = document.querySelectorAll(".page");

  // 隱藏所有分頁
  pages.forEach(function(page) {
    page.classList.remove("active-page");
  });

  // 顯示選擇的分頁
  document.getElementById(pageId).classList.add("active-page");

  // 找到所有分頁按鈕
  let buttons = document.querySelectorAll(".nav-button");

  // 移除所有按鈕的選取效果
  buttons.forEach(function(btn) {
    btn.classList.remove("active");
  });

  // 讓目前按下的按鈕變黑色
  button.classList.add("active");

  // 更新畫面資料
  updatePage();
}


// =====================================
// 3. 保存資料
// =====================================

function saveRecords() {

  // 把陣列轉成文字，保存到瀏覽器
  localStorage.setItem(
    "bmiRecords",
    JSON.stringify(records)
  );

}


// =====================================
// 4. 計算 BMI
// =====================================

function calculateBMI() {

  // 取得輸入的資料
  let date = document.getElementById("date").value;

  let age = Number(document.getElementById("age").value);

  let height = Number(document.getElementById("height").value);

  let weight = Number(document.getElementById("weight").value);

  let result = document.getElementById("result");

  // 檢查資料是否正確
  if (
    date === "" ||
    age <= 0 ||
    age > 120 ||
    height <= 0 ||
    height > 250 ||
    weight <= 0 ||
    weight > 500
  ) {

    result.textContent = "請輸入正確的日期、年齡、身高和體重！";

    return;
  }

  // 不允許輸入未來日期
  let today = new Date().toLocaleDateString("en-CA");

  if (date > today) {
    result.textContent = "日期不能超過今天！";
    return;
  }

  // 檢查是否有相同日期的紀錄
  let duplicate = records.some(function(item) {
    return item.date === date;
  });

  if (duplicate) {
    result.textContent = "這個日期已經有紀錄了！";
    return;
  }

  // 將公分換成公尺
  let heightMeter = height / 100;

  // BMI 計算公式
  let bmi = weight / (heightMeter * heightMeter);

  // 四捨五入到小數點後兩位
  bmi = Number(bmi.toFixed(2));

  // 建立新的紀錄
  let newRecord = {
    date: date,
    age: age,
    height: height,
    weight: weight,
    bmi: bmi
  };

  // 把資料放進陣列
  records.push(newRecord);

  // 按照日期由舊到新排列
  records.sort(function(a, b) {
    return a.date.localeCompare(b.date);
  });

  // 保存資料
  saveRecords();

  // 更新所有畫面
  updatePage();

  // 顯示 BMI 計算結果
  let message = "";

  if (age < 18) {

    message =
      "你的年齡未滿18歲，BMI需要搭配年齡及生理性別等成長參考資料判讀。";

  } else {

    // 成人參考分類
    if (bmi < 18.5) {
      message = "成人參考範圍：體重過輕";
    } else if (bmi < 24) {
      message = "成人參考範圍：健康體重範圍";
    } else if (bmi < 27) {
      message = "成人參考範圍：過重";
    } else {
      message = "成人參考範圍：肥胖範圍";
    }

  }

  result.innerHTML =
    "<h3>計算完成！</h3>" +
    "<strong>" + bmi + "</strong>" +
    "<p>BMI 數值</p>" +
    "<p>" + message + "</p>" +
    "<small>此數值僅供健康資訊參考，不能代替醫療評估。</small>";

  // 清空輸入框
  document.getElementById("age").value = "";
  document.getElementById("height").value = "";
  document.getElementById("weight").value = "";

}


// =====================================
// 5. 顯示歷史紀錄
// =====================================

function showHistory() {

  let history = document.getElementById("history");

  // 顯示紀錄總數
  document.getElementById("recordCount").textContent =
    records.length;

  // 清空原本畫面
  history.innerHTML = "";

  // 如果沒有資料
  if (records.length === 0) {

    history.textContent = "目前還沒有任何紀錄。";

    return;
  }

  // 從最新的一筆開始顯示
  for (let i = records.length - 1; i >= 0; i--) {

    let item = records[i];

    // 建立紀錄卡片
    let card = document.createElement("div");

    card.className = "history-item";

    // 建立左邊的資料區
    let info = document.createElement("div");

    let date = document.createElement("small");
    date.textContent = item.date;

    let height = document.createElement("p");
    height.textContent = "身高：" + item.height + " 公分";

    let weight = document.createElement("p");
    weight.textContent = "體重：" + item.weight + " 公斤";

    let bmi = document.createElement("p");
    bmi.textContent = "BMI：" + item.bmi;

    info.appendChild(date);
    info.appendChild(height);
    info.appendChild(weight);
    info.appendChild(bmi);

    // 建立刪除按鈕
    let deleteButton = document.createElement("button");

    deleteButton.textContent = "刪除";

    deleteButton.className = "delete-button";

    // 按下按鈕就刪除這筆紀錄
    deleteButton.addEventListener("click", function() {
      deleteRecord(i);
    });

    // 把資料和按鈕放進卡片
    card.appendChild(info);
    card.appendChild(deleteButton);

    // 把卡片放進歷史紀錄區
    history.appendChild(card);

  }

}


// =====================================
// 6. 刪除紀錄
// =====================================

function deleteRecord(index) {

  // 詢問是否確定刪除
  let answer = confirm("確定要刪除這筆紀錄嗎？");

  if (answer === false) {
    return;
  }

  // 刪除指定的資料
  records.splice(index, 1);

  // 保存更新後的資料
  saveRecords();

  // 更新畫面
  updatePage();

}


// =====================================
// 7. 健康統計
// =====================================

function showStats() {

  let currentBMI = document.getElementById("currentBMI");

  let currentHeight = document.getElementById("currentHeight");

  let currentWeight = document.getElementById("currentWeight");

  let totalRecords = document.getElementById("totalRecords");

  // 顯示紀錄數量
  totalRecords.textContent = records.length;

  // 沒有紀錄時顯示 --
  if (records.length === 0) {

    currentBMI.textContent = "--";
    currentHeight.textContent = "--";
    currentWeight.textContent = "--";

    return;
  }

  // 取得最新一筆紀錄
  let latest = records[records.length - 1];

  // 顯示最新資料
  currentBMI.textContent = latest.bmi.toFixed(2);

  currentHeight.textContent = latest.height;

  currentWeight.textContent = latest.weight;

}


// =====================================
// 8. 更新所有畫面
// =====================================

function updatePage() {

  showHistory();

  showStats();

}


// =====================================
// 9. 網頁開啟時執行
// =====================================

// 顯示以前保存的資料
updatePage();

// 自動填入今天的日期
document.getElementById("date").value =
  new Date().toLocaleDateString("en-CA");

