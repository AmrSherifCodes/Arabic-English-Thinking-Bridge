(function () {
  try {
    var LIGHT_THEMES = {
      'warm-daylight': true,
      'alexandria-sea-breeze': true,
      'warm-parchment': true,
      'olive-academic': true,
      'daylight-cyan': true,
    };
    var THEME_MAP = {
      'midnight-navy': 'midnight-navy',
      'warm-daylight': 'warm-daylight',
      'amoled-obsidian': 'amoled-obsidian',
      'alexandria-sea-breeze': 'alexandria-sea-breeze',
      'midnight-gold': 'midnight-gold',
      'warm-parchment': 'warm-parchment',
      'chemistry-neon-dark': 'chemistry-neon-dark',
      'olive-academic': 'olive-academic',
      'daylight-cyan': 'warm-daylight',
      'midnight-cyan': 'midnight-navy',
      'noir-mono': 'amoled-obsidian',
      'royal-emerald': 'midnight-navy',
    };
    var savedV10 = localStorage.getItem('tb.theme.v10');
    var prefersDark = false;
    try {
      prefersDark = Boolean(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
    } catch (e) { }
    var theme = THEME_MAP[savedV10] || (prefersDark ? 'midnight-navy' : 'warm-daylight');
    var isLight = Boolean(LIGHT_THEMES[theme]);

    document.documentElement.classList.remove('light', 'dark', 'theme-emerald', 'theme-sapphire');
    document.documentElement.classList.add(isLight ? 'light' : 'dark');
    document.documentElement.setAttribute('data-theme', theme);
    document.documentElement.style.colorScheme = isLight ? 'light' : 'dark';
    var themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) {
      themeMeta.setAttribute('content', isLight ? '#F7F3EA' : '#141210');
    }

    var uiModeRaw = localStorage.getItem('tb.ui_mode') || localStorage.getItem('tb.uiMode');
    if (uiModeRaw === 'simple' || uiModeRaw === 'easy') {
      document.documentElement.classList.add('tb-simple-mode');
      document.documentElement.setAttribute('data-ui-mode', 'easy');
    } else if (uiModeRaw === 'standard' || uiModeRaw === 'pro') {
      document.documentElement.classList.remove('tb-simple-mode');
      document.documentElement.setAttribute('data-ui-mode', uiModeRaw);
    }
  } catch (e) { }

  setTimeout(function () {
    var root = document.getElementById('root');
    if (root && document.documentElement.dataset.appReady !== 'true') {
      var msg = document.createElement('div');
      msg.dir = 'rtl';
      msg.lang = 'ar';
      msg.style.cssText = 'padding:2rem;text-align:center;font-family:Readex Pro,sans-serif;color:var(--ink,#F2EAE0);background:var(--bg,#141210);';
      var p1 = document.createElement('p');
      p1.textContent = 'التطبيق مش بيفتح على جهازك. جرّب تقفله وتفتحه تاني.';
      var p2 = document.createElement('p');
      p2.appendChild(document.createTextNode('لو المشكلة كملت، ابعتلنا على '));
      var link = document.createElement('a');
      link.href = 'https://github.com/AmrSherifCodes/Arabic-English-Thinking-Bridge/issues';
      link.style.cssText = 'color:#D96B43;font-weight:bold';
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.textContent = 'الدعم الفني على GitHub';
      p2.appendChild(link);
      msg.appendChild(p1);
      msg.appendChild(p2);
      root.appendChild(msg);
    }
  }, 3000);
})();
