(function() {
  var keys = [
    'lg_bottom_banners', 'lg_banner_interval',
    'lg_idle_banners', 'lg_idle_delay', 'lg_idle_slide_interval',
    'lg_bg_type', 'lg_bg_color1', 'lg_bg_color2', 'lg_bg_color3', 'lg_bg_angle', 'lg_bg_image_url',
    'lg_top_text', 'lg_top_align', 'lg_top_bg_color', 'lg_top_bg_opacity',
    'lg_top_font_color', 'lg_top_font_size', 'lg_top_height',
    'lg_top_pos_x', 'lg_top_pos_y', 'lg_top_width',
    'lg_seat_free', 'lg_seat_free_bg', 'lg_seat_busy', 'lg_seat_border'
  ];
  chrome.storage.local.get(keys, function(result) {
    keys.forEach(function(k) {
      if (result[k] !== undefined) localStorage.setItem(k, result[k]);
    });
  });
  chrome.storage.onChanged.addListener(function(changes) {
    Object.keys(changes).forEach(function(k) {
      if (keys.indexOf(k) !== -1) localStorage.setItem(k, changes[k].newValue);
    });
  });
})();
