# js-async-api-variant1

## Функціональні можливості

- Пошук GitHub користувача за username.
- Виведення профілю користувача:
  - аватар;
  - ім'я;
  - username;
  - bio;
  - кількість репозиторіїв;
  - followers;
  - following.
- Виведення списку репозиторіїв.
- Сортування репозиторіїв:
  - за stars;
  - за forks;
  - за датою оновлення.
- Перегляд деталей репозиторію:
  - опис;
  - stars;
  - forks;
  - README;
  - мови програмування;
  - contributors.
- Паралельне завантаження профілю та репозиторіїв через `Promise.all`.
- Loading state під час завантаження.
- Обробка помилок.
- Обробка неіснуючих користувачів.
- Обробка GitHub API rate limit.

## Використані API

У проєкті використовується GitHub REST API:

```text
https://api.github.com/users/{username}
https://api.github.com/users/{username}/repos
https://api.github.com/repos/{username}/{repo}
https://api.github.com/repos/{username}/{repo}/readme
https://api.github.com/repos/{username}/{repo}/languages
https://api.github.com/repos/{username}/{repo}/contributors

Як запустити проєкт
Варіант 1
Відкрити файл index.html у браузері.

Варіант 2
У VS Code встановити розширення Live Server.
Потім натиснути правою кнопкою на index.html і вибрати: Open with Live Server