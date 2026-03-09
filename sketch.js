// 全域變數
let shapes = [];
let bubbles = [];
let song;
let amplitude;

// 外部定義的多邊形頂點基礎座標 (例如一個不規則的六邊形)
let points = [[-3, 5], [3, 7], [1, 5],[2,4],[4,3],[5,2],[6,2],[8,4],[8,-1],[6,0],[0,-3],[2,-6],[-2,-3],[-4,-2],[-5,-1],[-6,1],[-6,2]];

function preload() {
  // 在程式開始前預載入外部音樂資源
  // 請確保 'midnight-quirk-255361.mp3' 檔案存在於專案目錄中，否則會出現 404 錯誤
  song = loadSound('midnight-quirk-255361.mp3');
}

function setup() {
  // 初始化畫布，建立符合視窗大小的畫布
  createCanvas(windowWidth, windowHeight);

  // 將變數 amplitude 初始化為 new p5.Amplitude()
  amplitude = new p5.Amplitude();

  // 初始化泡泡
  let numBubbles = 40; // 泡泡的數量
  for (let i = 0; i < numBubbles; i++) {
    bubbles.push({
      x: random(width),
      y: random(height, height * 1.5), // 從畫布底部及更下方隨機開始
      size: random(5, 35),
      speed: random(0.5, 2.5),
      angle: random(TWO_PI), // 加入隨機角度用於計算晃動
      state: 'floating' // 加入狀態，用於控制 'floating' 或 'popping'
    });
  }

  // 使用 for 迴圈產生 10 個形狀物件，並 push 到 shapes 陣列中
  for (let i = 0; i < 10; i++) {
    // 建立形狀的頂點，這次不使用隨機變形，以保持圖形一致
    let shapePoints = points.map(pt => {
      // 將每個頂點的 x 與 y 乘上固定倍率來放大圖形
      const scaleFactor = 20;
      return {
        x: pt[0] * scaleFactor,
        y: pt[1] * scaleFactor
      };
    });

    let shape = {
      x: random(0, windowWidth), // 0 到 windowWidth 之間的隨機亂數
      y: random(0, windowHeight), // 0 到 windowHeight 之間的隨機亂數
      dx: random(-3, 3), // -3 到 3 之間的隨機亂數
      dy: random(-3, 3), // -3 到 3 之間的隨機亂數
      color: color(random(255), random(255), random(255)), // 隨機生成的 RGB 顏色
      points: shapePoints
    };

    shapes.push(shape);
  }
}

function draw() {
  // 設定背景顏色為 '#ffcdb2'
  background('#ffcdb2');

  // 繪製並更新泡泡
  noStroke(); // 泡泡沒有邊框
  for (let bubble of bubbles) {
    if (bubble.state === 'floating') {
      // 向上移動
      bubble.y -= bubble.speed;

      // 左右晃動
      bubble.x += sin(bubble.angle);
      bubble.angle += 0.05; // 更新角度

      // 繪製泡泡
      // 主體
      fill(255, 255, 255, 120);
      ellipse(bubble.x, bubble.y, bubble.size);
      // 亮點
      fill(255, 255, 255, 200);
      ellipse(bubble.x - bubble.size * 0.2, bubble.y - bubble.size * 0.2, bubble.size * 0.4);

      // 當泡泡快到頂端時，觸發破掉的特效
      if (bubble.y < 80) { // 在 y < 80 的位置觸發
        bubble.state = 'popping';
        bubble.popProgress = 0; // 初始化動畫進度
      }
    } else if (bubble.state === 'popping') {
      bubble.popProgress++;
      const popDuration = 20; // 動畫持續 20 幀

      // 計算動畫進度 (0 to 1)
      const progress = bubble.popProgress / popDuration;

      // 泡泡變大並淡出
      const currentSize = bubble.size * (1 + progress);
      const currentAlpha = 120 * (1 - progress);

      // 繪製破掉中的泡泡
      // 主體
      fill(255, 255, 255, currentAlpha);
      ellipse(bubble.x, bubble.y, currentSize);
      // 亮點
      const highlightAlpha = 200 * (1 - progress);
      fill(255, 255, 255, highlightAlpha);
      ellipse(bubble.x - currentSize * 0.2, bubble.y - currentSize * 0.2, currentSize * 0.4);

      // 動畫結束後重設泡泡
      if (bubble.popProgress >= popDuration) {
        bubble.state = 'floating';
        bubble.y = height + bubble.size;
        bubble.x = random(width);
      }
    }
  }

  // 設定邊框粗細 strokeWeight(2)
  strokeWeight(2);

  // 透過 amplitude.getLevel() 取得當前音量大小（數值介於 0 到 1）
  let level = amplitude.getLevel();

  // 使用 map() 函式將 level 從 (0, 1) 的範圍映射到 (0.5, 2) 的範圍
  let sizeFactor = map(level, 0, 1, 0.5, 2);

  // 使用 for...of 迴圈走訪 shapes 陣列中的每個 shape 進行更新與繪製
  for (let shape of shapes) {
    // 位置更新
    shape.x += shape.dx;
    shape.y += shape.dy;

    // 邊緣反彈檢查
    if (shape.x < 0 || shape.x > width) {
      shape.dx *= -1;
    }
    if (shape.y < 0 || shape.y > height) {
      shape.dy *= -1;
    }

    // 設定外觀
    fill(shape.color);
    stroke(shape.color);

    // 座標轉換與縮放
    push();
    translate(shape.x, shape.y);
    // 依照音樂音量縮放圖形
    // 根據移動方向左右翻轉
    if (shape.dx < 0) {
      scale(sizeFactor, sizeFactor);
    } else {
      scale(-sizeFactor, sizeFactor);
    }

    // 繪製多邊形
    beginShape();
    for (let pt of shape.points) {
      vertex(pt.x, pt.y);
    }
    endShape(CLOSE);

    // 狀態還原
    pop();
  }
}

// 處理視窗大小改變 (雖然 JSON 未強制要求，但通常是 p5.js 最佳實踐)
function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}

// 為了符合瀏覽器自動播放策略，通常建議加入點擊開始播放的功能
function mousePressed() {
  if (song.isLoaded()) {
    if (song.isPlaying()) {
      song.stop(); // 如果正在播放，則停止
    } else {
      song.loop(); // 如果停止，則開始循環播放
    }
  }
}
