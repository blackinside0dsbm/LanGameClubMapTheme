// ===== Стили темы =====
// ===== Цвета мест =====
(function() {
  function lgGet(key, def) {
    try { var v = localStorage.getItem(key); return v !== null ? v : def; } catch(e) { return def; }
  }
  var free   = lgGet('lg_seat_free',   '#298f21');
  var freeBg = lgGet('lg_seat_free_bg','#00e600');
  var busy   = lgGet('lg_seat_busy',   '#330000');
  var border = lgGet('lg_seat_border', '#616161');

  $("body").append("<style>" +
    ".theme--dark {" +
      "--dark-busy-bg-color: " + busy + ";" +
      "--page-unselected-seat-bg: " + freeBg + ";" +
      "--page-unselected-seat-border: " + border + ";" +
      "--page-body-color: " + border + ";" +
    "} .club_scheme .schema-admin-panel{font-weight:850}" +
  "</style>")
  $("body").append("<style>.club_scheme .schema-item{background-color:transparent;} .header-menu-button{visibility:hidden;}</style>")
  $("body").append("<style>.schema-seat-wrapper{--dark-busy-bg-color:" + busy + ";--dark-unselected-bg-color:" + free + "}</style>")
})();

// ===== Утилита чтения из localStorage =====
function lgGet(key, def) {
  try { var v = localStorage.getItem(key); return v !== null ? v : def; } catch(e) { return def; }
}
function lgGetJSON(key, def) {
  try { var v = localStorage.getItem(key); return v ? JSON.parse(v) : def; } catch(e) { return def; }
}

// ===== Универсальная карусель (slide-left) =====
// Принимает wrap-элемент, массив URL, интервал мс, режим ('img' | 'bg')
function lgMakeCarousel(wrap, banners, interval, mode) {
  if (!wrap || banners.length === 0) return null;

  // Общий контейнер — overflow:hidden, два слайда рядом
  wrap.style.overflow = 'hidden';
  wrap.style.position = wrap.style.position || 'relative';

  // Создаём два слайда
  function makeSlide(url) {
    var s = document.createElement('div');
    s.style.cssText = 'position:absolute;top:0;left:0;width:100%;height:100%;will-change:transform;';
    if (mode === 'bg') {
      s.style.backgroundImage = "url('" + url + "')";
      s.style.backgroundSize = 'cover';
      s.style.backgroundPosition = 'center';
    } else {
      var img = document.createElement('img');
      img.src = url;
      img.style.cssText = 'width:100%;height:100%;display:block;object-fit:cover;pointer-events:none;';
      s.appendChild(img);
    }
    return s;
  }

  var idx = 0;
  var slideA = makeSlide(banners[0]);
  var slideB = makeSlide(banners[1] || banners[0]);
  slideA.style.transform = 'translateX(0)';
  slideB.style.transform = 'translateX(100%)';
  wrap.appendChild(slideA);
  wrap.appendChild(slideB);

  if (banners.length === 1) return;

  var animating = false;
  var current = slideA;
  var next    = slideB;

  function slide() {
    if (animating) return;
    animating = true;

    idx = (idx + 1) % banners.length;
    var nextIdx = (idx + 1) % banners.length; // предзагружаем следующий

    // Обновляем src/bg следующего слайда
    if (mode === 'bg') {
      next.style.backgroundImage = "url('" + banners[idx] + "')";
    } else {
      next.querySelector('img').src = banners[idx];
    }

    // Ставим следующий справа
    next.style.transition = 'none';
    next.style.transform = 'translateX(100%)';

    setTimeout(function() {
      var dur = 500;
      current.style.transition = 'transform ' + dur + 'ms ease';
      next.style.transition    = 'transform ' + dur + 'ms ease';
      current.style.transform  = 'translateX(-100%)';
      next.style.transform     = 'translateX(0)';

      setTimeout(function() {
        // Меняем ролями
        var tmp = current;
        current = next;
        next = tmp;
        // Предзагружаем следующий в «запасной» слайд
        if (mode === 'bg') {
          next.style.backgroundImage = "url('" + banners[nextIdx] + "')";
        } else {
          next.querySelector('img').src = banners[nextIdx];
        }
        animating = false;
      }, dur + 50);
    }, 20);
  }

  var timer = setInterval(slide, interval);
  return { stop: function(){ clearInterval(timer); }, next: slide };
}

