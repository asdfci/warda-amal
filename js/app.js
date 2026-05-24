/* ============================================================
   وردة أمل — App Logic
   ------------------------------------------------------------
   • Hash-based routing (no build tools, no framework)
   • Renders every page from APP_DATA
   • Saves favorites, mood log, and reminder in localStorage
   ============================================================ */

(function () {
  const { CATEGORIES, QUOTES, STORIES, VIDEOS, LOVE_MESSAGES, MOODS } = window.APP_DATA;

  /* ---------- Storage helpers ---------- */
  const STORE = {
    get(key, fallback) {
      try { return JSON.parse(localStorage.getItem('warda:' + key)) ?? fallback; }
      catch { return fallback; }
    },
    set(key, val) { localStorage.setItem('warda:' + key, JSON.stringify(val)); }
  };

  const state = {
    route: 'home',
    favorites: STORE.get('favorites', []),     // array of quote ids
    moodLog:   STORE.get('moodLog', []),       // array of { date, mood }
    reminder:  STORE.get('reminder', ''),      // "HH:MM"
    activeCategory: 'all'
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

  /* ---------- Daily quote selection (stable per day) ---------- */
  function todayKey() {
    const d = new Date();
    return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
  }
  function getDailyQuote() {
    // Deterministic hash based on the date so the quote is consistent all day
    const key = todayKey();
    let h = 0;
    for (let i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) >>> 0;
    return QUOTES[h % QUOTES.length];
  }

  /* ---------- Favorites ---------- */
  function isFav(id)   { return state.favorites.includes(id); }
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

  /* ---------- Share ---------- */
  async function shareQuote(q) {
    const text = `"${q.quote}"\n\n— ${q.author}\n(${q.sourceName})`;
    try {
      if (navigator.share) {
        await navigator.share({ title: 'وردة أمل', text });
      } else {
        await navigator.clipboard.writeText(text);
        toast('تمَّ نسخ الاقتباس 💗');
      }
    } catch (_) { /* user cancelled */ }
  }

  /* ---------- Common components ---------- */
  function quoteCard(q) {
    const fav = isFav(q.id);
    const card = el('article', { class: 'quote-card' },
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
            'aria-label': 'مشاركة',
            onclick: () => shareQuote(q),
            html: shareSvg()
          })
        )
      )
    );
    return card;
  }
  function heartSvg(filled) {
    return `<svg viewBox="0 0 24 24" width="20" height="20" fill="${filled ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>`;
  }
  function shareSvg() {
    return `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><polyline points="16 6 12 2 8 6"/><line x1="12" y1="2" x2="12" y2="15"/></svg>`;
  }

  /* ---------- Pages ---------- */
  function pageHome() {
    const q = getDailyQuote();
    const hour = new Date().getHours();
    const greeting = hour < 12 ? 'صباح الورد 🌷'
                    : hour < 18 ? 'مساء الخير 🌸'
                    : 'ليلة هادئة 🌙';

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
        el('button', { class: 'btn btn-soft', onclick: () => shareQuote(q) }, '📤 مشاركة')
      )
    );

    const tiles = [
      { route: 'quotes',    emoji: '🌷', label: 'اقتباسات',     sub: 'كلمات تَبعث الأمل' },
      { route: 'stories',   emoji: '📖', label: 'قصص أمل',     sub: 'نساء قويات' },
      { route: 'videos',    emoji: '🎬', label: 'فيديوهات',    sub: 'محتوى داعم' },
      { route: 'messages',  emoji: '💗', label: 'رسائلك',       sub: 'من زوجكِ والعائلة' },
      { route: 'mood',      emoji: '🌈', label: 'مزاجي اليوم', sub: 'سجِّلي شعوركِ' },
      { route: 'favorites', emoji: '⭐', label: 'المفضلة',      sub: state.favorites.length + ' محفوظ' }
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
      el('h2', { class: 'section-title' }, '🌸 اكتشفي'),
      grid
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

    const list = el('div', {},
      ...filtered.map(quoteCard)
    );

    return el('div', {},
      el('h2', { class: 'section-title' }, '🌷 اقتباسات داعمة'),
      chips,
      list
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
          target: '_blank',
          rel: 'noopener noreferrer'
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
          state.moodLog = [
            { date: today, mood: m.key },
            ...state.moodLog.filter(e => e.date !== today)
          ].slice(0, 30);
          STORE.set('moodLog', state.moodLog);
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
          ...state.moodLog.slice(0, 7).map(e => {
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
      if (!('Notification' in window)) {
        toast('المتصفح لا يدعم التنبيهات'); return;
      }
      const perm = await Notification.requestPermission();
      if (perm === 'granted') toast('تمَّ تفعيل التنبيهات 🌷');
      else toast('لم يُسمح بالتنبيهات');
    };

    return el('div', {},
      el('h2', { class: 'section-title' }, '⏰ تذكير يومي'),
      el('div', { class: 'reminder-box' },
        el('label', {}, 'اختاري وقت التذكير اليومي:'),
        el('input', {
          type: 'time',
          value: state.reminder || '09:00',
          oninput: onChange
        })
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
          'كلُّ اقتباسٍ في هذا التطبيق له مصدرٌ موثَّق ظاهرٌ تحته، أو هو ' +
          'رسالةُ دعمٍ أصليةٌ مُلوَّنة بشارة «رسالة أصلية».')
      )
    );
  }

  function pageMore() {
    const items = [
      { icon: '⭐', label: 'المفضلة',          route: 'favorites' },
      { icon: '⏰', label: 'التذكير اليومي',   route: 'reminder'  },
      { icon: '🌈', label: 'مزاجي اليوم',     route: 'mood'      },
      { icon: '🎬', label: 'فيديوهات داعمة',  route: 'videos'    },
      { icon: '📖', label: 'قصص الأمل',       route: 'stories'   },
      { icon: 'ℹ️', label: 'عن التطبيق',       route: 'about'     }
    ];
    return el('div', {},
      el('h2', { class: 'section-title' }, '⚙️ المزيد'),
      el('div', { class: 'menu-list' },
        ...items.map(i => el('button', {
          class: 'menu-item',
          onclick: () => navigate(i.route)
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

  /* ---------- Routing ---------- */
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
    more:      { render: pageMore,      nav: 'more' }
  };

  function navigate(route) {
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
  }

  /* ---------- Reminder scheduling (simple in-page) ---------- */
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
    const ms = target - now;
    reminderTimer = setTimeout(() => {
      const q = getDailyQuote();
      if ('Notification' in window && Notification.permission === 'granted') {
        new Notification('وردة أمل 🌸', { body: q.quote, icon: 'icon.svg' });
      } else {
        toast('🌸 ' + q.quote);
      }
      scheduleReminder();
    }, ms);
  }

  /* ---------- Wire up nav + initial render ---------- */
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
})();
