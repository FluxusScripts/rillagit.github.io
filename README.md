# 🐓 Петушиный тэг VR

VR-догонялки в духе Gorilla Tag для Meta Quest (WebXR), а ещё на телефоне и ПК. Статический сайт, сборка не нужна.

## Как играть
- **Quest:** открой ссылку в браузере шлема → «Войти в VR». Отталкивайся руками от земли, стен и платформ.
- **Телефон:** «Играть на экране»: левая половина — ходьба, правая — взгляд, кнопка — прыжок.
- **ПК:** WASD, мышь (зажми и тяни), пробел.
- Красный петух — вод. Коснись другого игрока, чтобы передать ему «воду». Один — играешь с ботами.

## Мультиплеер
Работает через WebRTC (PeerJS, бесплатный публичный сервер), своего сервера не нужно.
Комната берётся из адреса: `https://ТВОЙ_НИК.github.io/РЕПО/#компания`. Кто открыл тот же адрес, тот в одной комнате.

## Выложить на GitHub Pages
```bash
git init && git add . && git commit -m "rooster tag"
git branch -M main
git remote add origin https://github.com/ТВОЙ_НИК/РЕПО.git
git push -u origin main
```
Затем в репозитории: **Settings → Pages → Source: GitHub Actions**. Workflow уже лежит в `.github/workflows/pages.yml`, после пуша сайт появится по адресу `https://ТВОЙ_НИК.github.io/РЕПО/`.

## APK для Quest
Открой [pwabuilder.com](https://www.pwabuilder.com), вставь адрес сайта → Package for stores → Meta Quest. Поставь APK через SideQuest.

## Структура
`index.html` · `style.css` · `js/game.js` (игра) · `js/net.js` (мультиплеер) · `sw.js` + `manifest.webmanifest` (PWA)
