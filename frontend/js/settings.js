
const token = localStorage.getItem("token");

const API_URL = "http://localhost:5000/api/auth";

if (!token) {
    window.location.href = "login.html";
}

// HTML elements
const userNameElement = document.getElementById("settingsUserName");
const currencySelect = document.getElementById("settingsCurrency");
const accountTypeSelect = document.getElementById("settingsAccountType");
const saveButton = document.getElementById("saveSettingsBtn");
const messageElement = document.getElementById("settingsMessage");

// Display messages
function showMessage(message, success = true) {
    if (!messageElement) return;

    messageElement.textContent = message;
    messageElement.style.color = success ? "#16834a" : "#dc3545";
}

// Load logged-in user's profile
async function loadSettingsUser() {
    try {
        const response = await fetch(`${API_URL}/profile`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        if (response.status === 401 || response.status === 403) {
            localStorage.removeItem("token");
            localStorage.removeItem("user");
            window.location.href = "login.html";
            return;
        }

        if (!response.ok) {
            throw new Error("Unable to load profile");
        }

        const data = await response.json();

        if (userNameElement) {
            userNameElement.textContent = data.user.name;
        }

    } catch (error) {
        console.error("Profile error:", error);
        showMessage("Unable to load account information.", false);
    }
}

// Load saved preferences from MySQL
async function loadPreferences() {
    try {
        const response = await fetch(`${API_URL}/settings`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        if (!response.ok) {
            throw new Error("Unable to load preferences");
        }

        const data = await response.json();

        currencySelect.value = data.settings.currency;
        accountTypeSelect.value = data.settings.account_type;

    } catch (error) {
        console.error("Preferences error:", error);
        showMessage("Unable to load preferences.", false);
    }
}

// Save preferences to MySQL
if (saveButton) {
    saveButton.addEventListener("click", async () => {

        const currency = currencySelect.value;
        const account_type = accountTypeSelect.value;

        try {
            saveButton.disabled = true;
            saveButton.textContent = "Saving...";

            const response = await fetch(`${API_URL}/settings`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({
                    currency,
                    account_type
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to save preferences");
            }

            showMessage("Preferences saved successfully! 🎉");

        } catch (error) {
            console.error("Save preferences error:", error);
            showMessage(error.message, false);

        } finally {
            saveButton.disabled = false;
            saveButton.textContent = "Save Preferences";
        }
    });
}

// Logout
const logoutButton = document.getElementById("logoutBtn");

if (logoutButton) {
    logoutButton.addEventListener("click", () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        window.location.href = "login.html";
    });
}

// Initialize Settings
loadSettingsUser();
loadPreferences();
