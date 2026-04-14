// ── FUDE 尺寸顧問 v1.0 ──
(function () {
  'use strict';

  // ── 價格資料表 ──
  // slide: 滑蓋式天窗（有牙白/鐵灰兩色）
  //   d1 = 長邊（長度），d2 = 短邊（寬度）
  // lift: 電動上掀式天窗 / louver: 防水遮陽百葉
  //   d1 = 長邊（寬度欄），d2 = 短邊（長度欄）
  //   均無色選，報單一價

  var data = {
    slide: {
      name: '滑蓋式天窗',
      hasColor: true,
      rows: [
        // d1Min, d1Max, d2Min, d2Max, w7, wList, g7, gList
        [100, 120, 70, 80,  23000, 32900, 23400, 33400],
        [100, 120, 81, 90,  23400, 33400, 23800, 34000],
        [100, 120, 91, 100, 23800, 34000, 24200, 34600],
        [121, 150, 70, 80,  24400, 34900, 24800, 35400],
        [121, 150, 81, 90,  24800, 35400, 25200, 36000],
        [121, 150, 91, 100, 25200, 36000, 25600, 36600],
        [151, 160, 70, 80,  25800, 36900, 26200, 37400],
        [151, 160, 81, 90,  26200, 37400, 26600, 38000],
        [151, 160, 91, 100, 26600, 38000, 27000, 38600]
      ]
    },
    lift: {
      name: '電動上掀式天窗',
      hasColor: false,
      rows: [
        // d1Min, d1Max, d2Min, d2Max, p7, pList
        [70, 119,  70, 80,  35000, 50000],
        [70, 119,  81, 90,  35500, 50800],
        [70, 119,  91, 100, 36000, 51500],
        [120, 130, 70, 80,  36500, 52200],
        [120, 130, 81, 90,  37000, 52900],
        [120, 130, 91, 100, 37500, 53600]
      ]
    },
    louver: {
      name: '防水遮陽百葉',
      hasColor: false,
      rows: [
        [70, 109,  70, 80,  40800, 58300],
        [70, 109,  81, 90,  41300, 59000],
        [70, 109,  91, 100, 41800, 59800],
        [110, 120, 70, 80,  42300, 60500],
        [110, 120, 81, 90,  42800, 61200],
        [110, 120, 91, 100, 43300, 61900]
      ]
    }
  };

  // ── 輔助函式 ──
  function fmt(n) {
    return 'NT$' + n.toLocaleString('zh-TW');
  }

  function d1Label(min, max) {
    if (min === 70 && max === 119) return '120 cm 以下';
    if (min === 70 && max === 109) return '110 cm 以下';
    if (min === 151) return '150–160 cm';  // 表格標示「150以上」但上限160
    return min + '–' + max + ' cm';
  }

  function d2Label(min, max) {
    return min + '–' + max + ' cm';
  }

  function warnHtml(msg) {
    return '<div style="background:#fff3e0;border-left:4px solid #e65100;border-radius:6px;padding:14px 18px;">'
      + '<p style="color:#bf360c;margin:0;">⚠️ ' + msg + '</p>'
      + '</div>';
  }

  function priceHtml(p7, pList) {
    return '<p style="color:#aaa;font-size:13px;text-decoration:line-through;margin-bottom:2px;">公告原價 ' + fmt(pList) + '</p>'
      + '<p style="color:#c62828;font-size:26px;font-weight:800;line-height:1.2;margin-bottom:2px;">' + fmt(p7) + '</p>'
      + '<p style="color:#c62828;font-size:12px;font-weight:600;margin-bottom:0;">蝦皮優惠 7 折</p>';
  }

  function colorCard(emoji, label, p7, pList) {
    return '<div class="col-12 col-sm-6" style="margin-bottom:12px;">'
      + '<div style="border:1px solid #eee;border-radius:8px;padding:18px 16px;text-align:center;">'
      + '<p style="font-weight:700;font-size:14px;margin-bottom:10px;">' + emoji + ' ' + label + '</p>'
      + priceHtml(p7, pList)
      + '<a href="shop.html" class="button button-primary button-ujarak" '
      + 'style="font-size:13px;padding:8px 22px;margin-top:12px;display:inline-block;">前往蝦皮下單</a>'
      + '</div></div>';
  }

  // ── 主查詢函式（全域） ──
  window.fudeAdvisorQuery = function () {
    var typeEl   = document.getElementById('fude-product-type');
    var dim1El   = document.getElementById('fude-dim1');
    var dim2El   = document.getElementById('fude-dim2');
    var resultEl = document.getElementById('fude-result');
    if (!typeEl || !dim1El || !dim2El || !resultEl) return;

    var rawA = parseFloat(dim1El.value);
    var rawB = parseFloat(dim2El.value);
    resultEl.style.display = 'block';

    // 驗證輸入
    if (!rawA || !rawB || rawA <= 0 || rawB <= 0 || isNaN(rawA) || isNaN(rawB)) {
      resultEl.innerHTML = warnHtml('請輸入長邊與短邊的開口尺寸（公分）。');
      return;
    }

    var longSide  = Math.max(rawA, rawB);
    var shortSide = Math.min(rawA, rawB);

    // 最小尺寸限制
    if (shortSide < 70) {
      resultEl.innerHTML = warnHtml('任一邊小於 70 cm 不建議製作。請<a href="contact.html">聯絡我們</a>確認可行性。');
      return;
    }

    var product = data[typeEl.value];
    var matched = null;

    for (var i = 0; i < product.rows.length; i++) {
      var r = product.rows[i];
      if (longSide >= r[0] && longSide <= r[1] && shortSide >= r[2] && shortSide <= r[3]) {
        matched = r;
        break;
      }
    }

    if (!matched) {
      resultEl.innerHTML = warnHtml('您的尺寸超出標準規格範圍，需客製報價。'
        + '請<a href="https://lin.ee/QZFdWyo" target="_blank">加 LINE 詢問</a>或<a href="contact.html">聯絡我們</a>。');
      return;
    }

    // 顯示結果
    var sizeNote = '長邊 ' + d1Label(matched[0], matched[1]) + ' × 短邊 ' + d2Label(matched[2], matched[3]);
    var html = '<div style="background:#e8f5e9;border-left:4px solid #2e7d32;border-radius:6px;padding:14px 18px;margin-bottom:16px;">'
      + '<p style="color:#1b5e20;font-weight:700;font-size:15px;margin-bottom:4px;">✅ 建議型號：' + product.name + '</p>'
      + '<p style="color:#555;font-size:13px;margin:0;">適合開口：' + sizeNote + '</p>'
      + '</div>';

    if (product.hasColor) {
      html += '<div class="row row-20">'
        + colorCard('🤍', '牙白色', matched[4], matched[5])
        + colorCard('🩶', '鐵灰色', matched[6], matched[7])
        + '</div>';
    } else {
      html += '<div style="text-align:center;padding:8px 0;">'
        + priceHtml(matched[4], matched[5])
        + '<br><a href="shop.html" class="button button-primary button-ujarak" style="margin-top:12px;">前往蝦皮下單</a>'
        + '</div>';
    }

    html += '<p style="font-size:12px;color:#aaa;margin-top:16px;margin-bottom:0;text-align:center;">'
      + '不確定尺寸？<a href="https://lin.ee/QZFdWyo" target="_blank" style="color:#1565c0;">加 LINE 由專人確認</a>'
      + '</p>';

    resultEl.innerHTML = html;
  };

  // ── 輸入範圍提示（隨產品類型切換）──
  var hintRanges = {
    slide:  { d1: '100–160 cm', d2: '70–100 cm' },
    lift:   { d1: '70–130 cm',  d2: '70–100 cm' },
    louver: { d1: '70–120 cm',  d2: '70–100 cm' }
  };

  window.fudeUpdateHints = function () {
    var typeEl   = document.getElementById('fude-product-type');
    var hint1El  = document.getElementById('fude-dim1-hint');
    var hint2El  = document.getElementById('fude-dim2-hint');
    if (!typeEl || !hint1El || !hint2El) return;
    var r = hintRanges[typeEl.value] || hintRanges.slide;
    hint1El.textContent = '範圍：' + r.d1;
    hint2El.textContent = '範圍：' + r.d2;
  };

  // Enter 鍵觸發查詢
  document.addEventListener('DOMContentLoaded', function () {
    ['fude-dim1', 'fude-dim2'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') window.fudeAdvisorQuery();
      });
    });
  });
}());
