// ===== Helpers =====
function getStorage(key, def, cb) {
  chrome.storage.local.get([key], function(r) { cb(r[key] !== undefined ? r[key] : def); });
}
function setStorage(key, val, cb) {
  var o = {}; o[key] = val;
  chrome.storage.local.set(o, cb || function(){});
}
function showMsg(id) {
  var el = document.getElementById(id);
  el.textContent = 'Сохранено!';
  setTimeout(function(){ el.textContent = ''; }, 2000);
}

// Читаем File как base64 data URL
function fileToDataUrl(file, cb) {
  var reader = new FileReader();
  reader.onload = function(e) { cb(e.target.result); };
  reader.readAsDataURL(file);
}

// Короткое имя для отображения в списке
function srcLabel(src) {
  if (src.startsWith('data:')) return '📎 ' + (src.length > 40 ? '[локальный файл]' : src);
  return src;
}

// ===== Tabs =====
document.querySelectorAll('.tab').forEach(function(tab) {
  tab.addEventListener('click', function() {
    document.querySelectorAll('.tab').forEach(function(t){ t.classList.remove('active'); });
    document.querySelectorAll('.tab-content').forEach(function(c){ c.classList.remove('active'); });
    tab.classList.add('active');
    document.getElementById('tab-' + tab.dataset.tab).classList.add('active');
  });
});

// ===========================
// ===== ФОН =====
// ===========================
var bgAngleSlider = document.getElementById('bgAngle');
var bgAngleVal    = document.getElementById('bgAngleVal');
bgAngleSlider.addEventListener('input', function() { bgAngleVal.textContent = this.value + '°'; });

document.querySelectorAll('input[name=bgType]').forEach(function(r) {
  r.addEventListener('change', function() {
    var isImg = this.value === 'image';
    document.getElementById('bgGradientOpts').style.display = isImg ? 'none' : '';
    document.getElementById('bgImageOpts').style.display    = isImg ? ''     : 'none';
  });
});

// Текущий src фона (URL или base64)
var bgImageSrc = '';

function setBgPreview(src) {
  bgImageSrc = src;
  if (src) {
    document.getElementById('bgImagePreviewImg').src = src;
    document.getElementById('bgImagePreview').style.display = 'flex';
    document.getElementById('bgImageEmpty').style.display   = 'none';
  } else {
    document.getElementById('bgImagePreview').style.display = 'none';
    document.getElementById('bgImageEmpty').style.display   = '';
    document.getElementById('bgImageUrlInput').value = '';
  }
}

document.getElementById('bgImageClear').addEventListener('click', function() { setBgPreview(''); });

document.getElementById('bgImageFile').addEventListener('change', function() {
  if (!this.files[0]) return;
  fileToDataUrl(this.files[0], function(data) { setBgPreview(data); });
  this.value = '';
});

document.getElementById('bgImageUrlInput').addEventListener('blur', function() {
  var v = this.value.trim();
  if (v) setBgPreview(v);
});

document.getElementById('saveBg').addEventListener('click', function() {
  var type = document.querySelector('input[name=bgType]:checked').value;
  // Если тип image — берём URL из поля или уже установленный src
  var urlVal = document.getElementById('bgImageUrlInput').value.trim();
  if (urlVal && !bgImageSrc) bgImageSrc = urlVal;

  setStorage('lg_bg_type',      type);
  setStorage('lg_bg_color1',    document.getElementById('bgColor1').value);
  setStorage('lg_bg_color2',    document.getElementById('bgColor2').value);
  setStorage('lg_bg_color3',    document.getElementById('bgColor3').value);
  setStorage('lg_bg_angle',     document.getElementById('bgAngle').value);
  setStorage('lg_bg_image_url', bgImageSrc, function() { showMsg('bgMsg'); });
});

// Load bg
getStorage('lg_bg_type', 'animated', function(v) {
  var r = document.querySelector('input[name=bgType][value="'+v+'"]');
  if (r) r.checked = true;
  var isImg = v === 'image';
  document.getElementById('bgGradientOpts').style.display = isImg ? 'none' : '';
  document.getElementById('bgImageOpts').style.display    = isImg ? '' : 'none';
});
getStorage('lg_bg_color1',    '#100038', function(v){ document.getElementById('bgColor1').value = v; });
getStorage('lg_bg_color2',    '#000000', function(v){ document.getElementById('bgColor2').value = v; });
getStorage('lg_bg_color3',    '#5b0000', function(v){ document.getElementById('bgColor3').value = v; });
getStorage('lg_bg_angle',     '288',     function(v){ document.getElementById('bgAngle').value = v; bgAngleVal.textContent = v+'°'; });
getStorage('lg_bg_image_url', '',        function(v){ if (v) setBgPreview(v); });

