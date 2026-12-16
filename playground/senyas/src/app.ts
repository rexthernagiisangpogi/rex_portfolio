/**
 * Senyas for the web: the Android app's screens, with its own text, colours, icons, sign clips
 * and trained models (see build.mjs). Nothing leaves the visitor's device: the camera is read
 * on the page, and saved translations last until it closes.
 */
import { Recognizer } from "./recognizer";

declare const TEXT: Record<Lang, Record<string, string>>;
declare const THEME: string;
declare const ICONS: Record<string, string>;
declare const DICTIONARY: Record<string, string>;
declare const WORDS: string[];

type Lang = "en" | "fil" | "ceb" | "war";
type Tab = "dashboard" | "voice" | "translate" | "history" | "learn" | "settings";
type Source = "sign" | "voice";

const state = {
  tab: "dashboard" as Tab,
  back: "dashboard" as Tab,
  lang: "en" as Lang,
  dark: false,
  size: 1,
  continuous: true,
  historySource: "sign" as Source,
  history: [] as { text: string; source: Source; at: Date }[],
  query: "",
  phrase: "",
  translation: "",
};

const t = (key: string, ...args: (string | number)[]) =>
  (TEXT[state.lang][key] ?? TEXT.en[key] ?? key).replace(/%(\d)\$[sd]/g, (_, i) => String(args[i - 1]));
const count = (key: string, n: number) => t(`${key}.${n === 1 ? "one" : "other"}`, n);
const icon = (name: string) => ICONS[name] ?? "";
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
const $ = <T extends HTMLElement = HTMLElement>(sel: string, from: ParentNode = document) =>
  from.querySelector<T>(sel)!;

const themeStyle = document.createElement("style");
themeStyle.textContent = THEME;
document.head.prepend(themeStyle);

$("#gear").innerHTML = icon("nav_settings");
const page = $("#page");
const nav = $("#nav");
/** Stops whatever the current screen has running (camera, timers, microphone). */
let leave = () => {};

function toast(message: string) {
  document.querySelector(".toast")?.remove();
  const el = document.createElement("div");
  el.className = "toast";
  el.setAttribute("role", "status");
  el.textContent = message;
  $("#app").append(el);
  setTimeout(() => el.remove(), 2200);
}

function go(tab: Tab) {
  leave();
  leave = () => {};
  if (tab === "settings" && state.tab !== "settings") state.back = state.tab;
  state.tab = tab;
  render();
  page.scrollTop = 0;
}

function render() {
  const root = document.documentElement;
  root.toggleAttribute("data-dark", state.dark);
  root.lang = state.lang;
  root.style.setProperty("--k", String(state.size));
  $("#gear").hidden = state.tab === "settings";
  $("#gear").setAttribute("aria-label", t("tab_settings"));
  nav.hidden = state.tab === "settings";
  page.className = `page ${state.tab}`;
  nav.innerHTML = (
    [
      ["dashboard", "nav_dashboard", "tab_dashboard"],
      ["voice", "nav_voice", "tab_voice"],
      ["translate", "nav_translate", "tab_translate"],
      ["history", "nav_history", "tab_history"],
      ["learn", "nav_vocabulary", "tab_vocabulary"],
    ] as const
  )
    .map(
      ([id, ic, label]) =>
        `<button data-go="${id}" class="nav-${id}"${state.tab === id ? ' aria-current="page"' : ""}><i>${icon(ic)}</i><span>${t(label)}</span></button>`,
    )
    .join("");
  SCREENS[state.tab]();
}

const title = (a: string, b: string) => `<header><h1>${t(a)}</h1><p class="sub">${t(b)}</p></header>`;

// ---------- Dashboard ----------

function dashboard() {
  const card = (to: Tab, tile: string, ic: string, key: string) =>
    `<button class="card row" data-go="${to}" aria-label="${esc(t(`${key}_content_description`))}">
      <i class="tile ${tile}">${icon(ic)}</i>
      <span><b>${t(`${key}_title`)}</b><small>${t(`${key}_description`)}</small></span>
      <i class="chev">${icon("dashboard_arrow")}</i></button>`;
  page.innerHTML = `
    <div class="brand"><img src="./senyas_logo.jpg" alt="" /><span><b>${t("app_name")}</b><small>${t("dashboard_brand_subtitle")}</small></span></div>
    ${title("dashboard_title", "dashboard_subtitle")}
    <section class="hero"><i>${icon("nav_translate")}</i>
      <h2>${t("dashboard_translate_title")}</h2><p>${t("dashboard_translate_description")}</p>
      <button class="btn white" data-go="translate">${icon("nav_translate")}${t("dashboard_open")}</button></section>
    <h2 class="section">${t("dashboard_explore")}</h2>
    ${card("voice", "teal", "nav_voice", "dashboard_voice")}
    ${card("learn", "violet", "nav_vocabulary", "dashboard_learn")}
    ${card("history", "amber", "nav_history", "dashboard_history")}
    <div class="tip"><i>${icon("tip")}</i><span><b>${t("dashboard_tip_title")}</b><small>${t("dashboard_tip_body")}</small></span></div>`;
}

