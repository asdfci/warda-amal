/* ============================================================
   وردة أمل — App Logic
   ------------------------------------------------------------
   • Hash-based routing (no build tools, no framework)
   • Personalized greeting, light/dark theme, Hijri date
   • Pages: home · quotes · stories · videos · messages · mood ·
            favorites · reminder · about · more · breathing ·
            tasbih · gratitude · letters · settings
   • Persistence: localStorage for everything
   ============================================================ */

(function () {
  const {
    CATEGORIES, QUOTES, STORIES, VIDEOS, LOVE_MESSAGES, MOODS,
    DHIKR_PRESETS, HIJRI_MONTHS, MEMORIES
  } = window.APP_DATA;

  /* ---------- Storage helpers ---------- */
  const STORE = {
    get(key, fallback) {
      try { return JSON.parse(localStorage.getItem('warda:' + key)) ?? fallback; }
      catch { return fallback; }
    },
    set(key, val) { localStorage.setItem('warda:' + key, JSON.stringify(val)); }
  };

  const state = {
    route:           'home',
    favorites:       STORE.get('favorites', []),
    moodLog:         STORE.get('moodLog', []),
    reminder:        STORE.get('reminder', ''),
    activeCategory:  'all',
    name:            STORE.get('name', ''),
    theme:           STORE.get('theme', 'auto'),
    tasbihCount:     STORE.get('tasbihCount', 0),
    tasbihDhikr:     STORE.get('tasbihDhikr', 'subhan'),
    gratitudeLog:    STORE.get('gratitudeLog', []),
    letters:         STORE.get('letters', [])
  };

  /* ---------- Tiny DOM helpers ---------- */
  const $ = (sel, root = document) => root.querySelector(sel);
  const el = (tag, attrs = {}, ...children) => {
    const n = document.createElement(tag);
    for (const k in attrs) {
      if (k === 'class')      n.className = attrs[k];
      else if (k === 'html')  n.innerHTML = attrs[k];
      else if (k.startsWith('on')) n.addEventListener(k.slice(2), attrs[k]);
      else n.setAttribute(k, attrs[k]);
    }
    for (const c of children.flat()) {
      if (c == null || c === false) continue;
      n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
    }
    return n;
  };
  const escapeHTML = (s) => String(s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const safeUrl = (u) => {
    if (!u) return null;
    try {
      const url = new URL(u, location.href);
      return ['http:', 'https:', 'mailto:'].includes(url.protocol) ? url.href : null;
    } catch { return null; }
  };

  /* ---------- Toast ---------- */
  let toastTimer;
  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 1800);
  }

  /* ---------- Theme ---------- */
  function applyTheme() {
    const t = state.theme;
    const wantsDark = t === 'dark'
      || (t === 'auto' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.setAttribute('data-theme', wantsDark ? 'dark' : 'light');
    document.querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', wantsDark ? '#251a20' : '#e91e63');
  }
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
    if (state.theme === 'auto') applyTheme();
  });

  /* ---------- Hijri date ---------- */
  function hijriToday() {
    try {
      const fmt = new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura', {
        day: 'numeric', month: 'numeric', year: 'numeric'
      });
      const parts = fmt.formatToParts(new Date());
      const get = (t) => parts.find(p => p.type === t)?.value;
      const day   = get('day');
      const month = parseInt(get('month'), 10);
      const year  = get('year');
      const monthName = HIJRI_MONTHS[(month - 1) % 12] || '';
      return `${day} ${monthName} ${year}هـ`;
    } catch {
      return '';
    }
  }

  /* ---------- Daily quote ---------- */
  function todayKey() {
    const d = new Date();
    return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
  }
  function getDailyQuote() {
    const key = todayKey();
    let h = 0;
    for (let i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) >>> 0;
    return QUOTES[h % QUOTES.length];
  }

  /* ---------- Favorites ---------- */
  function isFav(id) { return state.favorites.includes(id); }
  function toggleFav(id) {
    if (isFav(id)) {
      state.favorites = state.favorites.filter(x => x !== id);
      toast('أُزيلت من المفضلة');
    } else {
      state.favorites = [...state.favorites, id];
      toast('أُضيفت إلى المفضلة 🌸');
    }
    STORE.set('favorites', state.favorites);
    render();
  }

  /* ---------- Share / share-card ---------- */
  async function shareQuote(q) {
    const text = `"${q.quote}"\n\n— ${q.author}\n(${q.sourceName})`;
    try {
      if (navigator.share) await navigator.share({ title: 'وردة أمل', text });
      else { await navigator.clipboard.writeText(text); toast('تمَّ نسخ الاقتباس 💗'); }
    } catch (_) {}
  }

  function generateQuoteCard(q) {
    const size = 1080;
    const canvas = document.createElement('canvas');
    canvas.width = size; canvas.height = size;
    const ctx = canvas.getContext('2d');

    // Background gradient
    const grad = ctx.createLinearGradient(0, 0, size, size);
    grad.addColorStop(0, '#ffe4ec');
    grad.addColorStop(1, '#fbcfe0');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    // Soft decorative flower
    ctx.font = '420px serif';
    ctx.globalAlpha = 0.12;
    ctx.textAlign = 'left';
    ctx.fillText('🌸', -60, 380);
    ctx.globalAlpha = 1;

    // Inner white rounded card
    const pad = 80;
    const r = 60;
    ctx.fillStyle = 'rgba(255,255,255,0.78)';
    roundRect(ctx, pad, pad, size - pad * 2, size - pad * 2, r); ctx.fill();

    // App brand line
    ctx.fillStyle = '#b83a68';
    ctx.font = 'bold 38px Tajawal, Arial';
    ctx.textAlign = 'center';
    ctx.direction = 'rtl';
    ctx.fillText('🌸 وردة أمل', size / 2, pad + 90);

    // Quote text (wrap)
    ctx.fillStyle = '#4a3a44';
    ctx.font = 'bold 56px Amiri, "Tajawal", serif';
    const maxWidth = size - pad * 2 - 80;
    const lines = wrapArabic(ctx, q.quote, maxWidth);
    const lineH = 88;
    const totalH = lines.length * lineH;
    let y = (size - totalH) / 2 + 30;
    for (const line of lines) { ctx.fillText(line, size / 2, y); y += lineH; }

    // Author + source
    ctx.fillStyle = '#7a6a72';
    ctx.font = '32px Tajawal, Arial';
    ctx.fillText('— ' + q.author, size / 2, size - pad - 120);
    ctx.font = '24px Tajawal, Arial';
    ctx.fillText(q.sourceName, size / 2, size - pad - 70);

    return canvas;
  }
  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y,     x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x,     y + h, r);
    ctx.arcTo(x,     y + h, x,     y,     r);
    ctx.arcTo(x,     y,     x + w, y,     r);
    ctx.closePath();
  }
  function wrapArabic(ctx, text, maxWidth) {
    const words = text.split(/\s+/);
    const lines = [];
    let line = '';
    for (const w of words) {
      const trial = line ? (line + ' ' + w) : w;
      if (ctx.measureText(trial).width > maxWidth && line) {
        lines.push(line); line = w;
      } else line = trial;
    }
    if (line) lines.push(line);
    return lines;
  }

  function openShareCard(q) {
    const canvas = generateQuoteCard(q);
    canvas.toBlob(async (blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);

      const tryShare = async () => {
        if (navigator.canShare && navigator.canShare({ files: [new File([blob], 'warda.png', { type: 'image/png' })] })) {
          try {
            await navigator.share({
              files: [new File([blob], 'warda.png', { type: 'image/png' })],
              title: 'وردة أمل',
              text: q.quote
            });
            return true;
          } catch { /* fallthrough */ }
        }
        return false;
      };
      const downloadIt = () => {
        const a = document.createElement('a');
        a.href = url;
        a.download = 'warda-amal-quote.png';
        a.click();
      };

      const modal = el('div', { class: 'modal-backdrop', onclick: (e) => {
        if (e.target.classList.contains('modal-backdrop')) close();
      }},
        el('div', { class: 'modal-box' },
          el('img', { src: url, alt: 'بطاقة الاقتباس' }),
          el('div', { class: 'modal-actions' },
            el('button', { class: 'btn btn-primary', onclick: async () => {
              const ok = await tryShare();
              if (!ok) { downloadIt(); toast('تمَّ حفظ البطاقة 💗'); }
            }}, '📤 مشاركة'),
            el('button', { class: 'btn btn-soft', onclick: () => { downloadIt(); toast('تمَّ حفظ البطاقة 💗'); }},
              '⬇️ حفظ صورة')
          ),
          el('button', { class: 'modal-close', onclick: () => close() }, 'إغلاق')
        )
      );
      function close() { URL.revokeObjectURL(url); modal.remove(); }
      document.body.appendChild(modal);
    }, 'image/png');
  }

  /* ---------- Confetti (tiny canvas burst) ---------- */
  function confetti() {
    const c = document.createElement('canvas');
    c.className = 'confetti-canvas';
    c.width = innerWidth; c.height = innerHeight;
    document.body.appendChild(c);
    const ctx = c.getContext('2d');
    const colors = ['#ec6c97', '#f48fb1', '#fbcfe0', '#b83a68', '#fff5f8'];
    const N = 80;
    const parts = Array.from({ length: N }, () => ({
      x: innerWidth / 2 + (Math.random() - 0.5) * 60,
      y: innerHeight / 2,
      vx: (Math.random() - 0.5) * 14,
      vy: Math.random() * -16 - 4,
      g: 0.5,
      r: 4 + Math.random() * 4,
      col: colors[Math.floor(Math.random() * colors.length)],
      rot: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 0.3
    }));
    let frames = 0;
    function tick() {
      frames++;
      ctx.clearRect(0, 0, c.width, c.height);
      for (const p of parts) {
        p.vy += p.g; p.x += p.vx; p.y += p.vy; p.rot += p.vr;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
        ctx.fillStyle = p.col; ctx.fillRect(-p.r, -p.r, p.r * 2, p.r * 2);
        ctx.restore();
      }
      if (frames < 110) requestAnimationFrame(tick);
      else c.remove();
    }
    tick();
  }

  /* ---------- Common quote card ---------- */
  function quoteCard(q) {
    const fav = isFav(q.id);
    return el('article', { class: 'quote-card' },
      el('p', { class: 'quote-text', html: escapeHTML(q.quote).replace(/\n/g, '<br/>') }),
      el('div', { class: 'quote-meta' },
        el('div', { class: 'quote-source' },
          el('span', { class: 'label' }, 'المصدر: '),
          (safeUrl(q.sourceUrl)
            ? el('a', { href: safeUrl(q.sourceUrl), target: '_blank', rel: 'noopener noreferrer' },
                `${q.author} · ${q.sourceName}`)
            : document.createTextNode(`${q.author} · ${q.sourceName}`)),
          q.verified === false
            ? el('span', { class: 'badge', style: 'margin-inline-start:8px;' }, 'رسالة أصلية')
            : null
        ),
        el('div', { class: 'quote-actions' },
          el('button', {
            class: 'icon-btn' + (fav ? ' active' : ''),
            'aria-label': fav ? 'إزالة من المفضلة' : 'إضافة إلى المفضلة',
            onclick: () => toggleFav(q.id),
            html: heartSvg(fav)
          }),
          el('button', {
            class: 'icon-btn',
            'aria-label': 'بطاقة قابلة للمشاركة',
            onclick: () => openShareCard(q),
            html: cardSvg()
          }),
          el('button', {
            class: 'icon-btn',
            'aria-label': 'مشاركة',
            onclick: () => shareQuote(q),
            html: shareSvg()
          })
        )
      )
    );
  }
  function heartSvg(filled) {
    return `<svg viewBox="0 0 24 24" width="20" height="20" fill="${filled ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>`;
  }
  function shareSvg() {
    return `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><polyline points="16 6 12 2 8 6"/><line x1="12" y1="2" x2="12" y2="15"/></svg>`;
  }
  function cardSvg() {
    return `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="3"/><path d="M7 9h10M7 13h6"/></svg>`;
  }

  /* ---------- Lightbox ---------- */
  function openLightbox(memory, fromIndex = 0) {
    let idx = fromIndex;
    const img = el('img', { src: memory.src, alt: memory.caption });
    const cap = el('div', { class: 'lightbox-caption' }, memory.caption);
    function showAt(i) {
      idx = (i + MEMORIES.length) % MEMORIES.length;
      img.src = MEMORIES[idx].src;
      cap.textContent = MEMORIES[idx].caption;
    }
    const box = el('div', { class: 'lightbox', onclick: (e) => {
      if (e.target.classList.contains('lightbox') || e.target.classList.contains('lightbox-close')) close();
      else showAt(idx + 1);  // tap image → next
    }},
      el('button', { class: 'lightbox-close', 'aria-label': 'إغلاق' }, '×'),
      img, cap
    );
    function close() { box.remove(); document.removeEventListener('keydown', onKey); }
    function onKey(e) {
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowRight') showAt(idx - 1);   // RTL: right=prev
      else if (e.key === 'ArrowLeft')  showAt(idx + 1);   // RTL: left=next
    }
    document.addEventListener('keydown', onKey);
    document.body.appendChild(box);
  }

  /* ---------- Memories slider component ---------- */
  function memoriesSlider({ withHeader = true } = {}) {
    if (!MEMORIES?.length) return el('div', {});

    const dotsWrap = el('div', { class: 'slider-dots' });
    const dots = MEMORIES.map((_, i) => {
      const d = el('div', { class: 'slider-dot' + (i === 0 ? ' active' : '') });
      dotsWrap.appendChild(d);
      return d;
    });

    const slides = MEMORIES.map((m, i) => el('div', {
      class: 'slide',
      onclick: () => openLightbox(m, i)
    },
      el('div', { class: 'slide-image-wrap' },
        el('img', { src: m.src, alt: m.caption, loading: 'lazy' })),
      el('div', { class: 'slide-caption' },
        el('div', { class: 'title' }, m.caption),
        el('div', { class: 'sub' }, m.sub || ''))
    ));

    const track = el('div', { class: 'slider' }, ...slides);

    // Update dots based on which slide is centered
    track.addEventListener('scroll', () => {
      const tr = track.getBoundingClientRect();
      const cx = tr.left + tr.width / 2;
      let best = 0, bestDist = Infinity;
      slides.forEach((s, i) => {
        const r = s.getBoundingClientRect();
        const dist = Math.abs(r.left + r.width / 2 - cx);
        if (dist < bestDist) { bestDist = dist; best = i; }
      });
      dots.forEach((d, i) => d.classList.toggle('active', i === best));
    }, { passive: true });

    const wrap = el('section', { class: 'memories-section' });
    if (withHeader) {
      wrap.appendChild(el('div', { class: 'memories-header' },
        el('h2', {}, '🌸 لحظاتٌ من قلبكِ'),
        el('button', { class: 'see-all', onclick: () => navigate('memories') }, 'كل الصور ›')
      ));
    }
    wrap.appendChild(track);
    wrap.appendChild(dotsWrap);
    return wrap;
  }

  /* ============================================================
     PAGES
     ============================================================ */

  function pageHome() {
    const q = getDailyQuote();
    const hour = new Date().getHours();
    const partOfDay = hour < 12 ? 'صباح الورد 🌷'
                    : hour < 18 ? 'مساء الخير 🌸'
                    : 'ليلة هادئة 🌙';
    const greeting = state.name ? `${partOfDay}، يا ${state.name}` : partOfDay;

    const hero = el('section', { class: 'hero' },
      el('div', { class: 'hero-greeting' }, greeting),
      el('p', { class: 'hero-quote', html: '«' + escapeHTML(q.quote).replace(/\n/g, '<br/>') + '»' }),
      el('div', { class: 'hero-source' }, `— ${q.author} · ${q.sourceName}`),
      el('div', { class: 'btn-row' },
        el('button', {
          class: 'btn btn-primary',
          onclick: () => toggleFav(q.id),
          html: heartSvg(isFav(q.id)) + '<span>' + (isFav(q.id) ? 'في المفضلة' : 'أضفها للمفضلة') + '</span>'
        }),
        el('button', { class: 'btn btn-soft', onclick: () => openShareCard(q) }, '🎴 بطاقة جميلة'),
        el('button', { class: 'btn btn-ghost', onclick: () => shareQuote(q) }, '📤 مشاركة')
      )
    );

    const tiles = [
      { route: 'memories',  emoji: '📸', label: 'ذكرياتكِ',     sub: 'لحظاتٌ من قلبكِ' },
      { route: 'breathing', emoji: '🫁',  label: 'تنفّس',       sub: 'لحظة هدوء' },
      { route: 'tasbih',    emoji: '📿', label: 'تسبيح',       sub: 'سَكِّني قلبكِ' },
      { route: 'gratitude', emoji: '🙏', label: 'الامتنان',     sub: 'ثلاثة أشياء جميلة' },
      { route: 'letters',   emoji: '💌', label: 'رسائلكِ',      sub: 'إلى نفسكِ المستقبلية' },
      { route: 'quotes',    emoji: '🌷', label: 'اقتباسات',     sub: 'كلمات داعمة' },
      { route: 'messages',  emoji: '💗', label: 'رسائل حب',    sub: 'من زوجكِ والعائلة' },
      { route: 'mood',      emoji: '🌈', label: 'مزاجي اليوم', sub: 'سجِّلي شعوركِ' }
    ];
    const grid = el('div', { class: 'tile-grid' },
      ...tiles.map(t => el('button', {
        class: 'tile',
        onclick: () => navigate(t.route)
      },
        el('div', { class: 'tile-emoji' }, t.emoji),
        el('div', { class: 'tile-label' }, t.label),
        el('div', { class: 'tile-sub' }, t.sub)
      ))
    );

    return el('div', {},
      hero,
      memoriesSlider({ withHeader: true }),
      el('h2', { class: 'section-title' }, '🌸 اكتشفي'),
      grid
    );
  }

  function pageMemories() {
    return el('div', {},
      el('h2', { class: 'section-title' }, '📸 لحظاتٌ من قلبكِ'),
      el('p', { style: 'color:var(--ink-soft);font-size:14px;margin:0 4px 14px;' },
        'مرّري الصور أفقيًّا، أو اضغطي على أيِّ صورة لتراها كاملة.'),
      memoriesSlider({ withHeader: false }),
      el('div', { class: 'card', style: 'margin-top:18px;background:var(--rose-50);text-align:center;' },
        el('p', { style: 'font-size:13.5px;color:var(--ink-soft);line-height:1.8;' },
          'لإضافة صور جديدة: ضَع الملف في مجلد ',
          el('code', { style: 'background:var(--white);padding:2px 6px;border-radius:6px;' }, 'images/'),
          ' وأضِف عنصرًا في قائمة ',
          el('code', { style: 'background:var(--white);padding:2px 6px;border-radius:6px;' }, 'MEMORIES'),
          ' داخل ملف ',
          el('code', { style: 'background:var(--white);padding:2px 6px;border-radius:6px;' }, 'js/data.js'),
          '.'
        ))
    );
  }

  function pageQuotes() {
    const chips = el('div', { class: 'chips' },
      ...CATEGORIES.map(c => el('button', {
        class: 'chip' + (state.activeCategory === c.key ? ' active' : ''),
        onclick: () => { state.activeCategory = c.key; render(); }
      }, `${c.emoji} ${c.label}`))
    );
    const filtered = state.activeCategory === 'all'
      ? QUOTES
      : QUOTES.filter(q => q.category === state.activeCategory);
    return el('div', {},
      el('h2', { class: 'section-title' }, '🌷 اقتباسات داعمة'),
      chips,
      el('div', {}, ...filtered.map(quoteCard))
    );
  }

  function pageStories() {
    return el('div', {},
      el('h2', { class: 'section-title' }, '📖 قصص الأمل والقوة'),
      ...STORIES.map(s => el('article', { class: 'story-card' },
        el('div', { class: 'story-banner' }),
        el('div', { class: 'story-body' },
          el('h3', { class: 'story-title' }, s.title),
          el('p', { class: 'story-text' }, s.summary),
          el('div', { class: 'btn-row' },
            (safeUrl(s.sourceUrl)
              ? el('a', { class: 'btn btn-soft', href: safeUrl(s.sourceUrl), target: '_blank', rel: 'noopener noreferrer' },
                  '📄 اقرئي القصة كاملة')
              : null),
            el('span', { class: 'badge' }, s.sourceName)
          )
        )
      ))
    );
  }

  function pageVideos() {
    return el('div', {},
      el('h2', { class: 'section-title' }, '🎬 فيديوهات داعمة'),
      el('p', { style: 'color:var(--ink-soft);font-size:13px;margin:0 4px 14px;' },
        'كل فيديو يَفتح صفحة بحث في يوتيوب لمحتوى عربي داعم.'),
      ...VIDEOS.map(v => {
        const url = safeUrl(v.url);
        return el('a', {
          class: 'video-card',
          href: url || '#',
          target: '_blank', rel: 'noopener noreferrer'
        },
          el('div', { class: 'video-thumb' }, v.emoji),
          el('div', { style: 'flex:1;' },
            el('div', { class: 'video-title' }, v.title),
            el('div', { class: 'video-sub' }, v.sub)
          ),
          el('div', { style: 'color:var(--rose-500);font-size:20px;' }, '↗')
        );
      })
    );
  }

  function pageMessages() {
    return el('div', {},
      el('h2', { class: 'section-title' }, '💗 رسائل من قلوبنا'),
      el('p', { style: 'color:var(--ink-soft);font-size:13px;margin:0 4px 14px;' },
        'رسائلٌ شخصية كُتبت لكِ بكلِّ حب.'),
      ...LOVE_MESSAGES.map(m => el('div', { class: 'message-bubble' },
        m.text,
        el('span', { class: 'message-from' }, m.from)
      ))
    );
  }

  function pageMood() {
    const today = todayKey();
    const todayEntry = state.moodLog.find(e => e.date === today);

    const moodRow = el('div', { class: 'mood-row' },
      ...MOODS.map(m => el('button', {
        class: 'mood-option' + (todayEntry?.mood === m.key ? ' selected' : ''),
        onclick: () => {
          const isNew = !todayEntry || todayEntry.mood !== m.key;
          state.moodLog = [
            { date: today, mood: m.key },
            ...state.moodLog.filter(e => e.date !== today)
          ].slice(0, 60);
          STORE.set('moodLog', state.moodLog);
          if (isNew) confetti();
          toast('شُكرًا، تمَّ التسجيل 🌸');
          render();
        }
      },
        el('span', { class: 'mood-face' }, m.face),
        m.label
      ))
    );

    const history = state.moodLog.length
      ? el('div', { class: 'mood-history' },
          el('h3', { class: 'section-title' }, '📅 آخر التسجيلات'),
          ...state.moodLog.slice(0, 14).map(e => {
            const m = MOODS.find(x => x.key === e.mood);
            return el('div', { class: 'mood-history-item' },
              el('div', { style: 'display:flex;align-items:center;gap:10px;' },
                el('span', { class: 'face' }, m?.face || '🙂'),
                m?.label || ''
              ),
              el('span', { class: 'date' }, e.date)
            );
          })
        )
      : null;

    return el('div', {},
      el('h2', { class: 'section-title' }, '🌈 كيف تَشعرين اليوم؟'),
      el('div', { class: 'card' },
        el('p', { style: 'color:var(--ink-soft);font-size:14px;text-align:center;' },
          'اختاري الوجه الذي يُعبِّر عن شعوركِ الآن.'),
        moodRow
      ),
      history
    );
  }

  function pageFavorites() {
    const favs = QUOTES.filter(q => state.favorites.includes(q.id));
    if (!favs.length) {
      return el('div', {},
        el('h2', { class: 'section-title' }, '⭐ المفضلة'),
        el('div', { class: 'empty' },
          el('span', { class: 'emoji' }, '🌸'),
          el('div', { class: 'text' }, 'لا توجد اقتباسات محفوظة بعد.')
        )
      );
    }
    return el('div', {},
      el('h2', { class: 'section-title' }, '⭐ مفضلتكِ'),
      ...favs.map(quoteCard)
    );
  }

  function pageReminder() {
    const onChange = (e) => {
      state.reminder = e.target.value;
      STORE.set('reminder', state.reminder);
      scheduleReminder();
      toast('تمَّ ضبط التذكير ⏰');
    };
    const onAsk = async () => {
      if (!('Notification' in window)) { toast('المتصفح لا يدعم التنبيهات'); return; }
      const perm = await Notification.requestPermission();
      toast(perm === 'granted' ? 'تمَّ تفعيل التنبيهات 🌷' : 'لم يُسمح بالتنبيهات');
    };
    return el('div', {},
      el('h2', { class: 'section-title' }, '⏰ تذكير يومي'),
      el('div', { class: 'reminder-box' },
        el('label', {}, 'اختاري وقت التذكير اليومي:'),
        el('input', { type: 'time', value: state.reminder || '09:00', oninput: onChange })
      ),
      el('div', { class: 'card' },
        el('p', { style: 'font-size:14px;color:var(--ink-soft);margin-bottom:10px;' },
          'لتعمل التنبيهات، يَجب السماح للتطبيق بإرسال إشعارات على هذا الجهاز.'),
        el('button', { class: 'btn btn-primary', onclick: onAsk }, '🔔 تفعيل التنبيهات')
      ),
      el('div', { class: 'card', style: 'background:var(--rose-50);' },
        el('p', { style: 'font-size:13px;color:var(--ink-soft);line-height:1.7;' },
          'ملاحظة: لكي يُذكِّركِ التطبيق حتى وأنتِ خارجه، أضِفيه إلى الشاشة الرئيسية ' +
          '(من قائمة المتصفح ← «Add to Home Screen»).')
      )
    );
  }

  function pageAbout() {
    return el('div', {},
      el('div', { class: 'about-hero' },
        el('div', { class: 'big-flower' }, '🌸'),
        el('h2', {}, 'وردة أمل'),
        el('p', {}, 'تطبيقٌ صَغيرٌ لقلبٍ كبير.')
      ),
      el('div', { class: 'disclaimer' },
        el('strong', {}, 'تنبيه مُهم: '),
        'هذا التطبيق للدعم النفسي والمعنوي فقط، ولا يُغني عن استشارة الطبيب المختص. ' +
        'يُرجى دائمًا اتباع تعليمات فريقكِ الطبي.'
      ),
      el('div', { class: 'card' },
        el('h3', { style: 'color:var(--rose-700);margin-bottom:10px;' }, 'لماذا هذا التطبيق؟'),
        el('p', { style: 'color:var(--ink-soft);font-size:14.5px;line-height:1.85;' },
          'صُنِع هذا التطبيق من زوجٍ لزوجته بكلِّ حبٍّ وأمل، ليكون رفيقًا يوميًّا ' +
          'يحملُ كلماتٍ طيبة، وذكرياتٍ دافئة، ورسائلَ من قلوبٍ تُحبُّها.')
      ),
      el('div', { class: 'card' },
        el('h3', { style: 'color:var(--rose-700);margin-bottom:10px;' }, 'المصادر'),
        el('p', { style: 'color:var(--ink-soft);font-size:14px;line-height:1.85;' },
          'كلُّ اقتباسٍ له مصدرٌ موثَّق ظاهرٌ تحته، أو هو رسالةُ دعمٍ أصليةٌ ' +
          'مُلوَّنة بشارة «رسالة أصلية».')
      )
    );
  }

  function pageMore() {
    const items = [
      { icon: '📸', label: 'ذكرياتكِ',         route: 'memories' },
      { icon: '🫁', label: 'تمرين التنفّس',    route: 'breathing' },
      { icon: '📿', label: 'تسبيح',            route: 'tasbih' },
      { icon: '🙏', label: 'يوميات الامتنان',  route: 'gratitude' },
      { icon: '💌', label: 'رسائل لنفسكِ',     route: 'letters' },
      { icon: '⭐', label: 'المفضلة',          route: 'favorites' },
      { icon: '🌈', label: 'مزاجي اليوم',     route: 'mood' },
      { icon: '🎬', label: 'فيديوهات داعمة',  route: 'videos' },
      { icon: '📖', label: 'قصص الأمل',       route: 'stories' },
      { icon: '⏰', label: 'التذكير اليومي',   route: 'reminder' },
      { icon: '⚙️', label: 'الإعدادات',        route: 'settings' },
      { icon: 'ℹ️', label: 'عن التطبيق',       route: 'about' }
    ];
    return el('div', {},
      el('h2', { class: 'section-title' }, '⚙️ المزيد'),
      el('div', { class: 'menu-list' },
        ...items.map(i => el('button', {
          class: 'menu-item', onclick: () => navigate(i.route)
        },
          el('div', { class: 'left' },
            el('div', { class: 'icon-circle' }, i.icon),
            i.label),
          el('div', { class: 'chevron' }, '›')
        ))
      ),
      el('div', { class: 'disclaimer', style: 'margin-top:20px;' },
        el('strong', {}, 'تذكير: '),
        'هذا التطبيق للدعم النفسي فقط، ولا يُغني عن استشارة الطبيب المختص.')
    );
  }

  /* ---------- Breathing ---------- */
  let breathTimer = null;
  function pageBreathing() {
    // 4-4-4-4 box breathing
    const phases = [
      { key: 'inhale',  label: 'شهيق…',      seconds: 4 },
      { key: 'hold',    label: 'احتفظي…',    seconds: 4 },
      { key: 'exhale',  label: 'زفير…',      seconds: 4 },
      { key: 'rest',    label: 'استرخي…',    seconds: 4 }
    ];
    let phaseIdx = 0, secondsLeft = phases[0].seconds, cycles = 0;
    let running = false;

    const circle  = el('div', { class: 'breath-circle' });
    const textEl  = el('div', { class: 'breath-text' }, phases[0].label);
    const countEl = el('div', { class: 'breath-counter' }, String(secondsLeft));
    const cyclesEl= el('div', { class: 'breath-cycles' }, 'الدورات: 0');
    const startBtn= el('button', { class: 'btn btn-primary' }, '▶ ابدئي');
    const stopBtn = el('button', { class: 'btn btn-soft' }, '⏸ توقف');

    function applyPhase() {
      const p = phases[phaseIdx];
      circle.className = 'breath-circle ' + p.key;
      textEl.textContent = p.label;
      countEl.textContent = String(secondsLeft);
    }
    function tick() {
      secondsLeft--;
      if (secondsLeft <= 0) {
        phaseIdx = (phaseIdx + 1) % phases.length;
        if (phaseIdx === 0) { cycles++; cyclesEl.textContent = 'الدورات: ' + cycles; }
        secondsLeft = phases[phaseIdx].seconds;
        applyPhase();
      } else {
        countEl.textContent = String(secondsLeft);
      }
    }
    function start() {
      if (running) return;
      running = true; applyPhase();
      breathTimer = setInterval(tick, 1000);
    }
    function stop() {
      running = false; clearInterval(breathTimer); breathTimer = null;
    }
    startBtn.addEventListener('click', start);
    stopBtn.addEventListener('click', stop);

    return el('div', {},
      el('h2', { class: 'section-title' }, '🫁 تمرين التنفّس'),
      el('p', { style: 'color:var(--ink-soft);font-size:14px;text-align:center;margin-bottom:6px;' },
        'تنفُّس مربَّع: 4 شهيق · 4 احتفاظ · 4 زفير · 4 راحة'),
      el('div', { class: 'breathing-stage' },
        circle, textEl, countEl, cyclesEl
      ),
      el('div', { class: 'btn-row', style: 'justify-content:center;' }, startBtn, stopBtn),
      el('div', { class: 'card', style: 'margin-top:18px;background:var(--rose-50);' },
        el('p', { style: 'font-size:13px;color:var(--ink-soft);line-height:1.8;text-align:center;' },
          'خذي وقتكِ. لا يوجد عدد دورات «صحيح» — حتى ثلاث دورات تَترك أثرًا جميلًا. 🌸'))
    );
  }

  /* ---------- Tasbih ---------- */
  function pageTasbih() {
    const preset = DHIKR_PRESETS.find(p => p.key === state.tasbihDhikr) || DHIKR_PRESETS[0];

    const countEl = el('div', { class: 'tasbih-counter-display' }, String(state.tasbihCount));
    const dhikrEl = el('div', { class: 'tasbih-dhikr-text' }, preset.text);
    const targetEl = el('div', { class: 'tasbih-target-line' },
      `الهدف: ${preset.target}`);
    const barFill = el('div', { class: 'tasbih-progress-bar',
      style: `width:${Math.min(100, (state.tasbihCount / preset.target) * 100)}%;` });
    const bar = el('div', { class: 'tasbih-progress' }, barFill);

    function refresh() {
      countEl.textContent = String(state.tasbihCount);
      barFill.style.width = Math.min(100, (state.tasbihCount / preset.target) * 100) + '%';
    }

    const tapBtn = el('button', { class: 'tasbih-tap', onclick: () => {
      state.tasbihCount++;
      STORE.set('tasbihCount', state.tasbihCount);
      if (navigator.vibrate) navigator.vibrate(15);
      if (state.tasbihCount === preset.target) {
        confetti();
        if (navigator.vibrate) navigator.vibrate([60, 40, 60]);
        toast('بارك الله فيكِ 🌸');
      }
      refresh();
    }}, 'اضغطي للعدّ');

    const resetBtn = el('button', { class: 'btn btn-soft', onclick: () => {
      state.tasbihCount = 0;
      STORE.set('tasbihCount', state.tasbihCount);
      refresh();
    }}, '↺ تصفير');

    const presets = el('div', { class: 'dhikr-preset-grid' },
      ...DHIKR_PRESETS.map(p => el('button', {
        class: 'dhikr-preset' + (p.key === state.tasbihDhikr ? ' active' : ''),
        onclick: () => {
          state.tasbihDhikr = p.key;
          state.tasbihCount = 0;
          STORE.set('tasbihDhikr', state.tasbihDhikr);
          STORE.set('tasbihCount', 0);
          render();
        }
      }, p.text))
    );

    return el('div', {},
      el('h2', { class: 'section-title' }, '📿 سَكِّني قلبكِ بالذكر'),
      dhikrEl, targetEl, countEl, bar,
      el('div', { style: 'text-align:center;margin:18px 0;' }, tapBtn),
      el('div', { class: 'btn-row', style: 'justify-content:center;' }, resetBtn),
      el('h3', { class: 'section-title', style: 'margin-top:24px;' }, 'اختاري الذكر'),
      presets
    );
  }

  /* ---------- Gratitude journal ---------- */
  function pageGratitude() {
    const today = todayKey();
    const todayEntry = state.gratitudeLog.find(e => e.date === today);
    const i1 = el('textarea', { class: 'gratitude-input', rows: 2, placeholder: '١. ...', html: '' });
    const i2 = el('textarea', { class: 'gratitude-input', rows: 2, placeholder: '٢. ...', html: '' });
    const i3 = el('textarea', { class: 'gratitude-input', rows: 2, placeholder: '٣. ...', html: '' });
    if (todayEntry) {
      i1.value = todayEntry.items[0] || '';
      i2.value = todayEntry.items[1] || '';
      i3.value = todayEntry.items[2] || '';
    }
    const save = el('button', { class: 'btn btn-primary', onclick: () => {
      const items = [i1.value, i2.value, i3.value].map(s => s.trim()).filter(Boolean);
      if (!items.length) { toast('اكتبي شيئًا جميلًا 🌷'); return; }
      state.gratitudeLog = [
        { date: today, items },
        ...state.gratitudeLog.filter(e => e.date !== today)
      ].slice(0, 90);
      STORE.set('gratitudeLog', state.gratitudeLog);
      confetti();
      toast('حُفظ يومكِ الجميل 🌸');
      render();
    }}, '💾 احفظي يومكِ');

    const history = state.gratitudeLog.length
      ? el('div', {},
          el('h3', { class: 'section-title', style: 'margin-top:18px;' }, '📅 أيامكِ الجميلة'),
          ...state.gratitudeLog.slice(0, 30).map(e => el('div', { class: 'gratitude-entry' },
            el('div', { class: 'gratitude-entry-date' }, e.date),
            el('ul', {}, ...e.items.map(t => el('li', {}, t)))
          ))
        )
      : null;

    return el('div', {},
      el('h2', { class: 'section-title' }, '🙏 يوميات الامتنان'),
      el('div', { class: 'gratitude-form' },
        el('h3', {}, 'ما الذي أنتِ ممتنةٌ له اليوم؟'),
        el('p', {}, 'اكتبي ثلاثة أشياءَ جميلةٍ مَهْما كانت صغيرة.'),
        i1, i2, i3,
        el('div', { class: 'btn-row' }, save)
      ),
      history
    );
  }

  /* ---------- Letters to future self ---------- */
  function pageLetters() {
    const txt = el('textarea', { class: 'letter-input',
      placeholder: 'اكتبي رسالة لنفسكِ المستقبلية… ما الذي تَريدين أن تَتذكَّريه؟' });
    const minDate = new Date(); minDate.setDate(minDate.getDate() + 1);
    const dateInput = el('input', { type: 'date', class: 'date-input',
      min: minDate.toISOString().slice(0, 10),
      value: new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10) });
    const save = el('button', { class: 'btn btn-primary', onclick: () => {
      const text = txt.value.trim();
      if (!text) { toast('اكتبي شيئًا أولًا 💌'); return; }
      state.letters = [
        { id: 'l' + Date.now(), text, unlockDate: dateInput.value, createdAt: new Date().toISOString() },
        ...state.letters
      ];
      STORE.set('letters', state.letters);
      confetti();
      toast('تمَّ ختم رسالتكِ 💌');
      render();
    }}, '🔒 اختمي الرسالة');

    const today = new Date().toISOString().slice(0, 10);
    const renderLetter = (L) => {
      const locked = L.unlockDate > today;
      if (locked) {
        return el('div', { class: 'letter-card sealed' },
          el('span', { class: 'lock-emoji' }, '🔒'),
          el('div', { class: 'preview' }, 'رسالةٌ في انتظاركِ…'),
          el('div', { class: 'unlock-date' }, 'تُفتح في: ' + L.unlockDate),
          el('button', { class: 'modal-close', style: 'margin-top:14px;color:var(--rose-600);',
            onclick: () => {
              if (confirm('هل تَريدين حذف هذه الرسالة المختومة؟')) {
                state.letters = state.letters.filter(x => x.id !== L.id);
                STORE.set('letters', state.letters);
                render();
              }
            }}, 'حذف')
        );
      }
      return el('div', { class: 'letter-card' },
        el('span', { class: 'seal' }, '💌'),
        el('div', { class: 'letter-text' }, L.text),
        el('div', { class: 'letter-meta' },
          el('span', {}, 'كُتبت في: ' + (L.createdAt?.slice(0, 10) || '—')),
          el('button', { class: 'modal-close', style: 'color:var(--rose-600);font-size:13px;',
            onclick: () => {
              if (confirm('حذف هذه الرسالة؟')) {
                state.letters = state.letters.filter(x => x.id !== L.id);
                STORE.set('letters', state.letters);
                render();
              }
            }}, 'حذف')
        )
      );
    };

    return el('div', {},
      el('h2', { class: 'section-title' }, '💌 رسائل إلى نفسكِ المستقبلية'),
      el('p', { style: 'color:var(--ink-soft);font-size:14px;margin:0 4px 14px;' },
        'اكتبي رسالةً تَختمينها اليوم، وتُفتح في يومٍ تَختارينه.'),
      el('div', { class: 'letter-form' },
        txt,
        el('label', { style: 'font-size:13px;color:var(--ink-soft);' }, 'تاريخ الفتح:'),
        dateInput,
        el('div', { class: 'btn-row' }, save)
      ),
      state.letters.length
        ? el('div', {},
            el('h3', { class: 'section-title', style: 'margin-top:18px;' }, '🗂️ رسائلكِ'),
            ...state.letters.map(renderLetter))
        : el('div', { class: 'empty' },
            el('span', { class: 'emoji' }, '💌'),
            el('div', { class: 'text' }, 'لم تَكتبي أيَّ رسالة بعد.'))
    );
  }

  /* ---------- Settings ---------- */
  function pageSettings() {
    const nameInput = el('input', { type: 'text', value: state.name,
      placeholder: 'اسمكِ الجميل', oninput: (e) => {
        state.name = e.target.value.trim();
        STORE.set('name', state.name);
      }});

    const themeBtn = (key, label) => el('button', {
      class: state.theme === key ? 'active' : '',
      onclick: () => {
        state.theme = key;
        STORE.set('theme', state.theme);
        applyTheme();
        render();
      }
    }, label);

    return el('div', {},
      el('h2', { class: 'section-title' }, '⚙️ الإعدادات'),

      el('div', { class: 'setting-row' },
        el('div', {},
          el('div', { class: 'setting-label' }, 'اسمكِ'),
          el('div', { class: 'setting-hint' }, 'يَظهر في التحية في الشاشة الرئيسية')),
        nameInput
      ),

      el('div', { class: 'setting-row' },
        el('div', {},
          el('div', { class: 'setting-label' }, 'المظهر'),
          el('div', { class: 'setting-hint' }, 'فاتح / داكن / تلقائي حسب الجهاز')),
        el('div', { class: 'theme-pick' },
          themeBtn('light', 'فاتح'),
          themeBtn('dark',  'داكن'),
          themeBtn('auto',  'تلقائي'))
      ),

      el('div', { class: 'card', style: 'margin-top:14px;' },
        el('h3', { style: 'color:var(--rose-700);margin-bottom:10px;' }, '💾 بيانات التطبيق'),
        el('p', { style: 'color:var(--ink-soft);font-size:13px;line-height:1.8;margin-bottom:14px;' },
          'كلُّ ما تَحفظينه (المفضلة، المزاج، الامتنان، الرسائل) محفوظٌ على هذا الجهاز فقط.'),
        el('div', { class: 'btn-row' },
          el('button', { class: 'btn btn-soft', onclick: exportData }, '⬇️ تصدير'),
          el('button', { class: 'btn btn-ghost', onclick: importData }, '⬆️ استيراد'))
      ),

      el('div', { class: 'disclaimer', style: 'margin-top:18px;' },
        el('strong', {}, 'تذكير: '),
        'هذا التطبيق للدعم النفسي فقط، ولا يُغني عن استشارة الطبيب المختص.')
    );
  }

  /* ---------- Export / Import ---------- */
  function exportData() {
    const all = {
      favorites: state.favorites,
      moodLog: state.moodLog,
      gratitudeLog: state.gratitudeLog,
      letters: state.letters,
      name: state.name,
      theme: state.theme,
      reminder: state.reminder,
      exportedAt: new Date().toISOString()
    };
    const blob = new Blob([JSON.stringify(all, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `warda-amal-backup-${todayKey()}.json`;
    a.click();
    toast('تمَّ تصدير بياناتكِ 💾');
  }
  function importData() {
    const inp = document.createElement('input');
    inp.type = 'file'; inp.accept = '.json,application/json';
    inp.onchange = () => {
      const file = inp.files[0]; if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const data = JSON.parse(reader.result);
          if (data.favorites)    { state.favorites = data.favorites; STORE.set('favorites', state.favorites); }
          if (data.moodLog)      { state.moodLog = data.moodLog; STORE.set('moodLog', state.moodLog); }
          if (data.gratitudeLog) { state.gratitudeLog = data.gratitudeLog; STORE.set('gratitudeLog', state.gratitudeLog); }
          if (data.letters)      { state.letters = data.letters; STORE.set('letters', state.letters); }
          if (data.name)         { state.name = data.name; STORE.set('name', state.name); }
          if (data.theme)        { state.theme = data.theme; STORE.set('theme', state.theme); applyTheme(); }
          if (data.reminder)     { state.reminder = data.reminder; STORE.set('reminder', state.reminder); }
          toast('تمَّ الاستيراد بنجاح 🌷');
          render();
        } catch { toast('الملف غير صالح'); }
      };
      reader.readAsText(file);
    };
    inp.click();
  }

  /* ============================================================
     Routing
     ============================================================ */
  const ROUTES = {
    home:      { render: pageHome,      nav: 'home' },
    quotes:    { render: pageQuotes,    nav: 'quotes' },
    stories:   { render: pageStories,   nav: 'stories' },
    videos:    { render: pageVideos,    nav: 'more' },
    messages:  { render: pageMessages,  nav: 'messages' },
    mood:      { render: pageMood,      nav: 'more' },
    favorites: { render: pageFavorites, nav: 'more' },
    reminder:  { render: pageReminder,  nav: 'more' },
    about:     { render: pageAbout,     nav: 'more' },
    more:      { render: pageMore,      nav: 'more' },
    breathing: { render: pageBreathing, nav: 'more' },
    tasbih:    { render: pageTasbih,    nav: 'more' },
    gratitude: { render: pageGratitude, nav: 'more' },
    letters:   { render: pageLetters,   nav: 'more' },
    settings:  { render: pageSettings,  nav: 'more' },
    memories:  { render: pageMemories,  nav: 'more' }
  };

  function navigate(route) {
    // stop breathing timer when leaving the page
    if (breathTimer && route !== 'breathing') { clearInterval(breathTimer); breathTimer = null; }
    if (!ROUTES[route]) route = 'home';
    state.route = route;
    history.replaceState(null, '', '#' + route);
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function render() {
    const cur = ROUTES[state.route] || ROUTES.home;
    const main = $('#page');
    main.innerHTML = '';
    main.appendChild(cur.render());
    document.querySelectorAll('.nav-btn').forEach(b => {
      b.classList.toggle('active', b.dataset.route === cur.nav);
    });
    // refresh hijri pill (date can roll over)
    const pill = $('#hijriPill');
    if (pill) pill.textContent = hijriToday();
  }

  /* ---------- Reminder scheduling ---------- */
  let reminderTimer;
  function scheduleReminder() {
    clearTimeout(reminderTimer);
    if (!state.reminder) return;
    const [h, m] = state.reminder.split(':').map(Number);
    if (Number.isNaN(h) || Number.isNaN(m)) return;
    const now = new Date();
    const target = new Date();
    target.setHours(h, m, 0, 0);
    if (target <= now) target.setDate(target.getDate() + 1);
    reminderTimer = setTimeout(() => {
      const q = getDailyQuote();
      if ('Notification' in window && Notification.permission === 'granted') {
        new Notification('وردة أمل 🌸', { body: q.quote, icon: 'icon.svg' });
      } else {
        toast('🌸 ' + q.quote);
      }
      scheduleReminder();
    }, target - now);
  }

  /* ---------- First-launch name prompt ---------- */
  function maybeAskName() {
    if (state.name) return;
    setTimeout(() => {
      const askedKey = 'askedName';
      if (STORE.get(askedKey, false)) return;
      STORE.set(askedKey, true);
      const wrap = el('div', { class: 'modal-backdrop',
        onclick: (e) => { if (e.target.classList.contains('modal-backdrop')) wrap.remove(); }},
        el('div', { class: 'modal-box', style: 'text-align:center;' },
          el('div', { style: 'font-size:48px;' }, '🌸'),
          el('h3', { style: 'color:var(--rose-700);margin:10px 0;' }, 'مرحبًا بكِ في وردة أمل'),
          el('p', { style: 'color:var(--ink-soft);font-size:14px;margin-bottom:14px;' },
            'هل تَودِّين كتابة اسمكِ ليُحيِّيكِ التطبيق؟'),
          (() => {
            const inp = el('input', { type: 'text',
              style: 'width:100%;padding:12px 14px;border:1.5px solid var(--rose-200);border-radius:12px;font-family:inherit;font-size:16px;text-align:center;background:var(--cream);color:var(--ink);margin-bottom:12px;',
              placeholder: 'اسمكِ' });
            const saveBtn = el('button', { class: 'btn btn-primary', onclick: () => {
              if (inp.value.trim()) {
                state.name = inp.value.trim();
                STORE.set('name', state.name);
                render();
              }
              wrap.remove();
            }}, '💗 ابدئي');
            const skipBtn = el('button', { class: 'modal-close', onclick: () => wrap.remove() },
              'لاحقًا');
            return el('div', {}, inp,
              el('div', { class: 'modal-actions' }, saveBtn),
              skipBtn);
          })()
        )
      );
      document.body.appendChild(wrap);
    }, 800);
  }

  /* ---------- Wire up ---------- */
  applyTheme();

  // Inject hijri pill into header title
  const titleEl = document.querySelector('.header-title');
  if (titleEl) {
    const pill = el('span', { id: 'hijriPill', class: 'hijri-pill' }, hijriToday());
    titleEl.appendChild(pill);
  }

  document.querySelectorAll('.nav-btn').forEach(b => {
    b.addEventListener('click', () => navigate(b.dataset.route));
  });
  $('#favoritesBtnHeader').addEventListener('click', () => navigate('favorites'));
  $('#reminderBtn').addEventListener('click', () => navigate('reminder'));

  window.addEventListener('hashchange', () => {
    const r = location.hash.replace('#', '') || 'home';
    if (r !== state.route) navigate(r);
  });

  const initial = location.hash.replace('#', '') || 'home';
  navigate(initial);
  scheduleReminder();
  maybeAskName();
})();
