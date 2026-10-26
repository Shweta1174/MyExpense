
document.addEventListener("DOMContentLoaded", async () => {
    const nameDisplay = document.getElementById("profileName");
    const emailDisplay = document.getElementById("profileEmail");

    const token = localStorage.getItem("token");

    if (!token) {
        console.warn("No login token found.");
        return;
    }

    try {
        const response = await fetch("http://localhost:5000/api/auth/profile", {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        if (!response.ok) {
            throw new Error(`Profile request failed: ${response.status}`);
        }

        const user = await response.json();

        if (nameDisplay) {
            nameDisplay.textContent = user.name || user.user?.name || "User";
        }

        if (emailDisplay) {
            emailDisplay.textContent = user.email || user.user?.email || "";
        }
    } catch (error) {
        console.error("Unable to load profile:", error);
    }
});