// ===== Фон =====
(function() {
  var type  = lgGet('lg_bg_type', 'animated');
  var c1    = lgGet('lg_bg_color1', '#100038');
  var c2    = lgGet('lg_bg_color2', '#000000');
  var c3    = lgGet('lg_bg_color3', '#5b0000');
  var url   = lgGet('lg_bg_image_url', '');
  var angle = lgGet('lg_bg_angle', '288');

  if (type === 'image' && url) {
    $('body').append("<style>body{background-image:url('" + url + "');background-size:cover;background-position:center;background-repeat:no-repeat;background-attachment:fixed;}</style>")
  } else if (type === 'gradient') {
    $('body').append("<style>body{background:linear-gradient(" + angle + "deg," + c1 + "," + c2 + "," + c3 + ");}</style>")
  } else {
    $('body').append("<style>body{background:linear-gradient(" + angle + "deg," + c1 + "," + c2 + "," + c3 + ");background-size:600% 600%;-webkit-animation:lgBgAnim 15s ease infinite;animation:lgBgAnim 15s ease infinite;}</style>")
    $('body').append("<style>@-webkit-keyframes lgBgAnim{0%{background-position:0% 42%}50%{background-position:100% 59%}100%{background-position:0% 42%}}@keyframes lgBgAnim{0%{background-position:0% 42%}50%{background-position:100% 59%}100%{background-position:0% 42%}}</style>")
  }
})();

// ===== Верхняя строка =====
(function() {
  var text      = lgGet('lg_top_text', 'Добро пожаловать');
  var bgColor   = lgGet('lg_top_bg_color', '#000000');
  var bgOpacity = parseFloat(lgGet('lg_top_bg_opacity', '0.44'));
  var fontColor = lgGet('lg_top_font_color', '#ffffff');
  var fontSize  = parseInt(lgGet('lg_top_font_size', '16'));
  var height    = parseInt(lgGet('lg_top_height', '40'));
  // Позиция: X и Y в процентах от экрана
  var posX      = lgGet('lg_top_pos_x', '');   // '' = авто по align
  var posY      = lgGet('lg_top_pos_y', '0');  // % от высоты экрана
  var width     = lgGet('lg_top_width', '100'); // % ширина блока фона
  var align     = lgGet('lg_top_align', 'center');

  function hexToRgba(hex, a) {
    hex = hex.replace('#','');
    if (hex.length === 3) hex = hex[0]+hex[0]+hex[1]+hex[1]+hex[2]+hex[2];
    return 'rgba('+parseInt(hex.substring(0,2),16)+','+parseInt(hex.substring(2,4),16)+','+parseInt(hex.substring(4,6),16)+','+a+')';
  }

  var bgRgba = hexToRgba(bgColor, bgOpacity);

  // Позиция по Y
  var topVal = parseFloat(posY) + '%';

  // Позиция по X и ширина
  var posCSS = '';
  var w = parseFloat(width);
  if (w >= 100) {
    // На всю ширину — align определяет выравнивание текста
    posCSS = 'left:0;width:100%;text-align:' + align + ';';
  } else {
    // Фиксированная ширина — X задаёт положение блока
    var xVal = posX !== '' ? posX : (align === 'center' ? '50' : align === 'left' ? '0' : String(100 - w));
    var xPct = parseFloat(xVal);
    if (align === 'center') {
      // Сдвигаем на -width/2 чтобы xVal был центром блока
      posCSS = 'left:calc(' + xPct + '% - ' + (w/2) + '%);width:' + w + '%;text-align:center;';
    } else if (align === 'right') {
      posCSS = 'right:' + (100 - xPct - w) + '%;width:' + w + '%;text-align:right;';
    } else {
      posCSS = 'left:' + xPct + '%;width:' + w + '%;text-align:left;';
    }
  }

  $("body").append("<style>" +
    ".StrikeArena{position:fixed;top:0;left:0;width:100%;height:100%;z-index:9000;pointer-events:none;}" +
    ".StrikeArenaText{" +
      "display:block;" +
      "background:" + bgRgba + ";" +
      "height:" + height + "px;line-height:" + height + "px;" +
      "padding:0 20px;" +
      "color:" + fontColor + ";" +
      "font-size:" + fontSize + "px;" +
      "position:fixed;" +
      "top:" + topVal + ";" +
      posCSS +
      "white-space:nowrap;overflow:hidden;text-overflow:ellipsis;" +
    "}" +
  "</style>")
  $("body").append('<div class="StrikeArena"><span class="StrikeArenaText">' + text + '</span></div>')
})();

