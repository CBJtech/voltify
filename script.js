(() => {
  const menu = document.querySelector('.menu');
  const nav = document.querySelector('#main-nav');
  menu.addEventListener('click', () => {
    const open = menu.getAttribute('aria-expanded') !== 'true';
    menu.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('open', open);
  });
  nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
    nav.classList.remove('open'); menu.setAttribute('aria-expanded', 'false');
  }));

  const topbar = document.querySelector('.topbar');
  const scrollProgress = document.querySelector('#scroll-progress');
  let scrollFrame = 0;
  const updateScrollProgress = () => {
    scrollFrame = 0;
    const range = document.documentElement.scrollHeight - innerHeight;
    scrollProgress.style.transform = `scaleX(${range > 0 ? scrollY / range : 0})`;
    topbar.classList.toggle('scrolled', scrollY > document.querySelector('#home').offsetHeight * .65);
  };
  addEventListener('scroll', () => { if (!scrollFrame) scrollFrame = requestAnimationFrame(updateScrollProgress); }, { passive: true });
  addEventListener('resize', updateScrollProgress, { passive: true });
  updateScrollProgress();

  const heroCta = document.querySelector('.hero-actions .button');
  if (heroCta && matchMedia('(pointer: fine)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    heroCta.addEventListener('pointermove', event => {
      const box = heroCta.getBoundingClientRect();
      const x = (event.clientX - box.left) / box.width - .5;
      const y = (event.clientY - box.top) / box.height - .5;
      heroCta.style.setProperty('--mag-x', `${x * 12}px`);
      heroCta.style.setProperty('--mag-y', `${y * 9}px`);
    });
    heroCta.addEventListener('pointerleave', () => {
      heroCta.style.setProperty('--mag-x', '0px');
      heroCta.style.setProperty('--mag-y', '0px');
    });
  }

  const signalChart = document.querySelector('#signal-chart');
  if (signalChart) {
    const signal = signalChart.closest('.signal');
    const signalLine = document.querySelector('#signal-line');
    const zone = document.querySelector('#signal-zone');
    const cursor = document.querySelector('#signal-cursor');
    const dot = document.querySelector('#signal-dot');
    const tooltip = document.querySelector('#signal-tooltip');
    const setSignalPoint = (x, reveal = true) => {
      const point = signalLine.getPointAtLength(signalLine.getTotalLength() * x / 800);
      const zoneIndex = Math.min(2, Math.floor(x / (800 / 3)));
      zone.setAttribute('x', String(zoneIndex * 800 / 3));
      zone.setAttribute('width', String(800 / 3));
      zone.setAttribute('opacity', reveal ? '.13' : '0');
      cursor.setAttribute('x1', point.x); cursor.setAttribute('x2', point.x); cursor.setAttribute('opacity', reveal ? '.72' : '0');
      dot.setAttribute('cx', point.x); dot.setAttribute('cy', point.y); dot.setAttribute('opacity', reveal ? '1' : '0');
      if (reveal) {
        const hour = Math.round(6 + x / 800 * 18);
        tooltip.textContent = `${String(hour).padStart(2, '0')}:00 · illustrative usage`;
        tooltip.style.setProperty('--signal-x', `${x / 8}%`);
        signal.classList.add('tracking');
      } else signal.classList.remove('tracking');
    };
    signalChart.addEventListener('pointermove', event => {
      const box = signalChart.getBoundingClientRect();
      setSignalPoint(Math.max(0, Math.min(800, (event.clientX - box.left) / box.width * 800)));
    });
    signalChart.addEventListener('pointerleave', () => setSignalPoint(0, false));
    document.querySelectorAll('.vision-points [data-zone]').forEach(button => {
      const highlight = () => setSignalPoint((Number(button.dataset.zone) + .5) * 800 / 3);
      button.addEventListener('pointerenter', highlight);
      button.addEventListener('focus', highlight);
      button.addEventListener('pointerleave', () => setSignalPoint(0, false));
      button.addEventListener('blur', () => setSignalPoint(0, false));
    });
  }

  // Hero film plays forward, seeks smoothly backward, then repeats.
  const heroVideo = document.querySelector('#hero-video');
  const speedSlider = document.querySelector('#hero-speed');
  const speedValue = document.querySelector('#hero-speed-value');
  const heroPlay = document.querySelector('#hero-play');
  if (heroVideo && speedSlider) {
    let speed = Number(speedSlider.value), direction = 1, reverseFrame = 0, reversePosition = 0, reverseStartPosition = 0, reverseStartedAt = 0, lastSeek = 0, userPaused = false;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const reverse = now => {
      reverseFrame = 0;
      if (direction !== -1 || document.hidden || userPaused) return;
      reversePosition = Math.max(0, reverseStartPosition - (now - reverseStartedAt) / 1000 * speed);
      if (now - lastSeek > 45) {
        heroVideo.currentTime = reversePosition;
        lastSeek = now;
      }
      if (reversePosition <= .02) {
        heroVideo.currentTime = 0; direction = 1;
        heroVideo.playbackRate = speed; heroVideo.play().catch(() => {});
        return;
      }
      reverseFrame = requestAnimationFrame(reverse);
    };
    const startReverse = () => {
      direction = -1; heroVideo.pause(); lastSeek = 0;
      reversePosition = heroVideo.duration || heroVideo.currentTime;
      reverseStartPosition = reversePosition; reverseStartedAt = performance.now();
      heroVideo.currentTime = reversePosition;
      heroPlay.textContent = 'Ⅱ'; heroPlay.setAttribute('aria-label', 'Pause product film');
      if (!reverseFrame) reverseFrame = requestAnimationFrame(reverse);
    };
    heroVideo.addEventListener('loadedmetadata', () => {
      heroVideo.playbackRate = speed;
      if (!reduced) heroVideo.play().catch(() => {});
    });
    heroVideo.addEventListener('ended', startReverse);
    heroPlay.addEventListener('click', () => {
      userPaused = !userPaused;
      if (userPaused) {
        heroVideo.pause();
        if (reverseFrame) { cancelAnimationFrame(reverseFrame); reverseFrame = 0; }
        heroPlay.textContent = '▶'; heroPlay.setAttribute('aria-label', 'Play product film');
      } else if (direction === -1) {
        reverseStartPosition = reversePosition; reverseStartedAt = performance.now(); lastSeek = 0;
        heroPlay.textContent = 'Ⅱ'; heroPlay.setAttribute('aria-label', 'Pause product film');
        reverseFrame = requestAnimationFrame(reverse);
      } else {
        heroVideo.playbackRate = speed;
        heroVideo.play().catch(() => {});
        heroPlay.textContent = 'Ⅱ'; heroPlay.setAttribute('aria-label', 'Pause product film');
      }
    });
    speedSlider.addEventListener('input', () => {
      speed = Number(speedSlider.value);
      speedValue.value = `${speed}×`;
      speedValue.textContent = `${speed}×`;
      if (direction === 1) heroVideo.playbackRate = speed;
      else { reverseStartPosition = reversePosition; reverseStartedAt = performance.now(); }
    });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && reverseFrame) { cancelAnimationFrame(reverseFrame); reverseFrame = 0; }
      else if (!document.hidden && direction === -1 && !userPaused && !reverseFrame) {
        reverseStartPosition = reversePosition; reverseStartedAt = performance.now();
        reverseFrame = requestAnimationFrame(reverse);
      }
    });
  }

  // Main film follows cursor position; touch scrubs by dragging and taps jump.
  const scrub = document.querySelector('#product-scrubber');
  const video = document.querySelector('#scrub-video');
  const progress = document.querySelector('#scrub-progress');
  const timeLabel = document.querySelector('#scrub-time');
  const play = document.querySelector('#scrub-play');
  if (scrub && video) {
    let duration = 0, target = 0, raf = 0, dragging = false, originX = 0, originTime = 0;
    const seek = value => {
      if (!duration) return;
      target = Math.max(0, Math.min(duration - .02, value));
      if (!raf) raf = requestAnimationFrame(() => {
        raf = 0;
        if (video.readyState >= 1 && Math.abs(video.currentTime - target) > .045) video.currentTime = target;
        progress.style.width = `${target / duration * 100}%`;
        const sec = Math.floor(target);
        timeLabel.textContent = `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;
      });
    };
    const atPointer = e => {
      const box = scrub.getBoundingClientRect();
      seek(Math.max(0, Math.min(1, (e.clientX - box.left) / box.width)) * duration);
    };
    video.addEventListener('loadedmetadata', () => { duration = video.duration; seek(0); });
    scrub.addEventListener('pointermove', e => {
      if (dragging) {
        const width = scrub.getBoundingClientRect().width;
        seek(originTime + (e.clientX - originX) / width * duration);
      } else if (e.pointerType === 'mouse') atPointer(e);
    });
    scrub.addEventListener('pointerdown', e => {
      if (e.target.closest('button') || e.pointerType === 'mouse') return;
      dragging = true; originX = e.clientX; originTime = target;
      scrub.setPointerCapture(e.pointerId); atPointer(e);
    });
    scrub.addEventListener('pointerup', () => { dragging = false; });
    scrub.addEventListener('pointercancel', () => { dragging = false; });
    scrub.addEventListener('click', e => { if (e.pointerType !== 'mouse' && !e.target.closest('button')) atPointer(e); });
    scrub.addEventListener('keydown', e => {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault(); seek(target + (e.key === 'ArrowRight' ? duration * .025 : -duration * .025));
      }
    });
    play.addEventListener('click', () => {
      if (video.paused) { video.currentTime = target; video.play(); play.innerHTML = 'Ⅱ <b>PAUSE</b>'; }
      else { video.pause(); play.innerHTML = '▶ <b>PLAY</b>'; }
    });
    video.addEventListener('timeupdate', () => {
      if (!video.paused && duration) {
        target = video.currentTime; progress.style.width = `${target / duration * 100}%`;
        const sec = Math.floor(target);
        timeLabel.textContent = `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;
      }
    });
    video.addEventListener('ended', () => { play.innerHTML = '▶ <b>PLAY</b>'; });
  }

  document.querySelectorAll('[data-hover-play]').forEach(clip => {
    const host = clip.closest('.hover-film');
    const start = () => { clip.play().catch(() => {}); host.classList.add('playing'); };
    const stop = () => { clip.pause(); host.classList.remove('playing'); };
    host.addEventListener('mouseenter', start);
    host.addEventListener('mouseleave', stop);
    clip.addEventListener('focus', start);
    clip.addEventListener('blur', stop);
    host.addEventListener('pointerdown', e => {
      if (e.pointerType !== 'touch') return;
      if (clip.paused) start(); else stop();
    });
  });

  const benefits = [
    ['Consumption<br>visibility.', 'A clearer view of electricity use can help people understand how consumption changes through the day.', '1.png', 'A glowing waveform representing electricity consumption visibility'],
    ['Spending<br>awareness.', 'Explore how electricity use may relate to spending, making the cost of everyday choices easier to consider.', '2.png', 'Connected household appliances representing energy spending awareness'],
    ['Consumption<br>history.', 'Put readings in context by exploring how usage changes across days, weeks and months.', '3.png', 'Layered waveforms representing electricity consumption history'],
    ['Usage<br>patterns.', 'Recognise recurring rhythms in electricity use and understand what a typical period could look like.', '4.png', 'Circular energy pattern visualization representing usage patterns'],
    ['Anomaly<br>detection.', 'A future experience could bring unusual consumption patterns to attention for closer inspection.', '5.png', 'Energy signal with a highlighted spike representing anomaly detection'],
    ['Consumption<br>forecasting.', 'Historical usage may help people explore possible future consumption and plan with more perspective.', '6.png', 'Circular projected energy trace representing consumption forecasting']
  ];
  let selected = 0;
  let imageSwap = 0;
  const capabilityTablist = document.querySelector('.benefit-tabs');
  capabilityTablist.setAttribute('role', 'tablist');
  capabilityTablist.setAttribute('aria-label', 'Planned product capabilities');
  capabilityTablist.querySelectorAll('[data-benefit]').forEach((tab, index) => {
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-selected', String(index === selected));
    tab.tabIndex = index === selected ? 0 : -1;
  });
  const selectBenefit = n => {
    selected = (n + benefits.length) % benefits.length;
    const copy = document.querySelector('.benefit-copy');
    copy.classList.remove('changing');
    void copy.offsetWidth;
    copy.classList.add('changing');
    document.querySelector('#benefit-title').innerHTML = benefits[selected][0];
    document.querySelector('#benefit-description').textContent = benefits[selected][1];
    document.querySelector('#benefit-index').textContent = `CAPABILITY ${String(selected + 1).padStart(2, '0')} / 06`;
    const illustration = document.querySelector('#benefit-image');
    const swap = ++imageSwap;
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
    illustration.classList.remove('spin-in', 'spin-out');
    void illustration.offsetWidth;
    illustration.classList.add('spin-out');
    window.setTimeout(() => {
      if (swap !== imageSwap) return;
      illustration.alt = benefits[selected][3];
      illustration.parentElement.querySelector('span').textContent = `VEX / CAPABILITY ${String(selected + 1).padStart(2, '0')}`;
      let revealed = false;
      const reveal = () => {
        if (revealed || swap !== imageSwap) return;
        revealed = true;
        illustration.classList.remove('spin-out');
        void illustration.offsetWidth;
        const finishSpin = event => {
          if (event.animationName !== 'capability-image-spin-in') return;
          illustration.removeEventListener('animationend', finishSpin);
          if (swap === imageSwap) illustration.classList.remove('spin-in');
        };
        illustration.addEventListener('animationend', finishSpin);
        illustration.classList.add('spin-in');
      };
      illustration.addEventListener('load', reveal, { once: true });
      illustration.addEventListener('error', reveal, { once: true });
      illustration.src = `assets/${benefits[selected][2]}`;
      if (illustration.complete && illustration.naturalWidth) reveal();
    }, reducedMotion ? 0 : 600);
    document.querySelectorAll('[data-benefit]').forEach(el => {
      const active = Number(el.dataset.benefit) === selected;
      el.classList.toggle('active', active);
      if (el.matches('.benefit-tabs [data-benefit]')) {
        el.setAttribute('aria-selected', String(active));
        el.tabIndex = active ? 0 : -1;
      }
    });
  };
  document.querySelectorAll('.benefit-tabs [data-benefit],.hotspot').forEach(el => el.addEventListener('click', () => selectBenefit(Number(el.dataset.benefit))));
  document.querySelector('#benefit-prev').addEventListener('click', () => selectBenefit(selected - 1));
  document.querySelector('#benefit-next').addEventListener('click', () => selectBenefit(selected + 1));
  const benefitExplorer = document.querySelector('.benefit-explorer');
  const benefitArt = document.querySelector('.benefit-art');
  let benefitAutoplay = 0;
  const stopBenefitAutoplay = () => {
    if (benefitAutoplay) clearInterval(benefitAutoplay);
    benefitAutoplay = 0;
    benefitExplorer.classList.add('autoplay-paused');
  };
  const startBenefitAutoplay = () => {
    stopBenefitAutoplay();
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || benefitExplorer.matches(':hover') || benefitExplorer.contains(document.activeElement)) return;
    benefitExplorer.classList.remove('autoplay-paused');
    benefitAutoplay = setInterval(() => selectBenefit(selected + 1), 6000);
  };
  benefitExplorer.addEventListener('pointerenter', stopBenefitAutoplay);
  benefitExplorer.addEventListener('pointerleave', startBenefitAutoplay);
  benefitExplorer.addEventListener('focusin', stopBenefitAutoplay);
  benefitExplorer.addEventListener('focusout', event => { if (!benefitExplorer.contains(event.relatedTarget)) startBenefitAutoplay(); });
  benefitExplorer.addEventListener('keydown', event => {
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault(); selectBenefit(selected + (event.key === 'ArrowRight' ? 1 : -1));
      if (event.target.matches('[role="tab"]')) capabilityTablist.querySelector(`[data-benefit="${selected}"]`).focus();
    }
  });
  let swipeStart = null;
  benefitArt.addEventListener('pointerdown', event => {
    if (event.pointerType !== 'touch') return;
    swipeStart = event.clientX;
    benefitArt.setPointerCapture(event.pointerId);
  }, { passive: true });
  benefitArt.addEventListener('pointerup', event => {
    if (swipeStart === null) return;
    const delta = event.clientX - swipeStart;
    if (Math.abs(delta) > 42) selectBenefit(selected + (delta < 0 ? 1 : -1));
    swipeStart = null;
  }, { passive: true });
  benefitArt.addEventListener('pointercancel', () => { swipeStart = null; });
  startBenefitAutoplay();

  const tokenCompare = document.querySelector('#token-compare');
  const tokenVisual = document.querySelector('#token-compare-visual');
  const tokenDivider = document.querySelector('#token-divider');
  const setTokenSplit = value => {
    const split = Math.max(28, Math.min(72, Math.round(value)));
    tokenVisual.style.setProperty('--token-split', `${split}%`);
    tokenDivider.setAttribute('aria-valuenow', String(split));
  };
  tokenDivider.addEventListener('pointerdown', event => {
    event.preventDefault();
    tokenDivider.setPointerCapture(event.pointerId);
    tokenCompare.dataset.focus = 'split';
    const bounds = tokenVisual.getBoundingClientRect();
    setTokenSplit((event.clientX - bounds.left) / bounds.width * 100);
  });
  tokenDivider.addEventListener('pointermove', event => {
    if (!tokenDivider.hasPointerCapture(event.pointerId)) return;
    const bounds = tokenVisual.getBoundingClientRect();
    setTokenSplit((event.clientX - bounds.left) / bounds.width * 100);
  });
  tokenDivider.addEventListener('keydown', event => {
    const current = Number(tokenDivider.getAttribute('aria-valuenow'));
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault(); tokenCompare.dataset.focus = 'split'; setTokenSplit(current + (event.key === 'ArrowRight' ? 3 : -3));
    } else if (event.key === 'Home') {
      event.preventDefault(); tokenCompare.dataset.focus = 'split'; setTokenSplit(28);
    } else if (event.key === 'End') {
      event.preventDefault(); tokenCompare.dataset.focus = 'split'; setTokenSplit(72);
    }
  });
  document.querySelectorAll('[data-token-view]').forEach(button => button.addEventListener('click', () => {
    const requested = button.dataset.tokenView;
    const focus = tokenCompare.dataset.focus === requested ? 'split' : requested;
    tokenCompare.dataset.focus = focus;
    document.querySelectorAll('[data-token-view]').forEach(tab => tab.setAttribute('aria-pressed', String(tab.dataset.tokenView === focus)));
    syncTokenFilms();
  }));
  const tokenFilms = [...document.querySelectorAll('[data-token-video]')];
  const filmIsVisible = film => {
    const panel = film.closest('.token-panel'), bounds = film.getBoundingClientRect();
    return panel.offsetParent !== null && bounds.bottom > 0 && bounds.top < innerHeight;
  };
  const syncTokenFilms = () => tokenFilms.forEach(film => {
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches && !document.hidden && filmIsVisible(film)) film.play().catch(() => {});
    else film.pause();
  });
  tokenFilms.forEach(film => {
    const control = film.parentElement.querySelector('[data-token-toggle]');
    const label = film === tokenFilms[0] ? "today's manual top-up film" : 'planned VEX top-up film';
    const updateControl = () => {
      const playing = !film.paused;
      control.textContent = playing ? 'Ⅱ' : '▶';
      control.setAttribute('aria-pressed', String(playing));
      control.setAttribute('aria-label', `${playing ? 'Pause' : 'Play'} ${label}`);
    };
    film.addEventListener('play', updateControl);
    film.addEventListener('pause', updateControl);
    control.addEventListener('click', () => {
      if (film.paused) film.play().catch(() => {}); else film.pause();
    });
  });
  const tokenFilmObserver = new IntersectionObserver(entries => entries.forEach(entry => {
    const film = entry.target;
    if (entry.isIntersecting && !matchMedia('(prefers-reduced-motion: reduce)').matches && !document.hidden && film.closest('.token-panel').offsetParent !== null) film.play().catch(() => {});
    else film.pause();
  }), { threshold: .28 });
  tokenFilms.forEach(film => tokenFilmObserver.observe(film));
  document.addEventListener('visibilitychange', syncTokenFilms);
  document.querySelector('#token-replay').addEventListener('click', () => tokenFilms.forEach(film => {
    if (!filmIsVisible(film)) return;
    film.currentTime = 0;
    film.play().catch(() => {});
  }));

  const month = {
    week: { use: '42.8', spend: '684', pattern: 'Steady', labels: ['MON','TUE','WED','THU','FRI','SAT','SUN'], line: 'M0 180 C60 160 70 80 130 112 S215 188 270 95 S365 72 420 140 S510 155 560 66 S650 123 700 92 S790 172 900 40' },
    month: { use: '168.4', spend: '2,694', pattern: 'Variable', labels: ['WEEK 1','WEEK 2','WEEK 3','WEEK 4'], line: 'M0 150 C95 122 135 75 210 92 S330 165 415 84 S540 60 615 110 S770 94 900 35' }
  };
  let dashboardChartVisible = false;
  document.querySelectorAll('[data-period]').forEach(btn => btn.addEventListener('click', () => {
    document.querySelectorAll('[data-period]').forEach(b => b.classList.toggle('active', b === btn));
    const d = month[btn.dataset.period], line = document.querySelector('#chart-line');
    const board = document.querySelector('.data-board');
    board.classList.remove('changing');
    void board.offsetWidth;
    board.classList.add('changing');
    line.classList.remove('drawn');
    animateValue(document.querySelector('#consumption-value'), Number(d.use.replace(',', '')));
    animateValue(document.querySelector('#spend-value'), Number(d.spend.replace(',', '')), true);
    document.querySelector('#pattern-value').textContent = d.pattern;
    line.setAttribute('d', d.line);
    document.querySelector('#chart-area').setAttribute('d', `${d.line} L900 240 L0 240Z`);
    document.querySelector('#chart-labels').innerHTML = d.labels.map(x => `<span>${x}</span>`).join('');
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) line.classList.add('drawn');
    else if (dashboardChartVisible) requestAnimationFrame(() => line.classList.add('drawn'));
  }));

  function animateValue(node, target, grouped = false) {
    const start = Number(node.textContent.replace(',', '')) || 0;
    const begin = performance.now();
    const duration = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 650;
    const tick = now => {
      const t = Math.min(1, (now - begin) / duration || 1);
      const eased = 1 - Math.pow(1 - t, 3);
      const value = start + (target - start) * eased;
      node.textContent = grouped ? Math.round(value).toLocaleString('en') : value.toFixed(1);
      if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  // Draw each chart the first time it enters view.
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion) {
    document.querySelectorAll('.signal svg path,#chart-line,.comparison-line').forEach(path => path.classList.add('drawn'));
  } else {
    const chartObserver = new IntersectionObserver(entries => entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.querySelectorAll('.signal svg path,#chart-line,.comparison-line').forEach(path => path.classList.add('drawn'));
      if (entry.target.matches('.vision-layout')) entry.target.classList.add('chart-revealed');
      if (entry.target.matches('.data-board')) dashboardChartVisible = true;
      chartObserver.unobserve(entry.target);
    }), { threshold: .2 });
    document.querySelectorAll('.vision-layout,.data-board,.usage-comparison').forEach(chart => chartObserver.observe(chart));
  }

  const links = document.querySelectorAll('.chapter-rail a');
  const revealObserver = new IntersectionObserver(entries => entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    links.forEach(link => link.classList.toggle('active', link.hash === `#${entry.target.id}` || (entry.target.classList.contains('hero') && link.hash === '#top')));
  }), { rootMargin: '-40% 0px -50% 0px' });
  document.querySelectorAll('main section[id]').forEach(el => revealObserver.observe(el));
  const fadeObserver = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) { entry.target.classList.add('visible'); fadeObserver.unobserve(entry.target); }
  }), { threshold: .08 });
  document.querySelectorAll('.section-number,.vision-layout,.product-intro,.token-intro,.token-compare,.scrub-card,.product-facts,.benefits-heading,.benefit-explorer,.platform-head,.data-board,.connection-heading,.story-films,.flowline,.about-layout,.team-intro,.founders,.contact-layout').forEach(el => fadeObserver.observe(el));
  document.querySelectorAll('.story-films article,.product-facts>div,.principles>div').forEach((el, index) => el.style.setProperty('--stagger', `${index * 90}ms`));
  if (reduceMotion) document.querySelectorAll('.section-number,.vision-layout,.product-intro,.token-intro,.token-compare,.scrub-card,.product-facts,.benefits-heading,.benefit-explorer,.platform-head,.data-board,.connection-heading,.story-films,.flowline,.about-layout,.team-intro,.founders,.contact-layout').forEach(el => el.classList.add('visible'));
})();
