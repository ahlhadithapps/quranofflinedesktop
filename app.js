/* =========================================================
   Quran Offline — download site logic
   ---------------------------------------------------------
   НАСТРОЙКА: замените значения в CONFIG на свои после того,
   как соберёте установщики и опубликуете GitHub Release.
   ========================================================= */

const CONFIG = {
  // GitHub-репозиторий в формате "владелец/репозиторий".
  // Например: "aitzhan/quran-offline-desktop"
  repo: "AkhmetovA9910/quran_offline_assets",

  // Текущая версия (показывается на сайте).
  version: "0.1.0",

  // Имена файлов установщиков в GitHub Release.
  // Должны совпадать с artifactName в конфиге electron-builder.
  // Плейсхолдер {version} подставляется автоматически.
  assets: {
    mac: "Quran-Offline-{version}-universal.dmg", // Apple Silicon + Intel
    win: "Quran-Offline-Setup-{version}.exe",
  },
};

/* --------------------------------------------------------- */

const OS = { MAC: "mac", WIN: "win", OTHER: "other" };

function detectOS() {
  const ua = navigator.userAgent;
  const platform = (navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || "";
  const hay = (platform + " " + ua).toLowerCase();
  if (hay.includes("mac")) return OS.MAC;
  if (hay.includes("win")) return OS.WIN;
  return OS.OTHER;
}

// Ссылка на скачивание конкретного установщика через "latest".
function downloadUrl(kind) {
  const file = (CONFIG.assets[kind] || "").replace("{version}", CONFIG.version);
  if (CONFIG.repo === "OWNER/REPO" || !file) return null; // ещё не настроено
  return `https://github.com/${CONFIG.repo}/releases/latest/download/${file}`;
}

function releasesUrl() {
  if (CONFIG.repo === "OWNER/REPO") return null;
  return `https://github.com/${CONFIG.repo}/releases`;
}

const OS_ICON = {
  mac: '<svg viewBox="0 0 24 24"><path d="M16.365 1.43c0 1.14-.417 2.203-1.11 2.98-.83.93-2.19 1.65-3.32 1.56-.14-1.12.42-2.31 1.06-3.06.72-.85 2.02-1.5 3.14-1.55.02.02.13.05.13.07zM20.7 17.03c-.55 1.27-.82 1.84-1.53 2.96-.99 1.57-2.39 3.53-4.12 3.54-1.54.02-1.93-1.01-4.02-1-2.09.01-2.52 1.02-4.06 1-1.73-.01-3.05-1.77-4.04-3.34C1.13 17.4.72 13.09 2.31 10.4c1.03-1.79 2.66-2.84 4.19-2.84 1.56 0 2.54 1.03 4.03 1.03 1.44 0 2.31-1.03 4.11-1.03 1.36 0 2.8.74 3.83 2.02-3.36 1.84-2.82 6.66.23 7.45z"/></svg>',
  win: '<svg viewBox="0 0 24 24"><path d="M3 5.1 10.5 4v7.5H3V5.1zM11.5 3.9 21 2.5v9H11.5V3.9zM3 12.5h7.5V20L3 18.9v-6.4zm8.5 0H21v9l-9.5-1.4v-7.6z"/></svg>',
};
const OS_NAME = { mac: "macOS", win: "Windows" };

function bindDownload(el, kind) {
  const url = downloadUrl(kind);
  if (url) {
    el.setAttribute("href", url);
  } else {
    // Не настроено: не даём перейти на битую ссылку.
    el.setAttribute("href", "#download");
    el.setAttribute("title", "Ссылка на скачивание ещё не настроена (см. CONFIG в app.js)");
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const os = detectOS();

  // Версия в разных местах.
  document.querySelectorAll("#hero-version, #dl-version").forEach((n) => {
    n.textContent = CONFIG.version;
  });
  const year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());

  // Файлы (расширения) под кнопками.
  document.querySelectorAll("[data-file]").forEach((n) => {
    const kind = n.getAttribute("data-file");
    n.textContent = (CONFIG.assets[kind] || "").replace("{version}", CONFIG.version);
  });

  // Кнопки скачивания в секции download.
  document.querySelectorAll('[data-download="mac"]').forEach((el) => bindDownload(el, "mac"));
  document.querySelectorAll('[data-download="win"]').forEach((el) => bindDownload(el, "win"));

  // Главная кнопка в hero — под определённую систему.
  const primary = document.getElementById("primary-download");
  const pText = document.getElementById("primary-download-text");
  const pSub = document.getElementById("primary-download-sub");
  const pIcon = document.getElementById("primary-download-icon");
  const secondary = document.getElementById("secondary-download");

  if (os === OS.MAC || os === OS.WIN) {
    bindDownload(primary, os);
    pText.textContent = `Скачать для ${OS_NAME[os]}`;
    pSub.textContent = os === OS.MAC ? "Apple Silicon и Intel · .dmg" : "Windows 10/11 · .exe";
    pIcon.innerHTML = OS_ICON[os];
    if (secondary) secondary.textContent = os === OS.MAC ? "Версия для Windows" : "Версия для macOS";
  } else {
    // Неизвестная система (Linux и т.п.) — ведём к выбору.
    primary.setAttribute("href", "#download");
    pText.textContent = "Скачать приложение";
    pSub.textContent = "Выберите вашу платформу ниже";
    if (secondary) secondary.style.display = "none";
  }

  // Подсветка карточки под текущую ОС.
  const card = document.getElementById(os === OS.MAC ? "card-mac" : os === OS.WIN ? "card-win" : "");
  if (card) card.classList.add("is-detected");

  // Ссылка на все релизы.
  const all = document.getElementById("all-releases");
  const rel = releasesUrl();
  if (all && rel) all.setAttribute("href", rel);
});