// ===== Нижний баннер — карусель slide-left =====
// Слайды — <img width:100% height:auto>, враппер растягивается сам,
// position:fixed прибивает его к низу экрана.
$("body").append(
  '<style>' +
  '.lg-bottom-wrap{position:fixed;bottom:0;left:0;width:100%;z-index:9001;pointer-events:none;overflow:hidden;}' +
  '.lg-bottom-wrap .lg-bot-slide{position:absolute;top:0;left:0;width:100%;will-change:transform;}' +
  '.lg-bottom-wrap .lg-bot-slide img{width:100%;height:auto;display:block;}' +
  // первый слайд — static, задаёт высоту враппера
  '.lg-bottom-wrap .lg-bot-ref{position:relative;width:100%;}' +
  '.lg-bottom-wrap .lg-bot-ref img{width:100%;height:auto;display:block;visibility:hidden;}' +
  '</style>'
)
$("body").append('<div class="lg-bottom-wrap" id="lgBottomWrap"></div>')

;(function() {
  var banners  = lgGetJSON('lg_bottom_banners', ['https://psv4.userapi.com/s/v1/d/P3pGxS2GuJx3_NEj4ahlXDNlfXUL3NdpDIGPmdMLIyW5es9uka3O9TicecoF3Y96oHApXpaemtWhtluFWwys4jXCV_TTFtBem7i4svya7faHHFnJ9P-A0A/Bez_imeni-3.png']);
  var interval = parseInt(lgGet('lg_banner_interval', '5000'));
  var wrap     = document.getElementById('lgBottomWrap');
  if (!wrap || banners.length === 0) return;

  // Невидимый img — держит высоту враппера по первому изображению
  var ref = document.createElement('div');
  ref.className = 'lg-bot-ref';
  var refImg = document.createElement('img');
  refImg.src = banners[0];
  ref.appendChild(refImg);
  wrap.appendChild(ref);

  if (banners.length === 1) {
    // Просто показываем одно изображение поверх ref
    var single = document.createElement('div');
    single.className = 'lg-bot-slide';
    single.style.cssText = 'position:absolute;top:0;left:0;width:100%;';
    var sImg = document.createElement('img');
    sImg.src = banners[0];
    sImg.style.cssText = 'width:100%;height:auto;display:block;';
    single.appendChild(sImg);
    wrap.appendChild(single);
    return;
  }

  // Два слайда поверх ref
  function makeSlide(url) {
    var s = document.createElement('div');
    s.className = 'lg-bot-slide';
    var img = document.createElement('img');
    img.src = url;
    img.style.cssText = 'width:100%;height:auto;display:block;pointer-events:none;';
    s.appendChild(img);
    return s;
  }

  var idx = 0;
  var slideA = makeSlide(banners[0]);
  var slideB = makeSlide(banners[1] || banners[0]);
  slideA.style.transform = 'translateX(0)';
  slideB.style.transform = 'translateX(100%)';
  wrap.appendChild(slideA);
  wrap.appendChild(slideB);

  var animating = false;
  var current = slideA;
  var next    = slideB;

  function slideNext() {
    if (animating) return;
    animating = true;
    idx = (idx + 1) % banners.length;
    var nextIdx = (idx + 1) % banners.length;

    next.querySelector('img').src = banners[idx];
    next.style.transition = 'none';
    next.style.transform  = 'translateX(100%)';

    setTimeout(function() {
      var dur = 500;
      current.style.transition = 'transform ' + dur + 'ms ease';
      next.style.transition    = 'transform ' + dur + 'ms ease';
      current.style.transform  = 'translateX(-100%)';
      next.style.transform     = 'translateX(0)';
      setTimeout(function() {
        var tmp = current; current = next; next = tmp;
        next.querySelector('img').src = banners[nextIdx];
        animating = false;
      }, dur + 50);
    }, 20);
  }

  setInterval(slideNext, interval);
})();


