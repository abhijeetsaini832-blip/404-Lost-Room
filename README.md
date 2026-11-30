<div align="center">

# 🕯️ The Lost Room 👻

### *A 404 page with other people in it.*

**Haunted world · Real HTTP 404 · Built for the haX.baby 404 Hackathon 🏆**

![Next.js](https://img.shields.io/badge/Next.js-14-black?logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5.5-3178c6?logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React-18-61dafb?logo=react&logoColor=black)
![Supabase](https://img.shields.io/badge/Realtime-Supabase%20(optional)-3ecf8e?logo=supabase&logoColor=white)
![Status](https://img.shields.io/badge/HTTP-404-ff5c61)

</div>

---

## 📖 Table of Contents

1. [💡 The Idea](#-the-idea)
2. [🎮 How to Play](#-how-to-play)
3. [🧭 How a Lost Visitor Gets Home](#-how-a-lost-visitor-gets-home)
4. [⚙️ How It Works (Under the Hood)](#️-how-it-works-under-the-hood)
5. [🔢 How the Real 404 Status Works](#-how-the-real-404-status-works)
6. [🗂️ Project Structure](#️-project-structure)
7. [🚀 Run It Locally](#-run-it-locally)
8. [🌐 Realtime Lights (Optional)](#-realtime-lights-optional)
9. [☁️ Deploy to Vercel](#️-deploy-to-vercel)
10. [♿ Accessibility](#-accessibility)
11. [🧪 How to Test the 404](#-how-to-test-the-404)
12. [🤖 AI Disclosure](#-ai-disclosure)
13. [🙏 Credits](#-credits)

---

## 💡 The Idea

Most 404 pages say "Page not found" and leave you stuck. **The Lost Room** turns the error into a place, and makes you feel that you are not the only one who got lost. 🫂

Take a wrong turn on this site and you land **inside a big, dark room**. All you have is a small light that follows your pointer. Somewhere in the dark are **three candles** and a **hidden door** that leads home. Ghosts drift around you, and (if realtime is switched on) **other real visitors who are lost on the same broken URL appear as lights in the same room**.

> 🏚️ **World:** Haunted
> 📍 **Lost destination:** *The Lost Room*, a room that exists at every URL that does not exist
> 🔑 **Hidden interaction:** collect 3 candles, then hold your light over the door

The site itself is a quiet page with **two real pages** (`/about` and `/pricing`). Everything else leads to the dark room.

---

## 🎮 How to Play

| 🎯 Goal | What to do |
|---|---|
| 🔦 **Move your light** | **Mouse:** move the pointer. **Phone:** drag a finger. **Keyboard:** arrow keys. |
| 🚶 **Walk through the big room** | The room is about twice as wide and 1.6 times as tall as your screen. Move your light to the **edges of the screen** and the camera scrolls. On phones the camera follows your finger. |
| 🕯️ **Find the 3 candles** | They glow faintly in the dark. Move your light over each one to pick it up. The counter shows `Candles 0/3`. |
| 🚪 **Open the door** | After all 3 candles, hold your light over the door and **keep still for about a second**. It opens and shows **"Door open: Home"**. Click it to leave. |
| 📸 **Flash** | Press **Space** or **F** (or the **Flash** button). A burst of light scares the ghosts, who jump to random places. It has a short cooldown. |
| 💡 **Lights on / off** | The button turns the room's light on, so you can see everything at once. |
| 🔊 **Play hum / Mute hum** | A low, quiet radio hum. **Silent until you press it**, and the same button mutes it. |
| 📝 **Leave a note** | Write up to 60 characters. The note is pinned where your light is, for your next visit. |
| 🥚 **Secret** | Type **404** on the keyboard and see what the room does. |
| 🗺️ **Minimap** | Top right corner. 🟩 you, 🟥 ghosts, ⬜ real visitors, and a frame showing what your screen sees. |

👻 **Ghosts** follow you around and whisper hints, such as *"The candles are not decoration."*. 🕸️ **Notes on the wall** from "other lost people" (for example *"I left a light on for you."*) are placed at random spots in the room.

---

## 🧭 How a Lost Visitor Gets Home

A good 404 is not only strange, it is also **helpful**. 🧡

- 📣 **Clear explanation:** the page says **"404: nothing lives here"** and **"There is no page at /the-url-you-typed. The link is broken or the address has a typo."**
- 🔍 **"Did you mean…?" suggestion:** the room compares the typed URL with the real pages (`/about`, `/pricing`) using the **Levenshtein edit distance**. If one is close (distance of 3 or less), it suggests it as a link. Typing `/pricng` suggests `/pricing`.
- 🏠 **Go home** link and ⬅️ **Go back** button are always visible. *Go home* is a normal link, so it works in a fresh tab with no history.
- 🚪 **The hidden door** is the playful way home.

---

## ⚙️ How It Works (Under the Hood)

### 🧱 Stack

| Layer | Tech |
|---|---|
| Framework | **Next.js 14** (App Router) |
| Language | **TypeScript** |
| UI | **React 18** and an HTML **`<canvas>`** for the darkness and lights |
| Styling | Plain CSS (`app/globals.css`) |
| Sound | **Web Audio API**, two oscillators, generated live (no audio files) |
| Realtime (optional) | **Supabase Realtime** (broadcast channel, no database table) |
| Notes | Browser **`localStorage`** |

### 🌑 The darkness is a canvas

- A full-screen `<canvas>` is filled with a very dark color.
- Then the canvas uses `destination-out` blending to **cut soft, glowing holes** in the darkness: a big one around your light, smaller ones around ghosts and other visitors, and tiny ones around candles you have not picked up yet.
- The light **flickers a little** like a flame (switched off if you prefer reduced motion).
- A **Flash** briefly fades the darkness away.
- **Lights on** simply skips drawing the darkness.

### 🗺️ A different room for every URL

The positions of the door, the three candles and the wall notes are computed from a **hash of the URL path**. This means:

- `/abc` and `/xyz` are **different rooms** with the door and candles in different places. 🎲
- The same URL always gives the **same room**, so people on the same broken link share the same layout.

### 🌍 The big room and the camera

The world is bigger than the screen (`2 × width` by `1.6 × height`). A camera position is moved smoothly towards your light. Moving the pointer to the screen edges scrolls it. On touch screens, dragging moves your light and the camera follows. A `requestAnimationFrame` loop draws everything each frame.

### 👻 Ghosts

Three ghost lights orbit around you in slow wavy paths. When one comes close it whispers a line in the status text. Using the **Flash** scatters them. With reduced motion they simply sit still beside you instead of wobbling.

### 🚪 Door logic

The door only reacts when **all 3 candles are collected** and your light stays over it for **1.2 seconds**. If you are near the door too early you get a hint: *"The door needs all 3 candles."*

### 📻 The radio hum

Pressing **Play hum** creates an `AudioContext` with two sine oscillators (55 Hz and 57.5 Hz) at a very low volume. The small difference between the two makes a slow, eerie beat. Pressing again closes the audio and mutes it. 🔇

### 📝 Notes

Your notes are saved in `localStorage`, per URL path (the last 8 are kept), and shown on the wall at the place where you left them. They stay in your own browser.

---

## 🔢 How the Real 404 Status Works

The hackathon rule is strict: a missing page must return a **true HTTP 404**, not a redirect and not a "200 OK that looks like an error".

This project gets it right by using Next.js itself:

```tsx
// app/not-found.tsx
import Room from "@/components/Room";
export default function NotFound() { return <Room />; }
```

- ✅ Any URL that matches no route, shallow (`/nope`) or nested (`/a/b/c`), is handled by `app/not-found.tsx`.
- ✅ Next.js sends the HTTP status **404** together with that page.
- ❌ There is **no** catch-all route (`[...slug]`) and **no** redirect, because those would return 200.
- 🏠 The real pages (`/`, `/about`, `/pricing`) return 200.

---

## 🗂️ Project Structure

```
lost-room/
├── app/
│   ├── layout.tsx          # 🧱 Root layout, page title and description
│   ├── page.tsx            # 🏚️ Home page with links (including typo links to try)
│   ├── not-found.tsx       # 👻 The 404 route, renders <Room /> with HTTP 404
│   ├── about/page.tsx      # 📄 A real page
│   ├── pricing/page.tsx    # 💸 A real page
│   └── globals.css         # 🎨 Styles for the room, notes, candles, door and UI
├── components/
│   └── Room.tsx            # 🕯️ The whole game: canvas, camera, ghosts, door, notes
├── package.json
├── tsconfig.json
└── README.md
```

---

## 🚀 Run It Locally

You need **Node.js 18.17 or newer** and **npm**.

```bash
# 1️⃣ Get the code
git clone https://github.com/abhijeetsaini832-blip/404-Lost-Room.git
cd 404-Lost-Room

# 2️⃣ Install dependencies
npm install

# 3️⃣ Start the dev server
npm run dev
```

Open **http://localhost:3000** 🎉 and then take a wrong turn: `http://localhost:3000/anything/missing`.

### 📜 Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Development server with hot reload |
| `npm run build` | Production build |
| `npm start` | Run the production build |

---

## 🌐 Realtime Lights (Optional)

Live visitors on the same broken URL appear as lights, using **Supabase Realtime broadcast**. It needs **no database table**, only a project's URL and anon key:

```
NEXT_PUBLIC_SUPABASE_URL=your-project-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

- Put them in `.env.local` when running locally.
- On Vercel: **Settings → Environment Variables**, then **Redeploy** (these values are read at build time).
- Each visitor sends their light position about 12 times a second on a channel named after the URL path. Lights that go quiet for 4 seconds disappear.

**Without these variables** everything still works. The 3 ghost lights keep the room alive, and the status shows `N other lights here`. 🛟

---

## ☁️ Deploy to Vercel

1. 📤 Push this repo to GitHub (keep `node_modules` and `.next` in `.gitignore`).
2. 🔑 Log in at **vercel.com** with GitHub.
3. ➕ **Add New → Project** and import this repo.
4. ✅ Keep the defaults (Framework: **Next.js**, Root: `./`) and press **Deploy**.
5. 🌍 In about a minute you get a public URL.

No separate backend server is needed. 🎯

---

## ♿ Accessibility

- ⌨️ **Keyboard-only play:** arrow keys move the light, **Space** or **F** flashes, and all buttons work with **Tab** and **Enter**.
- 🔊 **Silent by default:** no sound until you press **Play hum**, and the same button mutes it.
- 🐢 **Reduced motion:** if `prefers-reduced-motion: reduce` is on, the light does not flicker and the ghosts stay still beside you.
- 💡 **Lights on:** a button that lights the whole room for anyone who finds the darkness hard to read.
- 🗣️ **Status messages:** candle count, number of lights and ghost whispers are in an `aria-live="polite"` region.
- 🏷️ **Labels:** the room has a descriptive `aria-label`, and the note field has its own label.
- 📱 **Phones:** designed for **360px** wide screens. Drag a finger to walk.
- 🏠 **Always an exit:** *Go home* and *Go back* are always visible.

---

## 🧪 How to Test the 404

The judges' way, with `curl`:

```bash
# ✅ Missing routes must say 404
curl -I https://YOUR-SITE.vercel.app/this-does-not-exist
curl -I https://YOUR-SITE.vercel.app/a/b/c/d

# ✅ Real routes must say 200
curl -I https://YOUR-SITE.vercel.app/
curl -I https://YOUR-SITE.vercel.app/about
```

You can also open **DevTools → Network → Doc filter** and read the *Status* column. 🔍

Other quick checks: 📏 resize to **360px**, ⌨️ play with the keyboard only, 🐢 turn on "reduce motion" in your OS and reload.

---

## 🤖 AI Disclosure

> ✏️ **Edit this section so it is true for your project.**

- **Claude (Anthropic):** used for help with deployment steps (GitHub and Vercel) and for writing this README.
- *Add here any other AI tool you used (for example ChatGPT, Copilot, Gemini) and what you used it for. If you used none for the code, say so clearly.*

---

## 🙏 Credits

- 🧱 Built with [Next.js](https://nextjs.org), [React](https://react.dev) and [TypeScript](https://www.typescriptlang.org).
- 🌐 Optional realtime by [Supabase](https://supabase.com).
- 🎨 All visuals are drawn in code (canvas and CSS) and all sound is generated live. No external images, fonts or audio files are used.
- 🏆 Made for the **haX.baby 404 Hackathon**.

<div align="center">

**👻 Lost? Count the other lights. Find three candles. Go home. 🏠**

</div>
