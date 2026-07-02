# Quran Offline — сайт для скачивания

Статический сайт (HTML/CSS/JS, без сборки) для загрузки десктопного приложения
**Quran Offline** на macOS и Windows. Файлы установщиков берутся из **GitHub Releases**.

```
index.html      разметка страницы (RU)
styles.css      стили, фирменный синий #123283
app.js          определение ОС + конфиг ссылок на скачивание
assets/
  logo.svg      логотип приложения (книга)
  favicon.svg   иконка вкладки
```

## 1. Настроить ссылки на скачивание

Откройте `app.js` и заполните `CONFIG` вверху файла:

```js
const CONFIG = {
  repo: "OWNER/REPO",     // напр. "aitzhan/quran-offline-desktop"
  version: "0.1.0",       // текущая версия
  assets: {
    mac: "Quran-Offline-{version}-universal.dmg",
    win: "Quran-Offline-Setup-{version}.exe",
  },
};
```

Имена в `assets` **должны совпадать** с именами файлов в GitHub Release
(см. `artifactName` в electron-builder — раздел ниже). Плейсхолдер `{version}`
подставляется автоматически.

Кнопки ведут на `releases/latest/download/<файл>`, поэтому ссылки не нужно
менять при каждом новом релизе — достаточно публиковать новый Release с теми же
именами файлов. Обновляйте только `version`, чтобы на сайте отображался
правильный номер.

Пока `repo` равен `"OWNER/REPO"`, кнопки никуда не ведут (защита от битых ссылок).

## 2. Собрать установщики (в проекте приложения)

В `QuranOfflineDesktop` пока нет конфига `electron-builder`. Добавьте в его
`package.json` секцию `build` — имена файлов должны совпасть с `CONFIG.assets`:

```json
"build": {
  "appId": "com.aitzhan.quranoffline",
  "productName": "Quran Offline",
  "directories": { "output": "release" },
  "files": ["out/**/*"],
  "mac": {
    "target": [{ "target": "dmg", "arch": ["universal"] }],
    "category": "public.app-category.reference",
    "artifactName": "Quran-Offline-${version}-universal.${ext}"
  },
  "win": {
    "target": ["nsis"],
    "artifactName": "Quran-Offline-Setup-${version}.${ext}"
  }
}
```

Сборка:

```bash
npm run package:mac   # → release/Quran-Offline-0.1.0-universal.dmg
npm run package:win   # → release/Quran-Offline-Setup-0.1.0.exe
```

> macOS-сборку лучше делать на macOS, Windows — на Windows (или через CI).
> Для установки без предупреждений понадобится подпись кода (Apple Developer ID /
> Windows code signing) — это отдельный шаг, для внутреннего использования
> необязателен.

## 3. Опубликовать Release

Создайте релиз на GitHub с тегом версии (напр. `v0.1.0`) и приложите оба файла
(`.dmg` и `.exe`). Готово — кнопки на сайте заработают.

## 4. Задеплоить сайт

Любой статический хостинг:

- **GitHub Pages** — залейте содержимое в репозиторий, включите Pages для ветки.
- **Netlify / Vercel** — перетащите папку или подключите репозиторий, сборка не нужна.
- **Свой сервер** — просто раздайте эти файлы как статику.

Локальная проверка:

```bash
python3 -m http.server 8080   # затем откройте http://localhost:8080
```

## Обновление версии

1. Соберите новые установщики и опубликуйте новый GitHub Release.
2. Поменяйте `version` в `app.js` (и `assets`, если сменились имена файлов).
