
const token = localStorage.getItem("token");

if (!token) {
    window.location.href = "login.html";
}

// Load logged-in user's name
async function loadSettingsUser() {
    try {
        const response = await fetch(
            "http://localhost:5000/api/auth/profile",
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        if (!response.ok) {
            throw new Error("Unable to load profile");
        }

        const data = await response.json();

        document.getElementById("settingsUserName").textContent =
            data.user.name;

    } catch (error) {
        console.error("Settings user error:", error);
    }
}

// Logout
document.getElementById("logoutBtn").addEventListener("click", () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "login.html";
});

loadSettingsUser();