// ---------- Sign to text ----------

let loading: Promise<Recognizer> | null = null;
const recognizer = () =>
  (loading ??= Recognizer.load().catch((e) => {
    loading = null;
    throw e;
  }));

/** MediaPipe's hand skeleton: which of the 21 points join up. */
const BONES = [
  [0, 1], [1, 2], [2, 3], [3, 4], [0, 5], [5, 6], [6, 7], [7, 8], [5, 9], [9, 10], [10, 11], [11, 12],
  [9, 13], [13, 14], [14, 15], [15, 16], [13, 17], [17, 18], [18, 19], [19, 20], [0, 17],
];
/** Signs the avatar performs for anyone without a camera: the ones the model reads well from it. */
const SAMPLES = ["Tulong", "Ibigay", "Hugas", "Dalhin", "Putolin"];
let nextSample = 0;

function translate() {
  page.innerHTML = `
    ${title("translate_title", "translate_subtitle")}
    <div class="camera"><video playsinline muted></video><canvas></canvas><div class="scrim"></div>
      <button class="chip" data-act="sample">Try it without a camera</button>
      <button class="fab" data-act="flip" aria-label="${esc(t("flip_camera"))}">${icon("flip_camera")}</button>
      <p class="status" role="status"></p></div>
    <div class="card out"><small>${t("translate_output_title")}</small>
      <div class="text" aria-live="polite" data-hint="${esc(t("translation_hint"))}"></div>
      <div class="btns"><button class="btn tonal" data-act="clear">${icon("translate_clear")}${t("btn_clear")}</button>
      <button class="btn tonal" data-act="copy">${icon("translate_copy")}${t("btn_copy")}</button>
      <button class="btn" data-act="save">${icon("translate_save")}${t("btn_save")}</button></div></div>`;

  const video = $<HTMLVideoElement>("video", page);
  const canvas = $<HTMLCanvasElement>("canvas", page);
  const ctx = canvas.getContext("2d")!;
  const status = $(".status", page);
  const output = $(".text", page);
  const show = () => {
    output.textContent = state.translation;
    output.scrollTop = output.scrollHeight;
  };
  show();

  let alive = true;
  let stream: MediaStream | null = null;
  let front = true;
  let mode: "camera" | "sample" | "none" = "none";
  let engine: Recognizer | null = null;
  let frame = 0;
  let lastTime = -1;
  let settled: ReturnType<typeof setTimeout>;
  const say = (text: string) => (status.textContent = text);
  /** Show a message, then go back to the usual prompt. */
  const brief = (text: string) => {
    say(text);
    clearTimeout(settled);
    settled = setTimeout(() => alive && say(t("translate_status_ready")), 2600);
  };

  const heard = (seen: { word: string; accepted: boolean } | null) => {
    if (!seen) return;
    if (!seen.accepted) return brief(t("translate_status_not_sure"));
    state.translation = `${state.translation} ${seen.word}`.trim();
    show();
    brief(seen.word);
  };

  const draw = (hands: { x: number; y: number }[][]) => {
    const box = canvas.getBoundingClientRect();
    const width = canvas.offsetWidth;
    const height = canvas.offsetHeight;
    const dpr = box.width ? Math.min(3, (devicePixelRatio * box.width) / width + 1) : 1;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);
    const fit = mode === "sample" ? Math.min : Math.max; // the avatar is shown whole
    const k = fit(width / video.videoWidth, height / video.videoHeight);
    const mirror = mode === "camera" && front;
    const place = (p: { x: number; y: number }) => [
      width / 2 + ((mirror ? 1 - p.x : p.x) - 0.5) * video.videoWidth * k,
      height / 2 + (p.y - 0.5) * video.videoHeight * k,
    ];
    for (const hand of hands) {
      const points = hand.map(place);
      ctx.strokeStyle = "#00E08A";
      ctx.lineWidth = 3;
      ctx.lineCap = "round";
      ctx.beginPath();
      for (const [a, b] of BONES) {
        ctx.moveTo(points[a][0], points[a][1]);
        ctx.lineTo(points[b][0], points[b][1]);
      }
      ctx.stroke();
      ctx.fillStyle = "#fff";
      for (const [x, y] of points) {
        ctx.beginPath();
        ctx.arc(x, y, 3.6, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  };

  const loop = () => {
    if (!alive) return;
    frame = requestAnimationFrame(loop);
    if (!engine || mode === "none" || video.readyState < 2 || video.currentTime === lastTime) return;
    lastTime = video.currentTime;
    try {
      const seen = engine.look(video, video.videoWidth, video.videoHeight, performance.now());
      draw(seen.hands);
      if (seen.result) heard(seen.result);
      else if (seen.capturing) {
        clearTimeout(settled);
        say(t("translate_status_watching"));
      }
    } catch (error) {
      engine = null;
      say(t("translate_inference_failed"));
      console.error(error);
    }
  };

  const stop = () => {
    stream?.getTracks().forEach((track) => track.stop());
    stream = null;
    video.srcObject = null;
    video.removeAttribute("src");
    video.load();
    engine?.reset();
    lastTime = -1;
  };

  const camera = async () => {
    stop();
    mode = "none";
    try {
      const next = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: front ? "user" : "environment", width: { ideal: 640 }, height: { ideal: 480 } },
      });
      if (!alive) return next.getTracks().forEach((track) => track.stop());
      stream = next;
      video.className = front ? "mirror" : "";
      video.loop = false;
      video.srcObject = next;
      await video.play();
      mode = "camera";
      say(engine ? t("translate_status_ready") : "Loading the sign models…");
    } catch {
      if (alive) say(`${t("camera_permission_required")}. Or try it without a camera.`);
    }
  };

  const sample = async () => {
    stop();
    const word = SAMPLES[nextSample++ % SAMPLES.length];
    mode = "sample";
    video.className = "whole";
    video.loop = false;
    video.src = `./learn_words/${word}.mp4`;
    video.onended = () => {
      if (mode !== "sample" || !alive) return;
      const last = engine?.finish() ?? null;
      if (last) heard(last);
    };
    if (!engine) {
      say("Loading the sign models…");
      await recognizer().catch(() => null);
      if (!alive) return;
    }
    say(t("translate_status_watching"));
    $(".chip", page).textContent = "Try another sign";
    await video.play().catch(() => {});
  };

  page.onclick = (e) => {
    const act = (e.target as HTMLElement).closest<HTMLElement>("[data-act]")?.dataset.act;
    if (act === "sample") void sample();
    if (act === "flip") {
      front = mode === "camera" ? !front : true;
      void camera();
    }
    if (act === "clear") {
      state.translation = "";
      show();
    }
    if (act === "copy" && state.translation)
      void navigator.clipboard?.writeText(state.translation).then(() => toast(t("translate_copied")));
    if (act === "save" && state.translation) {
      state.history.unshift({ text: state.translation, source: "sign", at: new Date() });
      toast(t("translate_saved_to_history"));
    }
  };

  say("Loading the sign models…");
  recognizer()
    .then((r) => {
      if (!alive) return;
      engine = r;
      engine.reset();
      if (mode === "camera") say(t("translate_status_ready"));
    })
    .catch((error) => {
      console.error(error);
      if (alive) say(t("translate_model_setup_failed"));
    });
  void camera();
  loop();
  leave = () => {
    alive = false;
    cancelAnimationFrame(frame);
    clearTimeout(settled);
    stop();
    page.onclick = null;
  };
}