// ===== Баннер бездействия — карусель slide-left =====
$("body").append(
  '<style>' +
  '#lgIdleBanner{display:none;position:fixed;top:0;left:0;width:100%;height:100%;z-index:99999;cursor:pointer;pointer-events:auto;}' +
  '#lgIdleBanner.active{display:block}' +
  '#lgIdleBanner .idle-hint{position:absolute;bottom:20px;left:50%;transform:translateX(-50%);color:#ffffff80;font-size:14px;font-family:Arial,sans-serif;pointer-events:none;z-index:10;white-space:nowrap;background:rgba(0,0,0,0.4);padding:6px 14px;border-radius:20px;}' +
  '#lgIdleTrack{position:absolute;top:0;left:0;width:100%;height:100%;}' +
  '</style>'
)
$("body").append(
  '<div id="lgIdleBanner">' +
    '<div id="lgIdleTrack"></div>' +
    '<span class="idle-hint">Пошевелите мышью или кликните, чтобы закрыть</span>' +
  '</div>'
)

var idleTimer = null;
var idleCarousel = null;
var idleBannerVisible = false;

function showIdleBanner() {
  var banners = lgGetJSON('lg_idle_banners', []);
  if (banners.length === 0) return;
  idleBannerVisible = true;

  var track = document.getElementById('lgIdleTrack');
  // Очищаем трек перед запуском новой карусели
  track.innerHTML = '';
  if (idleCarousel) idleCarousel.stop();

  var interval = parseInt(lgGet('lg_idle_slide_interval', '4000'));
  idleCarousel = lgMakeCarousel(track, banners, interval, 'bg');

  document.getElementById('lgIdleBanner').classList.add('active');
}

function hideIdleBanner() {
  if (!idleBannerVisible) return;
  idleBannerVisible = false;
  if (idleCarousel) { idleCarousel.stop(); idleCarousel = null; }
  document.getElementById('lgIdleBanner').classList.remove('active');
  resetIdleTimer();
}

function resetIdleTimer() {
  clearTimeout(idleTimer);
  var delay = parseInt(lgGet('lg_idle_delay', '30000'));
  idleTimer = setTimeout(showIdleBanner, delay);
}

// Активность засчитываем ТОЛЬКО когда окно карты реально активно:
// курсор на этом мониторе И окно в фокусе (document.hasFocus()).
// События мыши/клавиатуры прилетают лишь окну под курсором, а hasFocus()
// добавляет условие активного окна. Значит действия на других 3 мониторах
// сюда не долетают и больше не мешают баннеру появиться / не убирают его.
function handleActivity() {
  if (!document.hasFocus()) return;
  if (idleBannerVisible) { hideIdleBanner(); } else { resetIdleTimer(); }
}

// Реальные координаты курсора. Нужны, чтобы отсеивать «фантомные» mousemove:
// браузер шлёт mousemove, когда под НЕПОДВИЖНЫМ курсором двигается
// анимированный элемент (карусель нижнего баннера, заставка, фон).
// Без этого таймер простоя сбрасывается бесконечно и баннер не появляется.
var lastMouseX = null, lastMouseY = null;
function onMouseMove(e) {
  if (lastMouseX !== null && e.clientX === lastMouseX && e.clientY === lastMouseY) return;
  lastMouseX = e.clientX;
  lastMouseY = e.clientY;
  handleActivity();
}

function pauseIdleTimer() {
  // Окно потеряло фокус — пользователь на другом мониторе/приложении
  // Останавливаем таймер чтобы баннер не появлялся без причины
  clearTimeout(idleTimer);
}

function resumeIdleTimer() {
  // Окно снова в фокусе — сбрасываем таймер с нуля
  if (!idleBannerVisible) resetIdleTimer();
}

document.addEventListener('mousemove',  onMouseMove, true);
document.addEventListener('keydown',    handleActivity, true);  // клавиатура тоже активность
document.getElementById('lgIdleBanner').addEventListener('mousemove', onMouseMove, true);
document.getElementById('lgIdleBanner').addEventListener('click', hideIdleBanner, true);

// НЕ ставим паузу таймера по blur/focus: карта живёт на отдельном мониторе и
// почти всегда не в фокусе (админ работает в других окнах). Если тормозить
// таймер на blur — баннер вообще не появится. Возврат к карте засчитывается
// как активность через mousemove/keydown/click, уже с проверкой hasFocus().

// Видимость вкладки (свернули браузер / переключили вкладку)
document.addEventListener('visibilitychange', function() {
  if (document.hidden) {
    pauseIdleTimer();
  } else {
    resumeIdleTimer();
  }
});

resetIdleTimer();