// ===========================
// ===== ВЕРХНЯЯ СТРОКА =====
// ===========================
function hexToRgba(hex, a) {
  hex = hex.replace('#','');
  if (hex.length===3) hex=hex[0]+hex[0]+hex[1]+hex[1]+hex[2]+hex[2];
  return 'rgba('+parseInt(hex.substring(0,2),16)+','+parseInt(hex.substring(2,4),16)+','+parseInt(hex.substring(4,6),16)+','+a+')';
}

var topOpacitySlider = document.getElementById('topBgOpacity');
var topOpacityVal    = document.getElementById('topBgOpacityVal');

// Слайдеры позиции и ширины
function bindSlider(id, valId, suffix) {
  var el = document.getElementById(id);
  var lbl = document.getElementById(valId);
  el.addEventListener('input', function(){ lbl.textContent = this.value + suffix; updateTopPreview(); });
}
bindSlider('topBgOpacity',  'topBgOpacityVal',  '%');
bindSlider('topPosX',       'topPosXVal',        '%');
bindSlider('topPosY',       'topPosYVal',        '%');
bindSlider('topWidth',      'topWidthVal',       '%');

document.getElementById('topBgColor').addEventListener('input', updateTopPreview);
document.getElementById('topFontColor').addEventListener('input', updateTopPreview);
document.getElementById('topText').addEventListener('input', updateTopPreview);
document.getElementById('topFontSize').addEventListener('input', updateTopPreview);
document.getElementById('topHeight').addEventListener('input', updateTopPreview);
document.querySelectorAll('input[name=topAlign]').forEach(function(r){ r.addEventListener('change', updateTopPreview); });

// Превью — имитирует реальный экран в масштабе
var SCREEN_W = 312; // ширина превью в px
var SCREEN_H = 175; // высота превью в px (16:9)

function updateTopPreview() {
  var text      = document.getElementById('topText').value || 'Добро пожаловать';
  var align     = document.querySelector('input[name=topAlign]:checked').value;
  var bgColor   = document.getElementById('topBgColor').value;
  var fontColor = document.getElementById('topFontColor').value;
  var opacity   = parseInt(topOpacitySlider.value) / 100;
  var fontSize  = parseInt(document.getElementById('topFontSize').value) || 16;
  var height    = parseInt(document.getElementById('topHeight').value) || 40;
  var posX      = parseInt(document.getElementById('topPosX').value);
  var posY      = parseInt(document.getElementById('topPosY').value);
  var width     = parseInt(document.getElementById('topWidth').value);
  var bg        = hexToRgba(bgColor, opacity);

  var screen = document.getElementById('topPreviewScreen');
  var bar    = document.getElementById('topPreviewBar');
  var span   = document.getElementById('topPreviewText');

  // Масштаб: превью / реальный экран
  var scaleH = SCREEN_H / 100; // 1% высоты экрана = scaleH px превью
  var scaleW = SCREEN_W / 100;

  // Высота и Y
  var barH   = Math.max(10, Math.round(height * SCREEN_H / 900)); // грубая нормализация px→превью
  var barY   = Math.round(posY * scaleH);

  // Ширина и X
  var barW   = Math.round(width * scaleW);
  var barX;
  if (width >= 100) {
    barX = 0; barW = SCREEN_W;
  } else {
    if (align === 'center')     barX = Math.round(posX * scaleW) - Math.round(barW/2);
    else if (align === 'right') barX = Math.round(posX * scaleW) - barW;
    else                        barX = Math.round(posX * scaleW);
    barX = Math.max(0, Math.min(SCREEN_W - barW, barX));
  }

  bar.style.cssText = [
    'position:absolute',
    'left:' + barX + 'px',
    'top:' + barY + 'px',
    'width:' + barW + 'px',
    'height:' + barH + 'px',
    'background:' + bg,
    'overflow:hidden',
    'display:flex',
    'align-items:center',
    'padding:0 4px',
    'box-sizing:border-box'
  ].join(';');

  span.style.cssText = [
    'color:' + fontColor,
    'font-size:' + Math.max(8, Math.round(fontSize * SCREEN_H / 900)) + 'px',
    'text-align:' + align,
    'white-space:nowrap',
    'overflow:hidden',
    'text-overflow:ellipsis',
    'width:100%'
  ].join(';');
  span.textContent = text;
}