// ---------- Text to sign ----------

type Card = { letter: string; word: string };
/** Spells each word in FSL letters, through the app's small English-to-Filipino dictionary. */
const spell = (sentence: string): Card[] =>
  sentence
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .flatMap((word) => {
      const clean = word.replace(/[^a-z]/g, "");
      return [...(Object.hasOwn(DICTIONARY, clean) ? DICTIONARY[clean] : clean.toUpperCase())].map(
        (letter) => ({ letter, word }),
      );
    });

function voice() {
  page.innerHTML = `
    ${title("voice_title", "voice_subtitle")}
    <div class="card stage"><div class="idle"><i class="tile primary">${icon("voice_mic_primary") || icon("voice_mic")}</i><p role="status">${t("voice_hint")}</p></div>
      <div class="sign" hidden><img alt="" /><b></b><small></small></div></div>
    <div class="btns after" hidden><button class="btn tonal" data-act="replay">${icon("voice_replay")}${t("voice_replay")}</button>
      <button class="btn tonal" data-act="clear">${icon("voice_clear")}${t("btn_clear")}</button>
      <button class="btn" data-act="save">${icon("translate_save")}${t("voice_save")}</button></div>
    <form class="ask"><label><input enterkeyhint="done" autocomplete="off" placeholder="${esc(t("voice_input_hint"))}" aria-label="${esc(t("voice_input_hint"))}" value="${esc(state.phrase)}" />
      <button type="button" class="mic" data-act="mic" aria-label="${esc(t("voice_start_listening"))}">${icon("voice_mic")}</button></label>
      <button class="send" aria-label="${esc(t("voice_translate"))}">${icon("send")}</button></form>`;
  const input = $<HTMLInputElement>("input", page);
  const idle = $(".idle", page);
  const hint = $(".idle p", page);
  const sign = $(".sign", page);
  const after = $(".after", page);
  let cards: Card[] = [];
  let timer: ReturnType<typeof setInterval> | undefined;
  let speech: any = null;

  const reset = (message = t("voice_hint")) => {
    clearInterval(timer);
    cards = [];
    sign.hidden = after.hidden = true;
    idle.hidden = false;
    hint.textContent = message;
  };
  const play = () => {
    clearInterval(timer);
    idle.hidden = true;
    sign.hidden = after.hidden = false;
    let i = 0;
    const image = $<HTMLImageElement>("img", sign);
    const step = () => {
      const card = cards[i];
      image.src = `./letters/${card.letter}.webp`;
      image.alt = t("sign_image_description", card.letter);
      image.getAnimations().forEach((a) => a.cancel());
      image.animate([{ opacity: 0 }, { opacity: 1 }], 220);
      $("b", sign).textContent = card.word.toUpperCase();
      $("small", sign).textContent = `${card.letter}  •  ${i + 1} / ${cards.length}`;
      if (++i >= cards.length) clearInterval(timer);
    };
    step();
    if (cards.length > 1) timer = setInterval(step, 800);
  };
  const submit = () => {
    const phrase = input.value.trim();
    state.phrase = phrase;
    if (!phrase) return reset(t("voice_empty_input"));
    const next = spell(phrase);
    reset(t("voice_no_signs"));
    cards = next;
    if (cards.length) {
      for (const letter of new Set(cards.map((c) => c.letter))) new Image().src = `./letters/${letter}.webp`;
      play();
    }
  };
  const listen = () => {
    if (speech) return speech.stop();
    const Speech = (window as any).SpeechRecognition ?? (window as any).webkitSpeechRecognition;
    if (!Speech) return reset(t("voice_speech_unavailable"));
    reset(t("listening"));
    speech = new Speech();
    speech.lang = "fil-PH";
    speech.interimResults = true;
    const mic = $(".mic", page);
    mic.classList.add("on");
    speech.onresult = (e: any) => {
      const text = e.results[0][0].transcript;
      hint.textContent = text;
      if (e.results[0].isFinal) {
        input.value = text;
        submit();
      }
    };
    speech.onerror = (e: any) =>
      reset(
        t(
          e.error === "not-allowed"
            ? "microphone_permission_required"
            : e.error === "network"
              ? "voice_network_error"
              : "no_speech",
        ),
      );
    speech.onend = () => {
      speech = null;
      mic.classList.remove("on");
      if (hint.textContent === t("listening")) reset(t("no_speech"));
    };
    speech.start();
  };

  $<HTMLFormElement>("form", page).onsubmit = (e) => {
    e.preventDefault();
    input.blur();
    submit();
  };
  page.onclick = (e) => {
    const act = (e.target as HTMLElement).closest<HTMLElement>("[data-act]")?.dataset.act;
    if (act === "mic") listen();
    if (act === "replay") play();
    if (act === "clear") {
      input.value = state.phrase = "";
      reset();
    }
    if (act === "save" && state.phrase) {
      state.history.unshift({ text: state.phrase, source: "voice", at: new Date() });
      toast(t("voice_saved_to_history"));
    }
  };
  leave = () => {
    clearInterval(timer);
    speech?.abort();
    page.onclick = null;
  };
}

