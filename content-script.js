(() => {
  const showSpeedToast = (speed) => {
    const player = document.getElementById('movie_player') || document.body;
    let toast = document.getElementById('yt-speed-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'yt-speed-toast';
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
    const speedText = speed === 1 ? 'Normal' : `${speed.toFixed(2)}x`;
    toast.textContent = `Speed: ${speedText}`;
    toast.style.opacity = '1';
    if (toast.timeoutId) clearTimeout(toast.timeoutId);
    toast.timeoutId = setTimeout(() => { toast.style.opacity = '0'; }, 800);
  };

  const showQualityToast = (quality) => {
    const player = document.getElementById('movie_player') || document.body;
    let toast = document.getElementById('yt-quality-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'yt-quality-toast';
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
    toast.textContent = `Quality: ${quality}`;
    toast.style.opacity = '1';
    if (toast.timeoutId) clearTimeout(toast.timeoutId);
    toast.timeoutId = setTimeout(() => { toast.style.opacity = '0'; }, 800);
  };

  const isTextInputActive = () => {
    const a = document.activeElement;
    return a && (
      a.tagName === 'INPUT' ||
      a.tagName === 'TEXTAREA' ||
      a.isContentEditable ||
      a.getAttribute('contenteditable') === 'true' ||
      a.closest('[contenteditable="true"]')
    );
  };

  let focusTimer = null;
  const recoverPageFocus = () => {
    if (focusTimer) clearTimeout(focusTimer);
    focusTimer = setTimeout(() => {
      if (isTextInputActive()) return;
      if (document.activeElement && document.activeElement !== document.body) return;
      if (document.body) document.body.focus();
    }, 80);
  };

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) recoverPageFocus();
  });

  window.addEventListener('focus', recoverPageFocus);

  const handleEvent = (e) => {
    if (!e.isTrusted) return;

    if (e.altKey && !e.ctrlKey && !e.metaKey && e.key && e.key.toLowerCase() === 'd') {
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();

      if (e.type === 'keydown') {
        const searchInput = document.querySelector('input[id="search"], input[name="search_query"]');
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

    if (isTextInputActive()) return;

    const isDigitKey = e.code && e.code.startsWith('Digit');
    const isNumberKey = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'].includes(e.key);
    if (isNumberKey && !isDigitKey) return;

    const keys = [
      'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight',
      '[', ']', '\\',
      '0', '1', '2', '3', '4', '5', '6', '7', '8', '9'
    ];
    if (!keys.includes(e.key)) return;

    e.preventDefault();
    e.stopPropagation();
    e.stopImmediatePropagation();

    if (e.type !== 'keydown') return;
    if (e.repeat && !['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) return;

    const player = document.getElementById('movie_player');
    if (!player) return;

    if (isNumberKey) {
      const qualityMap = {
        '1': 'tiny', '2': 'small', '3': 'medium', '4': 'large',
        '5': 'hd720', '6': 'hd1080', '7': 'hd1440', '8': 'hd2160',
        '9': 'highres', '0': 'auto'
      };
      const targetQuality = qualityMap[e.key];
      const availableLevels = player.getAvailableQualityLevels ? player.getAvailableQualityLevels() : [];
      let finalQuality = targetQuality;

      if (targetQuality !== 'auto' && availableLevels.length > 0 && !availableLevels.includes(targetQuality)) {
        const ordered = ['highres', 'hd2880', 'hd2160', 'hd1440', 'hd1080', 'hd720', 'large', 'medium', 'small', 'tiny'];
        const idx = ordered.indexOf(targetQuality);
        let found = false;
        for (let i = idx; i < ordered.length; i++) {
          if (availableLevels.includes(ordered[i])) { finalQuality = ordered[i]; found = true; break; }
        }
        if (!found) {
          for (let i = idx - 1; i >= 0; i--) {
            if (availableLevels.includes(ordered[i])) { finalQuality = ordered[i]; break; }
          }
        }
      }

      if (player.setPlaybackQualityRange) {
        player.setPlaybackQualityRange(finalQuality, finalQuality);
      } else if (player.setPlaybackQuality) {
        player.setPlaybackQuality(finalQuality);
      }

      const friendlyNames = {
        'highres': 'Highest Quality', 'hd2880': '5K', 'hd2160': '4K',
        'hd1440': '1440p', 'hd1080': '1080p', 'hd720': '720p',
        'large': '480p', 'medium': '360p', 'small': '240p', 'tiny': '144p', 'auto': 'Auto (Best)'
      };
      showQualityToast(friendlyNames[finalQuality] || finalQuality);

    } else if (e.key === 'ArrowUp' && e.ctrlKey) {
      for (let i = 0; i < 5; i++) {
        player.dispatchEvent(new KeyboardEvent(e.type, { key: 'ArrowUp', code: 'ArrowUp', keyCode: 38, which: 38, bubbles: true, cancelable: true, repeat: e.repeat }));
      }
    } else if (e.key === 'ArrowDown' && e.ctrlKey) {
      for (let i = 0; i < 5; i++) {
        player.dispatchEvent(new KeyboardEvent(e.type, { key: 'ArrowDown', code: 'ArrowDown', keyCode: 40, which: 40, bubbles: true, cancelable: true, repeat: e.repeat }));
      }
    } else if (e.key === '[') {
      const newRate = Math.max(0.25, player.getPlaybackRate() - 0.25);
      player.setPlaybackRate(newRate);
      showSpeedToast(newRate);
    } else if (e.key === ']') {
      const newRate = Math.min(16, player.getPlaybackRate() + 0.25);
      player.setPlaybackRate(newRate);
      showSpeedToast(newRate);
    } else if (e.key === '\\') {
      player.setPlaybackRate(1.0);
      showSpeedToast(1.0);
    } else {
      player.dispatchEvent(new KeyboardEvent(e.type, {
        key: e.key, code: e.code, keyCode: e.keyCode, which: e.which, bubbles: true, cancelable: true, repeat: e.repeat
      }));
    }
  };

  window.addEventListener('keydown', handleEvent, true);
  window.addEventListener('keyup', handleEvent, true);
  window.addEventListener('keypress', handleEvent, true);
})();
