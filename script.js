const STORAGE_KEY = "tuchencia_ai_username";

const setupModal = document.getElementById("setupModal");
const settingsModal = document.getElementById("settingsModal");

const setupUsername = document.getElementById("setupUsername");
const settingsUsername = document.getElementById("settingsUsername");

const watermarkUsername = document.getElementById("watermarkUsername");

const setupError = document.getElementById("setupError");
const settingsMessage = document.getElementById("settingsMessage");

const generateButton = document.getElementById("generateButton");
const statusElement = document.getElementById("status");

// Username validation
function normalizeUsername(value) {
    return value.trim().replace(/^@/, "");
}

function isValidUsername(value) {
    return /^[a-zA-Z0-9_]{3,24}$/.test(value);
}

// Save username
function saveUsername(username) {
    localStorage.setItem(STORAGE_KEY, username);
    updateInterface(username);
}

// Update interface
function updateInterface(username) {
    watermarkUsername.textContent = "@" + username;
}

// Initial setup
function initializeApp() {
    const username = localStorage.getItem(STORAGE_KEY);

    if (username && isValidUsername(username)) {
        updateInterface(username);
        setupModal.style.display = "none";
    } else {
        setupModal.style.display = "flex";
        settingsModal.style.display = "none";
    }
}

// First-time registration
document.getElementById("saveUsername")
    .addEventListener("click", () => {

        const username = normalizeUsername(setupUsername.value);

        if (!isValidUsername(username)) {
            setupError.textContent =
                "Введите Username от 3 до 24 символов.";
            return;
        }

        saveUsername(username);

        setupError.textContent = "";
        setupModal.style.display = "none";
    });

// Open settings
document.getElementById("settingsButton")
    .addEventListener("click", () => {

        const username = localStorage.getItem(STORAGE_KEY);

        if (!username) {
            setupModal.style.display = "flex";
            return;
        }

        settingsUsername.value = username;
        settingsMessage.textContent = "";
        settingsModal.style.display = "flex";
    });

// Close settings
document.getElementById("closeSettings")
    .addEventListener("click", () => {
        settingsModal.style.display = "none";
    });

// Update username
document.getElementById("updateUsername")
    .addEventListener("click", () => {

        const username = normalizeUsername(settingsUsername.value);

        if (!isValidUsername(username)) {
            settingsMessage.textContent =
                "Некорректный Username.";
            return;
        }

        saveUsername(username);

        settingsMessage.textContent =
            "Username успешно изменён!";

        setTimeout(() => {
            settingsModal.style.display = "none";
        }, 800);
    });

// Enter key for username
setupUsername.addEventListener("keydown", event => {
    if (event.key === "Enter") {
        document.getElementById("saveUsername").click();
    }
});

settingsUsername.addEventListener("keydown", event => {
    if (event.key === "Enter") {
        document.getElementById("updateUsername").click();
    }
});

// Video generation
generateButton.addEventListener("click", () => {

    const prompt = document.getElementById("prompt").value.trim();

    if (!prompt) {
        statusElement.textContent =
            "Введите описание видео.";
        return;
    }

    statusElement.textContent =
        "Генерация пока не подключена. Следующий этап — AIR API.";
});

// Start application
initializeApp();
