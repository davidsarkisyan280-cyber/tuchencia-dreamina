const API_BASE = "https://api.air.fail/public";

const USERNAME_KEY = "tuchencia_ai_username";
const API_KEY_STORAGE = "sk-3WSTw_p1SYIoG_CYACH5KaqxTunob";

const $ = id => document.getElementById(id);

const setupModal = $("setupModal");
const settingsModal = $("settingsModal");
const setupUsername = $("setupUsername");
const settingsUsername = $("settingsUsername");
const watermarkUsername = $("watermarkUsername");
const setupError = $("setupError");
const settingsMessage = $("settingsMessage");
const generateButton = $("generateButton");
const statusElement = $("status");

function normalizeUsername(value) {
    return value.trim().replace(/^@/, "");
}

function isValidUsername(value) {
    return /^[a-zA-Z0-9_]{3,24}$/.test(value);
}

function updateInterface(username) {
    watermarkUsername.textContent = "@" + username;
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
}

$("saveUsername").addEventListener("click", () => {
    const username = normalizeUsername(setupUsername.value);

    if (!isValidUsername(username)) {
        setupError.textContent = "Введите Username от 3 до 24 символов.";
        return;
    }

    saveUsername(username);
    setupModal.style.display = "none";
});

$("settingsButton").addEventListener("click", () => {
    settingsUsername.value =
        localStorage.getItem(USERNAME_KEY) || "";

    settingsMessage.textContent = "";
    settingsModal.style.display = "flex";
});

$("closeSettings").addEventListener("click", () => {
    settingsModal.style.display = "none";
});

$("updateUsername").addEventListener("click", () => {
    const username = normalizeUsername(settingsUsername.value);

    if (!isValidUsername(username)) {
        settingsMessage.textContent = "Некорректный Username.";
        return;
    }

    saveUsername(username);
    settingsMessage.textContent = "Username успешно изменён!";

    setTimeout(() => {
        settingsModal.style.display = "none";
    }, 800);
});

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

// AIR API KEY
function getApiKey() {
    let key = localStorage.getItem(API_KEY_STORAGE);

    if (!key) {
        key = prompt("Введите свой AIR API Key:");

        if (key && key.trim()) {
            key = key.trim();
            localStorage.setItem(API_KEY_STORAGE, key);
        }
    }

    return key;
}

// VIDEO GENERATION
generateButton.addEventListener("click", async () => {
    const promptText = $("prompt").value.trim();

    if (!promptText) {
        statusElement.textContent = "Введите описание видео.";
        return;
    }

    const apiKey = getApiKey();

    if (!apiKey) {
        statusElement.textContent = "API Key не введён.";
        return;
    }

    const modelMap = {
        seedance: "dreamina-seedance-2-0-fast-260128",
        seedance_2_dreamina: "dreamina-seedance-2-0-mini-260615"
    };

    const selectedModel = $("model").value;
    const slug = modelMap[selectedModel];

    if (!slug) {
        statusElement.textContent = "Неизвестная модель.";
        return;
    }

    const payload = {
        content: promptText,
        info: {
            duration: Number($("duration").value),
            ratio: $("ratio").value,
            resolution: $("resolution").value
        }
    };

    generateButton.disabled = true;
    statusElement.textContent = "Отправка запроса AIR API...";

    try {
        const response = await fetch(
            `${API_BASE}/video/${slug}`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": apiKey
                },
                body: JSON.stringify(payload)
            }
        );

        const responseText = await response.text();

        let data;

        try {
            data = JSON.parse(responseText);
        } catch {
            throw new Error("AIR вернул некорректный JSON.");
        }

        if (!response.ok || data.success === false) {
            if (response.status === 401 || response.status === 403) {
                localStorage.removeItem(API_KEY_STORAGE);
            }

            throw new Error(
                data.error || `AIR API HTTP ${response.status}`
            );
        }

        console.log("AIR API response:", data);

        const videoUrl =
            data.file ||
            data.video_url ||
            data.url ||
            data.data?.file ||
            data.data?.url;

        if (videoUrl) {
            const video = $("resultVideo");

            video.src = videoUrl;
            video.style.display = "block";
            $("emptyPreview").style.display = "none";

            const download = $("downloadButton");
            download.href = videoUrl;
            download.hidden = false;

            statusElement.textContent = "Видео получено!";
        } else {
            statusElement.textContent =
                "AIR принял ответ, но ссылка на готовое видео не найдена. Проверь ответ API в консоли браузера.";
        }

    } catch (error) {
        console.error(error);

        statusElement.textContent =
            "Ошибка: " + error.message;
    } finally {
        generateButton.disabled = false;
    }
});

initializeApp();
