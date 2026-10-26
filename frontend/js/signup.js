const signupForm = document.getElementById("signupForm");
const message = document.getElementById("message");

signupForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const name = document.getElementById("name").value;
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    try {
        const response = await fetch("http://localhost:5000/api/auth/signup", {
            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                name: name,
                email: email,
                password: password
            })
        });

        const data = await response.json();

        if (response.ok) {
            message.textContent = "Account created successfully! 🎉";

            setTimeout(() => {
                window.location.href = "login.html";
            }, 1000);

        } else {
            message.textContent = data.message || "Signup failed";
        }

    } catch (error) {
        console.error("Signup error:", error);
        message.textContent = "Unable to connect to server";
    }
});