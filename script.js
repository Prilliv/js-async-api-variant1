const API_BASE = "https://api.github.com";

const usernameInput = document.getElementById("usernameInput");
const searchBtn = document.getElementById("searchBtn");
const loading = document.getElementById("loading");
const errorBlock = document.getElementById("error");
const profileBlock = document.getElementById("profile");
const reposBlock = document.getElementById("repos");
const sortBlock = document.getElementById("sortBlock");
const sortSelect = document.getElementById("sortSelect");
const repoDetailsBlock = document.getElementById("repoDetails");

let currentRepos = [];
let currentUsername = "";

function showLoading() {
  loading.classList.remove("hidden");
}

function hideLoading() {
  loading.classList.add("hidden");
}

function showError(message) {
  errorBlock.textContent = message;
  errorBlock.classList.remove("hidden");
}

function clearError() {
  errorBlock.textContent = "";
  errorBlock.classList.add("hidden");
}

function clearUI() {
  profileBlock.classList.add("hidden");
  sortBlock.classList.add("hidden");
  repoDetailsBlock.classList.add("hidden");
  profileBlock.innerHTML = "";
  reposBlock.innerHTML = "";
  repoDetailsBlock.innerHTML = "";
}

function validateUsername(username) {
  if (!username || username.trim() === "") {
    throw new Error("Введіть GitHub username.");
  }

  if (username.includes(" ")) {
    throw new Error("Username не повинен містити пробіли.");
  }
}

async function fetchJson(url) {
  const response = await fetch(url);

  if (response.status === 404) {
    throw new Error("Користувача або ресурс не знайдено.");
  }

  if (response.status === 403) {
    throw new Error("Перевищено ліміт GitHub API. Спробуйте пізніше.");
  }

  if (!response.ok) {
    throw new Error(`Помилка запиту: ${response.status}`);
  }

  const data = await response.json();

  if (!data) {
    throw new Error("API повернув порожню відповідь.");
  }

  return data;
}

async function loadUserData(username) {
  const userUrl = `${API_BASE}/users/${username}`;
  const reposUrl = `${API_BASE}/users/${username}/repos?per_page=100`;

  // Паралельне завантаження профілю та репозиторіїв
  const [user, repos] = await Promise.all([
    fetchJson(userUrl),
    fetchJson(reposUrl)
  ]);

  if (!Array.isArray(repos)) {
    throw new Error("Некоректна відповідь API: репозиторії повинні бути масивом.");
  }

  return { user, repos };
}

function renderProfile(user) {
  profileBlock.innerHTML = `
    <img src="${user.avatar_url}" alt="Avatar" />
    <div class="profile-info">
      <h2>${user.name || user.login}</h2>
      <p><strong>Username:</strong> ${user.login}</p>
      <p>${user.bio || "Bio відсутнє"}</p>

      <div class="stats">
        <div class="stat">Репозиторії: ${user.public_repos}</div>
        <div class="stat">Підписники: ${user.followers}</div>
        <div class="stat">Підписки: ${user.following}</div>
      </div>

      <p>
        <a href="${user.html_url}" target="_blank">Відкрити GitHub профіль</a>
      </p>
    </div>
  `;

  profileBlock.classList.remove("hidden");
}

function sortRepos(repos, sortType) {
  const sortedRepos = [...repos];

  if (sortType === "stars") {
    sortedRepos.sort((a, b) => b.stargazers_count - a.stargazers_count);
  }

  if (sortType === "forks") {
    sortedRepos.sort((a, b) => b.forks_count - a.forks_count);
  }

  if (sortType === "updated") {
    sortedRepos.sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at));
  }

  return sortedRepos;
}