// ---------- History ----------

function history() {
  const items = state.history.filter((h) => h.source === state.historySource);
  const toggle = (id: Source, key: string) =>
    `<button data-source="${id}" aria-pressed="${state.historySource === id}">${t(key)}</button>`;
  page.innerHTML = `
    ${title("history_title", "history_subtitle")}
    <div class="seg">${toggle("sign", "history_sign_to_text")}${toggle("voice", "history_voice_to_sign")}</div>
    ${
      items.length
        ? `<p class="summary"><b>${t("history_count", items.length)}</b></p>` +
          items
            .map(
              (h) =>
                `<div class="card row"><i class="tile primary aa">${t("history_entry_icon")}</i><span><b>${esc(h.text)}</b><small>${h.at.toLocaleString([], { dateStyle: "medium", timeStyle: "short" })}</small></span>
                 <button class="del" data-del="${state.history.indexOf(h)}" aria-label="${esc(t("history_delete_button"))}">${icon("delete")}</button></div>`,
            )
            .join("")
        : `<div class="empty"><i class="tile primary big">${icon("history_empty")}</i><h2>${t(state.historySource === "sign" ? "no_history" : "no_voice_history")}</h2>
           <p>${t("history_empty_detail")}</p><button class="btn tonal" data-go="${state.historySource === "sign" ? "translate" : "voice"}">${t("history_empty_action")}</button></div>`
    }`;
  page.onclick = (e) => {
    const el = (e.target as HTMLElement).closest<HTMLElement>("[data-source],[data-del]");
    if (el?.dataset.source) state.historySource = el.dataset.source as Source;
    else if (el?.dataset.del) {
      state.history.splice(Number(el.dataset.del), 1);
      toast(t("history_deleted"));
    } else return;
    history();
  };
  leave = () => void (page.onclick = null);
}

