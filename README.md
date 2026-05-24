# 🌸 وردة أمل — Warda Amal

> A soft, calm, Arabic-first Progressive Web App built with love
> to support someone you care about during her breast cancer journey.

---

## 💖 What this is

**وردة أمل** ("Rose of Hope") is a tiny mobile app that lives on your wife's
phone home screen. It opens like any other app — but it's actually just a few
small files you fully own and can change anytime.

It includes:

- 🌷 A different supportive Arabic quote every day on the home screen
- 📖 Categorized quotes (hope · patience · strength · love · healing · faith)
  — every quote shows its **author and source**
- 🎬 A library of supportive Arabic video searches (Quran, prayers,
  meditation, survivor stories)
- 📚 Real stories of women who beat breast cancer (with source links)
- 💗 A "love messages" page — personal notes from you and the family
- 🌈 A daily mood tracker (saved on the phone, private)
- ⭐ Favorites — heart any quote to keep it forever
- ⏰ A gentle daily reminder with a beautiful notification
- ℹ️ An About page with the medical disclaimer

---

## 🤔 Why this technology?

I built it as a **PWA (Progressive Web App)** using only **HTML + CSS + JavaScript**.

| What this means for you | Why it matters |
|---|---|
| ✅ No Flutter, no Laravel, no Xcode, no Android Studio | You don't need to install **anything** to start |
| ✅ No app-store approval, no Apple developer fee | Free forever, publish in 5 minutes |
| ✅ One folder of plain text files | You can change every word with any text editor |
| ✅ Works offline after the first visit | Always available, even with no signal |
| ✅ Installs to the phone home screen like a real app | One tap from her wallpaper |
| ✅ Works on iPhone, Android, and any computer | Same code, every device |

If we tried Flutter or React Native, you'd have to learn a programming
language, install a 5GB toolchain, and wait days for Apple to approve every
update. A PWA skips **all** of that.

---

## 📁 Files in this project (what each one does)

```
breastcancer/
├── index.html       ← The page that opens (don't usually edit)
├── manifest.json    ← App name & icon settings (rarely change)
├── sw.js            ← Makes the app work offline (don't change)
├── icon.svg         ← The pink rose icon
├── css/
│   └── style.css    ← All the colors and fonts (change theme here)
├── js/
│   ├── data.js      ← ⭐ EDIT THIS to add quotes, messages, stories ⭐
│   └── app.js       ← App logic (don't change unless you want to)
└── README.md        ← This file
```

👉 **The only file you'll usually edit is `js/data.js`.** That's where every
quote, love message, story, and video lives.

---

## 🚀 Step 1 — Open it on your computer (30 seconds)

You have **two ways** to preview the app:

### Easiest: just double-click `index.html`
1. Open the `breastcancer` folder
2. Double-click **`index.html`**
3. It opens in your browser — that's it 🎉

> ⚠️ The "install as app" and "offline" features only work when the app is
> served from a real web address (not a local file). Step 4 fixes that — it
> takes 2 minutes.

### Slightly better: serve it with one command
If you happen to have Python installed (most Macs do), open Terminal,
type `cd ` (with a space), drag the project folder into the window, press
Enter, then run:

```bash
python3 -m http.server 8000
```

Then open **http://localhost:8000** in your browser.

---

## 💌 Step 2 — Personalize the content (10 minutes)

Open `js/data.js` in any text editor (TextEdit on Mac works, but
[VS Code](https://code.visualstudio.com/) is free and prettier).

### Add a new love message
Find the `LOVE_MESSAGES` list and add a new entry:

```js
{
  id: 'm6',
  text: 'حبيبتي، أنا فخور بكِ كل يوم.',
  from: 'من زوجكِ'
},
```

### Add a new quote
Find the `QUOTES` list. Every quote **must** have a source — that's part of
the app's promise. Use this shape:

```js
{
  id: 'q21',
  quote: 'النص العربي هنا',
  author: 'اسم الكاتب أو "رسالة دعم أصلية"',
  sourceName: 'اسم الموقع أو الكتاب',
  sourceUrl: 'https://example.com',   // أو null للرسائل الأصلية
  category: 'أمل',                      // أمل · صبر · قوة · حب · شفاء · إيمان
  verified: true                        // false للرسائل الأصلية
}
```

Save the file → refresh the browser → done.

---

## 🌐 Step 3 — Publish it online for free (5 minutes)

This step gives the app a real web address so it can be installed on
the phone, work offline, and send notifications.

### Recommended: Netlify Drop (zero account, zero commands)

1. Go to **<https://app.netlify.com/drop>**
2. Drag the whole `breastcancer` folder onto the page
3. Netlify gives you a link like `https://random-name-1234.netlify.app`
4. ✨ Done. Open that link on her phone.

> Want a nicer link? After uploading, click "Site settings" → "Change site
> name" and pick something like `warda-amal-mariam`.

### Alternative: GitHub Pages
If you already use GitHub, push this folder to a repo, then
**Settings → Pages → Source: `main` branch → `/root`**. Your app appears at
`https://<your-username>.github.io/<repo>`.

---

## 📱 Step 4 — Install on her phone (one tap)

### On iPhone (Safari)
1. Open the Netlify link in **Safari** (must be Safari, not Chrome)
2. Tap the **Share** button (the square with the arrow)
3. Scroll down → tap **"Add to Home Screen"** → Add
4. The rose icon appears on her wallpaper 🌸

### On Android (Chrome)
1. Open the link in **Chrome**
2. A small banner says "Install app" — tap it
3. If no banner: tap the **⋮** menu → **"Install app"** or **"Add to Home Screen"**
4. The rose icon appears in the app drawer 🌸

After that, it opens full-screen with no browser bar, just like a real app.

---

## 🔔 Notifications (optional)

To get the daily reminder pop-up:

1. Open the app from the home-screen icon
2. Tap **⏰** (top-left) → set a time → tap **"تفعيل التنبيهات"**
3. Allow notifications when the phone asks

> Note: phone-level reliability varies. Web notifications work very well on
> Android. On iPhone they only work when the app is added to the home screen
> (iOS 16.4 or newer).

---

## 🎨 Want to change the colors?

Open `css/style.css`. The top of the file has a `:root` block with all
color variables — change those and the whole app re-themes itself.

```css
--rose-500: #ec6c97;   /* the main pink — change this */
--rose-600: #d94e80;   /* the deeper pink */
```

---

## ✅ The promise about quotes

Every quote in this app either:

- ✅ Has a **verified source** — Quran/Hadith reference, named poet, named
  author, with a working URL, **OR**
- ✅ Is clearly labeled as **"رسالة دعم أصلية"** (an original supportive
  message written for the app), with a "رسالة أصلية" badge visible to the
  reader.

No anonymous unsourced quotes are used. The source line appears under every
quote in the app — *المصدر: ...*

---

## ⚕️ Important disclaimer

> هذا التطبيق للدعم النفسي والمعنوي فقط، ولا يُغني عن استشارة الطبيب المختص.
>
> This app is for emotional and moral support only. It is **not** medical
> advice and does not replace consulting a qualified doctor. Always follow
> your medical team's instructions.

---

## 🌸 With love

Built carefully and quietly, in the hope that every time she opens this app,
she feels less alone.

— صُنِع بكلِّ حُب.
