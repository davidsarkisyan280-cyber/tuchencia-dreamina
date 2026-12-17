const API_BASE = "https://api.air.fail/public";

const USERNAME_KEY = "tuchencia_ai_username";
const API_KEY_STORAGE = "sk-3WSTw_p1SYIoG_CYACH5KaqxTunob";

const MAX_IMAGES = 21;
const ALLOWED_IMAGE_TYPES = [
    "image/jpeg",
    "image/png",
    "image/webp"
];

const $ = id => document.getElementById(id);

let generationMode = "text";
let selectedImages = [];
let imagePreviewUrls = [];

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
        $("setupModal").style.display = "none";
    } else {
        $("setupModal").style.display = "flex";
    }

    $("apiKeyInput").value =
        localStorage.getItem(API_KEY_STORAGE) || "";

    updateImageInterface();
}

function revokeImagePreviewUrls() {
    imagePreviewUrls.forEach(url => URL.revokeObjectURL(url));
    imagePreviewUrls = [];
}

// Первоначальная настройка
$("saveUsername").addEventListener("click", () => {
    const username = normalizeUsername($("setupUsername").value);

    if (!isValidUsername(username)) {
        $("setupError").textContent =
            "Введите Username от 3 до 24 символов.";
        return;
    }

    saveUsername(username);
    $("setupModal").style.display = "none";
});

// Настройки
$("settingsButton").addEventListener("click", () => {
    $("settingsUsername").value =
        localStorage.getItem(USERNAME_KEY) || "";

    $("apiKeyInput").value =
        localStorage.getItem(API_KEY_STORAGE) || "";

    $("settingsMessage").textContent = "";
    $("apiStatus").textContent = "";

    $("settingsModal").style.display = "flex";
});

$("closeSettings").addEventListener("click", () => {
    $("settingsModal").style.display = "none";
});

$("updateUsername").addEventListener("click", () => {
    const username = normalizeUsername($("settingsUsername").value);

    if (!isValidUsername(username)) {
        $("settingsMessage").textContent =
            "Некорректный Username.";
        return;
    }

    saveUsername(username);

    $("settingsMessage").textContent =
        "Username успешно изменён!";
});

// AIR API KEY
$("saveApiKey").addEventListener("click", () => {
    const key = $("apiKeyInput").value.trim();

    if (!key) {
        $("apiStatus").textContent = "Введите API Key.";
        return;
    }

    localStorage.setItem(API_KEY_STORAGE, key);

    $("apiStatus").textContent =
        "API Key сохранён локально.";
});

// Проверка API
$("checkApi").addEventListener("click", async () => {
    const key = localStorage.getItem(API_KEY_STORAGE);

    if (!key) {
        $("apiStatus").textContent = "Введите API Key.";
        return;
    }

    $("apiStatus").textContent = "Проверка подключения...";

    try {
        const response = await fetch(`${API_BASE}/video`, {
            headers: {
                "Authorization": key
            }
        });

        if (!response.ok) {
            throw new Error("HTTP " + response.status);
        }

        const data = await response.json();

        console.log("AIR models:", data);

        $("apiStatus").textContent =
            "AIR API отвечает успешно.";

    } catch (error) {
        $("apiStatus").textContent =
            "Ошибка: " + error.message;
    }
});

// Переключение режима
document.querySelectorAll(".mode-button").forEach(button => {
    button.addEventListener("click", () => {
        generationMode = button.dataset.mode;

        document.querySelectorAll(".mode-button")
            .forEach(item => item.classList.remove("active"));

        button.classList.add("active");

        $("imageInputSection").hidden =
            generationMode !== "image";

        $("status").textContent =
            generationMode === "image"
                ? "Режим Image-to-Video"
                : "Режим Text-to-Video";
    });
});

// Обновление счётчика и миниатюр
function updateImageInterface() {
    $("imageCount").textContent =
        `Выбрано: ${selectedImages.length} / ${MAX_IMAGES}`;

    $("clearImages").hidden = selectedImages.length === 0;
    $("imagePreviewBox").hidden = selectedImages.length === 0;

    revokeImagePreviewUrls();

    const grid = $("imagePreviewGrid");
    grid.replaceChildren();

    selectedImages.forEach((file, index) => {
        const item = document.createElement("div");
        item.className = "image-preview-item";

        const image = document.createElement("img");
        image.alt = `Изображение ${index + 1}`;
        image.src = URL.createObjectURL(file);

        imagePreviewUrls.push(image.src);

        const number = document.createElement("span");
        number.className = "image-number";
        number.textContent = `${index + 1}`;

        const removeButton = document.createElement("button");
        removeButton.type = "button";
        removeButton.className = "remove-image";
        removeButton.textContent = "×";
        removeButton.title = "Удалить изображение";
        removeButton.setAttribute(
            "aria-label",
            `Удалить изображение ${index + 1}`
        );

        removeButton.addEventListener("click", () => {
            selectedImages.splice(index, 1);
            updateImageInterface();

            $("status").textContent =
                "Изображение удалено. Выбрано: " +
                selectedImages.length;
        });

        item.append(image, number, removeButton);
        grid.appendChild(item);
    });
}