// ---------- Learn ----------

const LETTERS = [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"];
const NUMBERS = [..."123456789"];

function learn() {
  page.innerHTML = `${title("learn_title", "learn_subtitle")}
    <label class="search">${icon("search_secondary")}<input type="search" placeholder="${esc(t("learn_search_hint"))}" aria-label="${esc(t("learn_search_hint"))}" value="${esc(state.query)}" /></label>
    <div class="groups"></div>`;
  const groups = $(".groups", page);
  const list = () => {
    const q = state.query.trim().toLowerCase();
    const match = (s: string) => s.toLowerCase().includes(q);
    const group = (name: string, counter: string, kind: string, items: string[], image: (s: string) => string) =>
      items.length || kind === "letter"
        ? `<div class="head"><h2>${t(name)}</h2><small>${count(counter, items.length)}</small></div><div class="grid ${kind}">${items
            .map(
              (s) =>
                `<button class="card" data-kind="${kind}" data-sign="${s}"><img src="${image(s)}" alt="" loading="lazy" /><b>${s}</b><small>${t("learn_card_hint")}</small></button>`,
            )
            .join("")}</div>`
        : "";
    groups.innerHTML =
      group("learn_alphabet", "learn_letter_count", "letter", LETTERS.filter(match), (s) => `./letters/${s}.webp`) +
      group("learn_numbers", "learn_number_count", "number", NUMBERS.filter(match), (s) => `./learn_numbers/${s}.jpg`) +
      group("learn_words", "learn_word_count", "word", WORDS.filter(match), (s) => `./learn_words/${s}.jpg`);
  };
  list();
  $<HTMLInputElement>("input", page).oninput = (e) => {
    state.query = (e.target as HTMLInputElement).value;
    list();
  };
  groups.onclick = (e) => {
    const card = (e.target as HTMLElement).closest<HTMLElement>("[data-sign]");
    if (card) sheet(card.dataset.kind!, card.dataset.sign!, card);
  };
}

/** The sign up close: its clip on a loop and how to make it, growing out of the card. */
function sheet(kind: string, sign: string, from: HTMLElement) {
  const isLetter = kind === "letter";
  const src = isLetter ? `./letters/${sign}.mp4` : `./learn_${kind}s/${sign}.mp4`;
  const box = document.createElement("dialog");
  box.className = "sheet";
  box.setAttribute("aria-label", sign);
  box.innerHTML = `<div class="panel"><div class="top"><span><h2>${t(isLetter ? "learn_sheet_title" : `learn_${kind}_sheet_title`, sign)}</h2>
      <small>${t(isLetter ? "learn_sheet_subtitle" : `learn_${kind}_sheet_subtitle`)}</small></span><button class="link">${t("close")}</button></div>
      <video src="${src}" autoplay loop muted playsinline></video><p>${t(`sign_${kind}_${sign.toLowerCase()}`)}</p></div>`;
  const video = $<HTMLVideoElement>("video", box);
  video.onerror = () => {
    const image = new Image();
    image.src = `./letters/${sign}.webp`;
    image.alt = t("sign_image_description", sign);
    if (isLetter) video.replaceWith(image);
    else toast(t("learn_video_playback_failed"));
  };
  box.onclick = (e) => {
    const target = e.target as HTMLElement;
    if (target === box || target.closest(".link")) box.close();
  };
  box.onclose = () => box.remove();
  $("#app").append(box);
  box.showModal();
  const panel = $(".panel", box);
  const a = from.getBoundingClientRect();
  const b = panel.getBoundingClientRect();
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
    panel.animate(
      [
        {
          transform: `translate(${a.x + a.width / 2 - b.x - b.width / 2}px, ${a.y + a.height / 2 - b.y - b.height / 2}px) scale(${a.width / b.width}, ${a.height / b.height})`,
        },
        { transform: "none" },
      ],
      { duration: 320, easing: "cubic-bezier(0.4, 0, 0.2, 1)" },
    );
}

// ---------- Settings ----------

const LANGS: [Lang, string][] = [
  ["en", "language_english"],
  ["fil", "language_filipino"],
  ["ceb", "language_cebuano"],
  ["war", "language_waray"],
];
const SIZES: [number, string][] = [
  [1, "text_size_standard"],
  [1.12, "text_size_large"],
  [1.25, "text_size_extra_large"],
];

function settings() {
  const head = (tile: string, ic: string, a: string, b: string) =>
    `<i class="tile small ${tile}">${icon(ic)}</i><span><b>${t(a)}</b><small>${t(b)}</small></span>`;
  page.innerHTML = `
    <button class="backbtn" data-go="${state.back}" aria-label="${esc(t("back"))}">${icon("nav_back")}</button>
    ${title("tab_settings", "settings_subtitle")}
    <h3>${t("settings_language_section")}</h3>
    <div class="card set"><div class="row">${head("amber", "settings_language", "settings_language", "settings_language_description")}</div>
      ${LANGS.map(([id, key]) => `<label class="radio"><input type="radio" name="lang" value="${id}" ${state.lang === id ? "checked" : ""} />${t(key)}</label>`).join("")}</div>
    <h3>${t("appearance")}</h3>
    <div class="card set"><div class="row">${head("primary", "settings_text_size", "text_size_title", "text_size_description")}</div>
      <div class="seg thin">${SIZES.map(([s, key]) => `<button data-size="${s}" aria-pressed="${state.size === s}">${t(key)}</button>`).join("")}</div><hr />
      <label class="row">${head("violet", "settings_dark_mode", "settings_dark_mode", "settings_dark_mode_description")}<input type="checkbox" class="switch" name="dark" ${state.dark ? "checked" : ""} /></label></div>
    <h3>${t("settings_detection")}</h3>
    <div class="card set"><label class="row">${head("teal", "settings_detection", "settings_continuous_detection", "settings_continuous_detection_description")}<input type="checkbox" class="switch" name="continuous" ${state.continuous ? "checked" : ""} /></label></div>`;
  page.onchange = (e) => {
    const input = e.target as HTMLInputElement;
    if (input.name === "lang") state.lang = input.value as Lang;
    if (input.name === "dark") state.dark = input.checked;
    if (input.name === "continuous") state.continuous = input.checked;
    const top = page.scrollTop;
    render();
    page.scrollTop = top;
  };
  page.onclick = (e) => {
    const size = (e.target as HTMLElement).closest<HTMLElement>("[data-size]")?.dataset.size;
    if (!size) return;
    state.size = Number(size);
    const top = page.scrollTop;
    render();
    page.scrollTop = top;
  };
  leave = () => void (page.onclick = page.onchange = null);
}

const SCREENS: Record<Tab, () => void> = { dashboard, translate, voice, history, learn, settings };

document.addEventListener("click", (e) => {
  const to = (e.target as HTMLElement).closest<HTMLElement>("[data-go]")?.dataset.go;
  if (to) go(to as Tab);
});
render();
setTimeout(() => $("#splash").classList.add("gone"), 1500);
setTimeout(() => $("#splash").remove(), 2000);
