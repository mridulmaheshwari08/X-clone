
const token = sessionStorage.getItem("token");

if (!token) {
    window.location.href = "login.html";
} else {
    fetch("http://localhost:5000/api/auth/me", {
        headers: {
            Authorization: `Bearer ${token}`
        }
    })
    .then(async response => {
        if (!response.ok) {
            throw new Error("Authentication failed");
        }

        return response.json();
    })
    .then(user => {
        sessionStorage.setItem("user", JSON.stringify(user));

        const nameElement = document.getElementById("currentUserName");
        const usernameElement = document.getElementById("currentUsername");

        if (nameElement) nameElement.textContent = user.name;
        if (usernameElement) usernameElement.textContent = `@${user.username}`;
    })
    .catch(() => {
        sessionStorage.clear();
        window.location.href = "login.html";
    });
}

// LOGOUT
const logoutButton = document.getElementById("logoutButton");

if (logoutButton) {
    logoutButton.addEventListener("click", () => {
        sessionStorage.clear();
        window.location.href = "login.html";
    });
}