// Загрузка изображений
$("imageFile").addEventListener("change", event => {
    const files = Array.from(event.target.files || []);

    if (!files.length) return;

    const validFiles = files.filter(file =>
        ALLOWED_IMAGE_TYPES.includes(file.type)
    );

    const invalidCount = files.length - validFiles.length;

    const remainingSlots = MAX_IMAGES - selectedImages.length;

    const filesToAdd = validFiles.slice(0, remainingSlots);

    selectedImages.push(...filesToAdd);

    updateImageInterface();

    let message = `Добавлено изображений: ${filesToAdd.length}. ` +
        `Всего: ${selectedImages.length}/${MAX_IMAGES}.`;

    if (invalidCount > 0) {
        message += ` Пропущено неподдерживаемых файлов: ${invalidCount}.`;
    }

    if (validFiles.length > remainingSlots) {
        message += " Достигнут лимит в 21 изображение.";
    }

    $("status").textContent = message;

    // Позволяет повторно выбрать тот же файл
    event.target.value = "";
});

// Удалить все изображения
$("clearImages").addEventListener("click", () => {
    selectedImages = [];

    updateImageInterface();

    $("status").textContent = "Все изображения удалены.";
});

// Получение ссылки на видео из ответа AIR
function findVideoUrl(data) {
    const messages = Array.isArray(data)
        ? data
        : Array.isArray(data.message)
            ? data.message
            : Array.isArray(data.data)
                ? data.data
                : [];

    for (const item of messages) {
        if (item && typeof item.file === "string") {
            return item.file;
        }
    }

    return data.file ||
        data.video_url ||
        data.url ||
        data.data?.file ||
        data.data?.url ||
        null;
}

// Отображение видео
function showVideo(url) {
    const video = $("resultVideo");

    video.src = url;
    video.style.display = "block";

    $("emptyPreview").style.display = "none";

    const download = $("downloadButton");
    download.href = url;
    download.hidden = false;
}

// Генерация видео
$("generateButton").addEventListener("click", async () => {
    const prompt = $("prompt").value.trim();

    if (!prompt) {
        $("status").textContent =
            "Введите описание видео.";
        return;
    }

    if (
        generationMode === "image" &&
        selectedImages.length === 0
    ) {
        $("status").textContent =
            "Сначала загрузите хотя бы одно изображение.";
        return;
    }

    if (selectedImages.length > MAX_IMAGES) {
        $("status").textContent =
            "Можно использовать не более 21 изображения.";
        return;
    }

    const key = localStorage.getItem(API_KEY_STORAGE);

    if (!key) {
        $("status").textContent =
            "Добавьте AIR API Key в настройках.";
        return;
    }

    const model = $("model").value;

    const versions = {
        seedance: "seedance-2.0-fast",
        seedance_2_dreamina: "dreamina-seedance-2-0-fast"
    };

    const payload = {
        duration: Number($("duration").value),
        ratio: $("ratio").value,
        resolution: $("resolution").value,
        version: versions[model]
    };

    const formData = new FormData();

    formData.append("content", prompt);
    formData.append("info", JSON.stringify(payload));

    if (generationMode === "image") {
        selectedImages.forEach(file => {
            formData.append("file", file, file.name);
        });
    }

    const button = $("generateButton");

    button.disabled = true;

    $("status").textContent =
        generationMode === "image"
            ? `Отправка ${selectedImages.length} изображений в AIR...`
            : "Отправка запроса в AIR...";

    try {
        const response = await fetch(
            `${API_BASE}/video/${model}`,
            {
                method: "POST",
                headers: {
                    "Authorization": key
                },
                body: formData
            }
        );

        const responseText = await response.text();

        let data;

        try {
            data = JSON.parse(responseText);
        } catch {
            throw new Error("AIR вернул некорректный ответ.");
        }

        console.log("AIR response:", data);

        if (!response.ok || data.success === false) {
            throw new Error(
                data.error || "HTTP " + response.status
            );
        }

        const videoUrl = findVideoUrl(data);

        if (videoUrl) {
            showVideo(videoUrl);

            $("status").textContent =
                "Видео получено успешно!";
        } else {
            $("status").textContent =
                "Запрос принят. Ответ AIR сохранён в консоли браузера. Возможно, генерация ещё выполняется.";
        }

    } catch (error) {
        console.error(error);

        $("status").textContent =
            "Ошибка: " + error.message;
    } finally {
        button.disabled = false;
    }
});

// Enter для Username
$("setupUsername").addEventListener("keydown", event => {
    if (event.key === "Enter") {
        $("saveUsername").click();
    }
});

$("settingsUsername").addEventListener("keydown", event => {
    if (event.key === "Enter") {
        $("updateUsername").click();
    }
});

initializeApp();