document.getElementById('saveTop').addEventListener('click', function() {
  var posX = document.getElementById('topPosX').value;
  var width = document.getElementById('topWidth').value;
  setStorage('lg_top_text',        document.getElementById('topText').value);
  setStorage('lg_top_align',       document.querySelector('input[name=topAlign]:checked').value);
  setStorage('lg_top_bg_color',    document.getElementById('topBgColor').value);
  setStorage('lg_top_bg_opacity',  String(parseInt(topOpacitySlider.value)/100));
  setStorage('lg_top_font_color',  document.getElementById('topFontColor').value);
  setStorage('lg_top_font_size',   document.getElementById('topFontSize').value);
  setStorage('lg_top_height',      document.getElementById('topHeight').value);
  setStorage('lg_top_pos_x',       posX);
  setStorage('lg_top_pos_y',       document.getElementById('topPosY').value);
  setStorage('lg_top_width',       width, function() { showMsg('topMsg'); });
});

getStorage('lg_top_text',       'Добро пожаловать', function(v){ document.getElementById('topText').value = v; updateTopPreview(); });
getStorage('lg_top_align',      'center', function(v){ var r=document.querySelector('input[name=topAlign][value="'+v+'"]'); if(r) r.checked=true; updateTopPreview(); });
getStorage('lg_top_bg_color',   '#000000', function(v){ document.getElementById('topBgColor').value = v; updateTopPreview(); });
getStorage('lg_top_bg_opacity', '0.44', function(v){ var p=Math.round(parseFloat(v)*100); topOpacitySlider.value=p; topOpacityVal.textContent=p+'%'; updateTopPreview(); });
getStorage('lg_top_font_color', '#ffffff', function(v){ document.getElementById('topFontColor').value = v; updateTopPreview(); });
getStorage('lg_top_font_size',  '16', function(v){ document.getElementById('topFontSize').value = v; updateTopPreview(); });
getStorage('lg_top_height',     '40', function(v){ document.getElementById('topHeight').value = v; updateTopPreview(); });
getStorage('lg_top_pos_x',      '0',  function(v){ var el=document.getElementById('topPosX'); el.value=v; document.getElementById('topPosXVal').textContent=v+'%'; updateTopPreview(); });
getStorage('lg_top_pos_y',      '0',  function(v){ var el=document.getElementById('topPosY'); el.value=v; document.getElementById('topPosYVal').textContent=v+'%'; updateTopPreview(); });
getStorage('lg_top_width',      '100',function(v){ var el=document.getElementById('topWidth'); el.value=v; document.getElementById('topWidthVal').textContent=v+'%'; updateTopPreview(); });

// ===========================
// ===== СПИСОК БАННЕРОВ (универсальный) =====
// ===========================

// Каждый элемент: { src: "url или data:..." }
function makeBannerList(listId, fileInputId, urlInputId, addBtnId) {
  var items = [];

  function render() {
    var list = document.getElementById(listId);
    list.innerHTML = '';
    items.forEach(function(item, i) {
      var row = document.createElement('div');
      row.className = 'banner-item';

      var thumb = document.createElement('img');
      thumb.src = item.src;
      thumb.className = 'banner-thumb';

      var label = document.createElement('span');
      label.className = 'url';
      label.title = item.src.startsWith('data:') ? 'Локальный файл' : item.src;
      label.textContent = item.src.startsWith('data:') ? '📎 Локальный файл' : item.src;

      var del = document.createElement('button');
      del.className = 'btn-del';
      del.textContent = '×';
      del.dataset.i = i;
      del.addEventListener('click', function() {
        items.splice(parseInt(this.dataset.i), 1);
        render();
      });

      row.appendChild(thumb);
      row.appendChild(label);
      row.appendChild(del);
      list.appendChild(row);
    });
  }

  // Добавление по URL
  var addBtn = document.getElementById(addBtnId);
  var urlInput = document.getElementById(urlInputId);
  addBtn.addEventListener('click', function() {
    var v = urlInput.value.trim();
    if (v) { items.push({ src: v }); urlInput.value = ''; render(); }
  });
  urlInput.addEventListener('keydown', function(e){ if(e.key==='Enter') addBtn.click(); });

  // Добавление файлов
  document.getElementById(fileInputId).addEventListener('change', function() {
    var files = Array.prototype.slice.call(this.files);
    var loaded = 0;
    if (!files.length) return;
    files.forEach(function(file) {
      fileToDataUrl(file, function(data) {
        items.push({ src: data });
        loaded++;
        if (loaded === files.length) render();
      });
    });
    this.value = '';
  });

  return {
    getItems: function() { return items; },
    setItems: function(arr) { items = arr; render(); }
  };
}

