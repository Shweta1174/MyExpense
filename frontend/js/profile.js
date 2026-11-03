
document.addEventListener("DOMContentLoaded", async () => {
    const API_URL = "http://localhost:5000/api/auth/profile";
    const token = localStorage.getItem("token");

    const form = document.getElementById("profileForm");
    const nameInput = document.getElementById("fullName");
    const emailInput = document.getElementById("email");
    const message = document.getElementById("profileMessage");

    const editBtn = document.getElementById("editProfileBtn");
    const saveBtn = document.getElementById("saveProfileBtn");
    const cancelBtn = document.getElementById("cancelProfileBtn");

    const displayName = document.getElementById("profileDisplayName");
    const displayEmail = document.getElementById("profileDisplayEmail");
    const topbarName = document.getElementById("topbarName");

    if (!token) {
        window.location.href = "login.html";
        return;
    }

    let originalProfile = {};

    function showMessage(text, isError = false) {
        if (!message) return;
        message.textContent = text;
        message.style.color = isError ? "#dc2626" : "#16a34a";
    }

    function updateDisplay(name, email) {
        if (displayName) displayName.textContent = name;
        if (displayEmail) displayEmail.textContent = email;
        if (topbarName) topbarName.textContent = name;

        const avatar = document.getElementById("profileAvatar");
        if (avatar) {
            avatar.textContent = name.trim().charAt(0).toUpperCase() || "?";
        }
    }

   
// function setEditing(editing) {
//     nameInput.disabled = !editing;
//     emailInput.disabled = !editing;

//     const accountType = document.getElementById("accountType");
//     const currency = document.getElementById("currency");

//     if (accountType) accountType.disabled = !editing;
//     if (currency) currency.disabled = !editing;

//     editBtn.hidden = editing;
//     saveBtn.hidden = !editing;
//     cancelBtn.hidden = !editing;
// }
function setEditing(editing) {
    nameInput.disabled = !editing;
    emailInput.disabled = !editing;

    editBtn.hidden = editing;
    saveBtn.hidden = !editing;
    cancelBtn.hidden = !editing;
}

    async function loadProfile() {
        try {
            const response = await fetch(API_URL, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            const data = await response.json();

            if (response.status === 401 || response.status === 403) {
                localStorage.removeItem("token");
                window.location.href = "login.html";
                return;
            }

            if (!response.ok) {
                throw new Error(data.message || "Could not load profile.");
            }

            const user = data.user;

            nameInput.value = user.name || "";
            emailInput.value = user.email || "";

            originalProfile = {
                name: nameInput.value,
                email: emailInput.value
            };

            updateDisplay(user.name || "", user.email || "");
            setEditing(false);
        } catch (error) {
            showMessage(error.message, true);
        }
    }

    editBtn.addEventListener("click", () => {
        showMessage("");
        setEditing(true);
    });

    cancelBtn.addEventListener("click", () => {
        nameInput.value = originalProfile.name;
        emailInput.value = originalProfile.email;

        showMessage("");
        setEditing(false);
    });

    form.addEventListener("submit", async (event) => {
        event.preventDefault();

        saveBtn.disabled = true;
        showMessage("Saving changes...");

        try {
            const response = await fetch(API_URL, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({
                    name: nameInput.value.trim(),
                    email: emailInput.value.trim()
                })
            });

            const data = await response.json();

            if (response.status === 401 || response.status === 403) {
                localStorage.removeItem("token");
                window.location.href = "login.html";
                return;
            }

            if (!response.ok) {
                throw new Error(data.message || "Could not save profile.");
            }

            originalProfile = {
                name: data.user.name,
                email: data.user.email
            };

            nameInput.value = data.user.name;
            emailInput.value = data.user.email;

            updateDisplay(data.user.name, data.user.email);
            showMessage("Profile updated successfully!");
            setEditing(false);
        } catch (error) {
            showMessage(error.message, true);
        } finally {
            saveBtn.disabled = false;
        }
    });

    await loadProfile();
});
