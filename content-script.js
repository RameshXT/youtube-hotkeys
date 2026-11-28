(() => {
  const HOTKEYS = [
    'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight',
    '[', ']', '\\',
    '0', '1', '2', '3', '4', '5', '6', '7', '8', '9'
  ];

  const QUALITY_MAP = {
    '1': 'tiny', '2': 'small', '3': 'medium', '4': 'large',
    '5': 'hd720', '6': 'hd1080', '7': 'hd1440', '8': 'hd2160',
    '9': 'highres', '0': 'auto'
  };

  const QUALITY_ORDER = ['highres', 'hd2880', 'hd2160', 'hd1440', 'hd1080', 'hd720', 'large', 'medium', 'small', 'tiny'];

  const FRIENDLY_NAMES = {
    'highres': 'Highest Quality', 'hd2880': '5K', 'hd2160': '4K',
    'hd1440': '1440p', 'hd1080': '1080p', 'hd720': '720p',
    'large': '480p', 'medium': '360p', 'small': '240p', 'tiny': '144p', 'auto': 'Auto (Best)'
  };

  const showToast = (id, text) => {
    const player = document.getElementById('movie_player') || document.body;
    if (!player) return;

    let toast = document.getElementById(id);
    if (!toast) {
      toast = document.createElement('div');
      toast.id = id;
      toast.style.position = 'absolute';
      toast.style.top = '12%';
      toast.style.left = '50%';
      toast.style.transform = 'translate(-50%, -50%)';
      toast.style.padding = '10px 20px';
      toast.style.background = 'rgba(0, 0, 0, 0.75)';
      toast.style.color = '#ffffff';
      toast.style.borderRadius = '20px';
      toast.style.fontFamily = 'Roboto, Arial, sans-serif';
      toast.style.fontSize = '18px';
      toast.style.fontWeight = 'bold';
      toast.style.zIndex = '2147483647';
      toast.style.pointerEvents = 'none';
      toast.style.transition = 'opacity 0.2s ease';
      player.appendChild(toast);
    }

    toast.textContent = text;
    toast.style.opacity = '1';

    if (toast.timeoutId) clearTimeout(toast.timeoutId);
    toast.timeoutId = setTimeout(() => { toast.style.opacity = '0'; }, 800);
  };

  const showSpeedToast = (speed) => {
    const speedText = speed === 1 ? 'Normal' : `${speed.toFixed(2)}x`;
    showToast('yt-speed-toast', `Speed: ${speedText}`);
  };

  const showQualityToast = (quality) => {
    showToast('yt-quality-toast', `Quality: ${quality}`);
  };

  const wakeUpControls = (player) => {
    if (typeof player.wakeUpControls === 'function') {
      player.wakeUpControls();
    } else {
      player.dispatchEvent(new MouseEvent('mousemove', { bubbles: true, cancelable: true, clientX: 100, clientY: 100 }));
    }
  };

  const updateSpeed = (player, nextRateFn) => {
    if (typeof player.getPlaybackRate !== 'function' || typeof player.setPlaybackRate !== 'function') return;
    const target = nextRateFn(player.getPlaybackRate());
    player.setPlaybackRate(target);
    const actual = player.getPlaybackRate();
    showSpeedToast(typeof actual === 'number' ? actual : target);
  };

  const isTextInputActive = (e) => {
    const isEditable = (el) =>
      el instanceof Element && (
        el.tagName === 'INPUT' ||
        el.tagName === 'TEXTAREA' ||
        el.tagName === 'SELECT' ||
        el.isContentEditable ||
        el.getAttribute('contenteditable') === 'true' ||
        el.getAttribute('role') === 'textbox' ||
        Boolean(el.closest('[contenteditable="true"]'))
      );

    if (isEditable(document.activeElement)) return true;
    const path = typeof e?.composedPath === 'function' ? e.composedPath() : [];
    return path.some(isEditable);
  };

  let focusTimer = null;
  const recoverPageFocus = () => {
    if (focusTimer) clearTimeout(focusTimer);
    focusTimer = setTimeout(() => {
      if (isTextInputActive()) return;
      if (document.activeElement && document.activeElement !== document.body) return;
      document.body?.focus();
    }, 80);
  };

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) recoverPageFocus();
  });

  window.addEventListener('focus', recoverPageFocus);

  const handleEvent = (e) => {
    if (!e.isTrusted) return;

    if (e.altKey && !e.ctrlKey && !e.metaKey && e.key?.toLowerCase() === 'd') {
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();

      if (e.type === 'keydown') {
        const searchInput = document.querySelector('input[id="search"], input[name="search_query"], yt-searchbox-component input');
        if (searchInput) {
          searchInput.focus();
          try {
            const valLen = searchInput.value.length;
            searchInput.setSelectionRange(valLen, valLen);
          } catch (err) {
          }
        }
      }
      return;
    }

    if (isTextInputActive(e)) return;

    const isDigitKey = e.code?.startsWith('Digit');
    const isNumberKey = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'].includes(e.key);
    if (isNumberKey && !isDigitKey) return;
    if (isNumberKey && (e.ctrlKey || e.altKey || e.metaKey || e.shiftKey)) return;

    if (!HOTKEYS.includes(e.key)) return;

    e.preventDefault();
    e.stopPropagation();
    e.stopImmediatePropagation();

    if (e.type !== 'keydown') return;
    if (e.repeat && !['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) return;

    const player = document.getElementById('movie_player');
    if (!player) return;

    wakeUpControls(player);

    if (isNumberKey) {
      const targetQuality = QUALITY_MAP[e.key];
      const availableLevels = typeof player.getAvailableQualityLevels === 'function' ? player.getAvailableQualityLevels() : [];
      let finalQuality = targetQuality;

      if (targetQuality !== 'auto' && availableLevels.length > 0 && !availableLevels.includes(targetQuality)) {
        const idx = QUALITY_ORDER.indexOf(targetQuality);
        let found = false;

        for (let i = idx; i < QUALITY_ORDER.length; i++) {
          if (availableLevels.includes(QUALITY_ORDER[i])) {
            finalQuality = QUALITY_ORDER[i];
            found = true;
            break;
          }
        }
        if (!found) {
          for (let i = idx - 1; i >= 0; i--) {
            if (availableLevels.includes(QUALITY_ORDER[i])) {
              finalQuality = QUALITY_ORDER[i];
              break;
            }
          }
        }
      }

      if (typeof player.setPlaybackQualityRange === 'function') {
        player.setPlaybackQualityRange(finalQuality, finalQuality);
      } else if (typeof player.setPlaybackQuality === 'function') {
        player.setPlaybackQuality(finalQuality);
      }

      showQualityToast(FRIENDLY_NAMES[finalQuality] || finalQuality);

    } else if (e.key === 'ArrowUp' && e.ctrlKey) {
      for (let i = 0; i < 5; i++) {
        player.dispatchEvent(new KeyboardEvent(e.type, { key: 'ArrowUp', code: 'ArrowUp', keyCode: 38, which: 38, bubbles: true, cancelable: true, repeat: e.repeat }));
      }
    } else if (e.key === 'ArrowDown' && e.ctrlKey) {
      for (let i = 0; i < 5; i++) {
        player.dispatchEvent(new KeyboardEvent(e.type, { key: 'ArrowDown', code: 'ArrowDown', keyCode: 40, which: 40, bubbles: true, cancelable: true, repeat: e.repeat }));
      }
    } else if (e.key === 'ArrowRight' && (e.ctrlKey || e.shiftKey)) {
      const times = e.shiftKey ? 12 : 6;
      for (let i = 0; i < times; i++) {
        player.dispatchEvent(new KeyboardEvent(e.type, { key: 'ArrowRight', code: 'ArrowRight', keyCode: 39, which: 39, bubbles: true, cancelable: true, repeat: e.repeat }));
      }
    } else if (e.key === 'ArrowLeft' && (e.ctrlKey || e.shiftKey)) {
      const times = e.shiftKey ? 12 : 6;
      for (let i = 0; i < times; i++) {
        player.dispatchEvent(new KeyboardEvent(e.type, { key: 'ArrowLeft', code: 'ArrowLeft', keyCode: 37, which: 37, bubbles: true, cancelable: true, repeat: e.repeat }));
      }
    } else if (e.key === '[') {
      updateSpeed(player, (r) => Math.max(0.25, r - 0.25));
    } else if (e.key === ']') {
      updateSpeed(player, (r) => Math.min(16, r + 0.25));
    } else if (e.key === '\\') {
      updateSpeed(player, () => 1.0);
    } else {
      player.dispatchEvent(new KeyboardEvent(e.type, {
        key: e.key, code: e.code, keyCode: e.keyCode, which: e.which, bubbles: true, cancelable: true, repeat: e.repeat
      }));
    }
  };

  window.addEventListener('keydown', handleEvent, true);
})();