// ===========================
// ===== НИЖНИЙ БАННЕР =====
// ===========================
var bottomList = makeBannerList('bottomList', 'bottomFile', 'bottomInput', 'bottomAdd');

document.getElementById('saveBottom').addEventListener('click', function() {
  var srcs = bottomList.getItems().map(function(i){ return i.src; });
  setStorage('lg_bottom_banners', JSON.stringify(srcs));
  setStorage('lg_banner_interval', String(parseInt(document.getElementById('bottomInterval').value)*1000), function(){ showMsg('bottomMsg'); });
});

getStorage('lg_bottom_banners', null, function(v) {
  try {
    if (v) {
      var arr = JSON.parse(v);
      bottomList.setItems(arr.map(function(s){ return { src: s }; }));
    }
  } catch(e) {}
});
getStorage('lg_banner_interval', '5000', function(v){ document.getElementById('bottomInterval').value = Math.round(parseInt(v)/1000); });

// ===========================
// ===== БАННЕР БЕЗДЕЙСТВИЯ =====
// ===========================
var idleList = makeBannerList('idleList', 'idleFile', 'idleInput', 'idleAdd');

document.getElementById('saveIdle').addEventListener('click', function() {
  var srcs = idleList.getItems().map(function(i){ return i.src; });
  setStorage('lg_idle_banners', JSON.stringify(srcs));
  setStorage('lg_idle_delay', String(parseInt(document.getElementById('idleDelay').value)*1000));
  setStorage('lg_idle_slide_interval', String(parseInt(document.getElementById('idleSlideInterval').value)*1000), function(){ showMsg('idleMsg'); });
});

getStorage('lg_idle_banners', null, function(v) {
  try {
    if (v) {
      var arr = JSON.parse(v);
      idleList.setItems(arr.map(function(s){ return { src: s }; }));
    }
  } catch(e) {}
});
getStorage('lg_idle_delay',          '30000', function(v){ document.getElementById('idleDelay').value = Math.round(parseInt(v)/1000); });
getStorage('lg_idle_slide_interval', '4000',  function(v){ document.getElementById('idleSlideInterval').value = Math.round(parseInt(v)/1000); });

// ===========================
// ===== ЦВЕТА ПК =====
// ===========================
function updateSeatPreview() {
  var freeBg = document.getElementById('seatFreeBg').value;
  var free   = document.getElementById('seatFree').value;
  var border = document.getElementById('seatBorder').value;
  var busy   = document.getElementById('seatBusy').value;

  var fd = document.getElementById('seatFreeDemo');
  fd.style.background   = freeBg;
  fd.style.borderColor  = border;
  fd.style.color        = '#fff';

  var bd = document.getElementById('seatBusyDemo');
  bd.style.background  = busy;
  bd.style.borderColor = busy;
  bd.style.color       = '#fff';
}

['seatFreeBg','seatFree','seatBorder','seatBusy'].forEach(function(id) {
  document.getElementById(id).addEventListener('input', updateSeatPreview);
});

document.getElementById('saveSeats').addEventListener('click', function() {
  setStorage('lg_seat_free',    document.getElementById('seatFree').value);
  setStorage('lg_seat_free_bg', document.getElementById('seatFreeBg').value);
  setStorage('lg_seat_busy',    document.getElementById('seatBusy').value);
  setStorage('lg_seat_border',  document.getElementById('seatBorder').value, function() {
    showMsg('seatsMsg');
  });
});

document.getElementById('resetSeats').addEventListener('click', function() {
  document.getElementById('seatFree').value   = '#298f21';
  document.getElementById('seatFreeBg').value = '#00e600';
  document.getElementById('seatBusy').value   = '#330000';
  document.getElementById('seatBorder').value = '#616161';
  updateSeatPreview();
});

getStorage('lg_seat_free',    '#298f21', function(v){ document.getElementById('seatFree').value   = v; updateSeatPreview(); });
getStorage('lg_seat_free_bg', '#00e600', function(v){ document.getElementById('seatFreeBg').value = v; updateSeatPreview(); });
getStorage('lg_seat_busy',    '#330000', function(v){ document.getElementById('seatBusy').value   = v; updateSeatPreview(); });
getStorage('lg_seat_border',  '#616161', function(v){ document.getElementById('seatBorder').value = v; updateSeatPreview(); });
