const API_BASE = "https://api.air.fail/public";

const USERNAME_KEY = "tuchencia_ai_username";
const API_KEY_STORAGE = "sk-3WSTw_p1SYIoG_CYACH5KaqxTunob";

const $ = id => document.getElementById(id);

const setupModal = $("setupModal");
const settingsModal = $("settingsModal");

const setupUsername = $("setupUsername");
const settingsUsername = $("settingsUsername");

const generateButton = $("generateButton");
const statusElement = $("status");

function normalizeUsername(value) {
    return value.trim().replace(/^@/, "");
}

function isValidUsername(value) {
    return /^[a-zA-Z0-9_]{3,24}$/.test(value);
}

function updateInterface(username) {
    $("watermarkUsername").textContent = "@" + username;
}

function saveUsername(username) {
    localStorage.setItem(USERNAME_KEY, username);
    updateInterface(username);
}

function initializeApp() {
    const username = localStorage.getItem(USERNAME_KEY);

    if (username && isValidUsername(username)) {
        updateInterface(username);
        setupModal.style.display = "none";
    } else {
        setupModal.style.display = "flex";
    }

    $("apiKeyInput").value =
        localStorage.getItem(API_KEY_STORAGE) || "";
}

$("saveUsername").addEventListener("click", () => {
    const username = normalizeUsername(setupUsername.value);

    if (!isValidUsername(username)) {
        $("setupError").textContent =
            "Введите Username от 3 до 24 символов.";
        return;
    }

    saveUsername(username);
    $("setupError").textContent = "";
    setupModal.style.display = "none";
});

$("settingsButton").addEventListener("click", () => {
    settingsUsername.value =
        localStorage.getItem(USERNAME_KEY) || "";

    $("apiKeyInput").value =
        localStorage.getItem(API_KEY_STORAGE) || "";

    $("settingsMessage").textContent = "";
    $("apiStatus").textContent = "";

    settingsModal.style.display = "flex";
});

$("closeSettings").addEventListener("click", () => {
    settingsModal.style.display = "none";
});

$("updateUsername").addEventListener("click", () => {
    const username = normalizeUsername(settingsUsername.value);

    if (!isValidUsername(username)) {
        $("settingsMessage").textContent =
            "Некорректный Username.";
        return;
    }

    saveUsername(username);

    $("settingsMessage").textContent =
        "Username успешно изменён!";
});

$("saveApiKey").addEventListener("click", () => {
    const key = $("apiKeyInput").value.trim();

    if (!key) {
        $("apiStatus").textContent = "Введите API Key.";
        return;
    }

    localStorage.setItem(API_KEY_STORAGE, key);

    $("apiStatus").textContent = "API Key сохранён локально.";
});

$("checkApi").addEventListener("click", async () => {
    const key = localStorage.getItem(API_KEY_STORAGE);

    if (!key) {
        $("apiStatus").textContent = "Сначала сохраните API Key.";
        return;
    }

    $("apiStatus").textContent = "Проверяем подключение...";

    try {
        const response = await fetch(`${API_BASE}/video`, {
            method: "GET",
            headers: {
                "Authorization": key
            }
        });

        if (!response.ok) {
            throw new Error("HTTP " + response.status);
        }

        const data = await response.json();

        console.log("AIR API models:", data);

        $("apiStatus").textContent =
            "Подключение успешно! Ответ AIR получен.";

    } catch (error) {
        console.error(error);

        $("apiStatus").textContent =
            "Ошибка подключения: " + error.message;
    }
});

generateButton.addEventListener("click", async () => {
    const prompt = $("prompt").value.trim();

    if (!prompt) {
        statusElement.textContent = "Введите описание видео.";
        return;
    }

    const key = localStorage.getItem(API_KEY_STORAGE);

    if (!key) {
        statusElement.textContent =
            "Сначала добавьте AIR API Key в настройках.";
        return;
    }

    const models = {
        seedance: "seedance",
        seedance_2_dreamina: "seedance_2_dreamina"
    };

    const model = models[$("model").value];

    const payload = {
        content: prompt,
        info: {
            duration: Number($("duration").value),
            ratio: $("ratio").value,
            resolution: $("resolution").value
        }
    };

    generateButton.disabled = true;
    statusElement.textContent = "Отправляем запрос...";

    try {
        const response = await fetch(
            `${API_BASE}/video/${model}`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": key
                },
                body: JSON.stringify(payload)
            }
        );

        const data = await response.json();

        console.log("AIR generation response:", data);

        if (!response.ok || data.success === false) {
            throw new Error(
                data.error || "HTTP " + response.status
            );
        }

        const videoUrl =
            data.file ||
            data.video_url ||
            data.url ||
            data.data?.file ||
            data.data?.url;

        if (videoUrl) {
            showVideo(videoUrl);
            statusElement.textContent = "Видео получено!";
        } else {
            statusElement.textContent =
                "Запрос принят. Ответ API: " +
                JSON.stringify(data);
        }

    } catch (error) {
        console.error(error);

        statusElement.textContent =
            "Ошибка: " + error.message;
    } finally {
        generateButton.disabled = false;
    }
});

function showVideo(url) {
    const video = $("resultVideo");

    video.src = url;
    video.style.display = "block";

    $("emptyPreview").style.display = "none";

    const download = $("downloadButton");
    download.href = url;
    download.hidden = false;
}

setupUsername.addEventListener("keydown", event => {
    if (event.key === "Enter") {
        $("saveUsername").click();
    }
});

settingsUsername.addEventListener("keydown", event => {
    if (event.key === "Enter") {
        $("updateUsername").click();
    }
});

initializeApp();
