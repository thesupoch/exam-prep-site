# Правила для Claude в этом проекте

- После любого изменения сайта публикуй обновление сам, не спрашивая: пересобери, закоммить и отправь на GitHub.
  1. Правки вносятся в `src/` (template.html, style.css, файлы данных).
  2. Сборка: `node src/build.js data/tgp.txt docs/index.html`
  3. `git add -A`, `git commit`, `git push` (ветка `main`, remote `origin` = github.com/thesupoch/exam-prep-site).
  4. Проверь сборку Pages (`gh api repos/thesupoch/exam-prep-site/pages/builds/latest`) и открой https://thesupoch.github.io/exam-prep-site/.
- GitHub CLI: `C:\Program Files\GitHub CLI\gh.exe` (может не быть в PATH у bash), аккаунт thesupoch.
- Не меняй видимость репозитория и не удаляй его без прямой просьбы.
- Пользователь пишет по-русски, отвечай по-русски.