function renderRepos(repos) {
  reposBlock.innerHTML = "";

  if (repos.length === 0) {
    reposBlock.innerHTML = "<p>У користувача немає публічних репозиторіїв.</p>";
    return;
  }

  repos.forEach((repo) => {
    const card = document.createElement("div");
    card.className = "repo-card";

    card.innerHTML = `
      <h3>${repo.name}</h3>
      <p>${repo.description || "Опис відсутній"}</p>
      <p>⭐ Stars: ${repo.stargazers_count}</p>
      <p>🍴 Forks: ${repo.forks_count}</p>
      <p>Мова: ${repo.language || "Не вказано"}</p>
      <p>Оновлено: ${new Date(repo.updated_at).toLocaleDateString()}</p>
      <button data-repo="${repo.name}">Деталі</button>
    `;

    reposBlock.appendChild(card);
  });

  document.querySelectorAll(".repo-card button").forEach((button) => {
    button.addEventListener("click", () => {
      const repoName = button.dataset.repo;
      loadRepoDetails(currentUsername, repoName);
    });
  });
}

async function loadRepoDetails(username, repoName) {
  try {
    showLoading();
    repoDetailsBlock.classList.add("hidden");
    repoDetailsBlock.innerHTML = "";

    const repoUrl = `${API_BASE}/repos/${username}/${repoName}`;
    const readmeUrl = `${API_BASE}/repos/${username}/${repoName}/readme`;
    const languagesUrl = `${API_BASE}/repos/${username}/${repoName}/languages`;
    const contributorsUrl = `${API_BASE}/repos/${username}/${repoName}/contributors`;

    const repo = await fetchJson(repoUrl);

    let readmeText = "README не знайдено.";
    let languages = {};
    let contributors = [];

    try {
      const readme = await fetchJson(readmeUrl);
      readmeText = atob(readme.content.replace(/\n/g, ""));
    } catch {
      readmeText = "README не знайдено або недоступний.";
    }

    try {
      languages = await fetchJson(languagesUrl);
    } catch {
      languages = {};
    }

    try {
      contributors = await fetchJson(contributorsUrl);
    } catch {
      contributors = [];
    }

    renderRepoDetails(repo, readmeText, languages, contributors);
  } catch (error) {
    showError(error.message);
  } finally {
    hideLoading();
  }
}

function renderRepoDetails(repo, readmeText, languages, contributors) {
  const languagesList = Object.keys(languages).length
    ? Object.keys(languages).join(", ")
    : "Мови не вказані";

  const contributorsList = contributors.length
    ? contributors.slice(0, 5).map((user) => user.login).join(", ")
    : "Contributors відсутні або недоступні";

  repoDetailsBlock.innerHTML = `
    <h2>Деталі репозиторію: ${repo.name}</h2>
    <p><strong>Опис:</strong> ${repo.description || "Опис відсутній"}</p>
    <p><strong>Stars:</strong> ${repo.stargazers_count}</p>
    <p><strong>Forks:</strong> ${repo.forks_count}</p>
    <p><strong>Мови:</strong> ${languagesList}</p>
    <p><strong>Contributors:</strong> ${contributorsList}</p>
    <p>
      <a href="${repo.html_url}" target="_blank">Відкрити репозиторій</a>
    </p>

    <h3>README</h3>
    <pre>${readmeText.substring(0, 3000)}</pre>
  `;

  repoDetailsBlock.classList.remove("hidden");
}

async function handleSearch() {
  const username = usernameInput.value.trim();

  try {
    validateUsername(username);

    clearError();
    clearUI();
    showLoading();

    currentUsername = username;

    const { user, repos } = await loadUserData(username);

    currentRepos = repos;

    renderProfile(user);
    renderRepos(sortRepos(currentRepos, sortSelect.value));
    sortBlock.classList.remove("hidden");
  } catch (error) {
    showError(error.message);
  } finally {
    hideLoading();
  }
}

searchBtn.addEventListener("click", handleSearch);

usernameInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    handleSearch();
  }
});

sortSelect.addEventListener("change", () => {
  renderRepos(sortRepos(currentRepos, sortSelect.value));
});