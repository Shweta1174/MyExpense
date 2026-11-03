const token = localStorage.getItem("token");

// =========================================
// CURRENCY PREFERENCE
// =========================================

let selectedCurrency = "INR";

function formatCurrency(amount) {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: selectedCurrency
    }).format(Number(amount) || 0);
}

async function loadCurrencyPreference() {
    try {
        const response = await fetch(
            "http://localhost:5000/api/auth/settings",
            {
                method: "GET",
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        if (!response.ok) {
            throw new Error("Unable to load currency settings");
        }

        const data = await response.json();

        selectedCurrency =
            data.currency ||
            data.settings?.currency ||
            "INR";

    } catch (error) {
        console.error("Currency loading error:", error);
    }
}

// Protect page
if (!token) {
    window.location.href = "login.html";
}


// Show user name (loaded from the server)

async function loadAnalyticsUser() {
    const userNameElement = document.getElementById("userName");
    const accountTypeElement = document.getElementById("userAccountType");  
    if (!userNameElement) return;

    try {
        const response = await fetch(
            "http://localhost:5000/api/auth/profile",
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        if (response.status === 401 || response.status === 403) {
            localStorage.removeItem("token");
            localStorage.removeItem("user");
            window.location.href = "login.html";
            return;
        }

        if (!response.ok) {
            throw new Error("Could not load user profile");
        }

        const data = await response.json();
        const user = data.user;

        // Display updated user name
        userNameElement.textContent = user.name;

// Display account type
    if (accountTypeElement) {
    accountTypeElement.textContent =
        user.account_type || "Personal account";
}

// Sync user information
    localStorage.setItem("user", JSON.stringify(user));
        userNameElement.textContent = user.name;

        // Keep the saved user information in sync.
        localStorage.setItem("user", JSON.stringify(user));
    } catch (error) {
        console.error("Analytics profile error:", error);
    }
}

loadAnalyticsUser();
// Chart variables
let categoryChart = null;
let monthlyChart = null;

// Load analytics data
async function loadAnalytics() {

    try {

        const response = await fetch(
            "http://localhost:5000/api/expenses",
            {
                method: "GET",
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );


        const data = await response.json();


        if (!response.ok) {

            const messageElement =
                document.getElementById("analyticsMessage");

            if (messageElement) {
                messageElement.textContent =
                    data.message || "Unable to load analytics.";
            }

            return;
        }


        const expenses = data.expenses || [];


        // Update summary cards
        calculateSummary(expenses);


        // Create charts
        createCategoryChart(expenses);
        createMonthlyChart(expenses);


        // Category breakdown
        createCategorySummary(expenses);


    } catch (error) {

        console.error("Analytics error:", error);

        const messageElement =
            document.getElementById("analyticsMessage");

        if (messageElement) {
            messageElement.textContent =
                "Unable to connect to server.";
        }

    }

}



// =====================================================
// SUMMARY
// =====================================================

function calculateSummary(expenses) {

    let total = 0;


    expenses.forEach(expense => {

        total += Number(expense.amount);

    });


    const count = expenses.length;


    const average = count > 0
        ? total / count
        : 0;


    document.getElementById("analyticsTotal").textContent =
        formatCurrency(total);


    document.getElementById("analyticsCount").textContent =
        count;


    document.getElementById("analyticsAverage").textContent =
        formatCurrency(average);

}



// =====================================================
// CATEGORY DOUGHNUT CHART
// =====================================================

function createCategoryChart(expenses) {

    const categoryTotals = {};


    expenses.forEach(expense => {

        const category = expense.category || "Other";

        const amount = Number(expense.amount);


        if (!categoryTotals[category]) {
            categoryTotals[category] = 0;
        }


        categoryTotals[category] += amount;

    });


    const labels = Object.keys(categoryTotals);
    const values = Object.values(categoryTotals);


    const canvas =
        document.getElementById("categoryChart");


    if (!canvas) {
        return;
    }


    const ctx = canvas.getContext("2d");


    if (categoryChart) {
        categoryChart.destroy();
    }


    categoryChart = new Chart(ctx, {

        type: "doughnut",

        data: {

            labels: labels,

            datasets: [

                {

                    data: values,

                    backgroundColor: [
                        "#8355ed",
                        "#ff8a65",
                        "#ff6fae",
                        "#5ec8ff",
                        "#6edc9c",
                        "#ffc857",
                        "#9b7cff",
                        "#ff9f68",
                        "#72d6c9",
                        "#b8a4f8"
                    ],

                    borderWidth: 0

                }

            ]

        },

        options: {

            responsive: true,

            maintainAspectRatio: false,

            plugins: {

                legend: {

                    position: "bottom",

                    labels: {

                        padding: 20,

                        usePointStyle: true

                    }

                }

            }

        }

    });

}



// =====================================================
// MONTHLY CHART
// =====================================================


function createMonthlyChart(expenses) {
    const monthlyTotals = {};

    // Create the last 6 months, including months with zero spending.
    const now = new Date();
    const labels = [];
    const values = [];

    for (let i = 5; i >= 0; i--) {
        const date = new Date(
            now.getFullYear(),
            now.getMonth() - i,
            1
        );

        const key =
            `${date.getFullYear()}-${String(
                date.getMonth() + 1
            ).padStart(2, "0")}`;

        labels.push(
            date.toLocaleString("en-IN", {
                month: "short",
                year: "numeric"
            })
        );

        monthlyTotals[key] = 0;
    }

    expenses.forEach(expense => {
        // Parse YYYY-MM-DD as a local calendar date.
        const rawDate = String(expense.date || "").slice(0, 10);
        const match = rawDate.match(/^(\d{4})-(\d{2})-(\d{2})$/);

        if (!match) return;

        const key = `${match[1]}-${match[2]}`;

        if (Object.prototype.hasOwnProperty.call(monthlyTotals, key)) {
            monthlyTotals[key] += Number(expense.amount) || 0;
        }
    });

    Object.keys(monthlyTotals).forEach(key => {
        values.push(monthlyTotals[key]);
    });

    const canvas = document.getElementById("monthlyChart");
    if (!canvas) return;

    if (monthlyChart) {
        monthlyChart.destroy();
    }

    monthlyChart = new Chart(canvas.getContext("2d"), {
        type: "bar",
        data: {
            labels,
            datasets: [{
                label: "Monthly Spending",
                data: values,
                backgroundColor: "#8355ed",
                borderRadius: 8,
                maxBarThickness: 48,
                categoryPercentage: 0.65,
                barPercentage: 0.75
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                x: {
                    grid: {
                        display: false
                    }
                },
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: value => formatCurrency(value)
                    }
                }
            },
            plugins: {
                legend: {
                    display: false
                }
            }
        }
    });
}

// =====================================================
// CATEGORY SUMMARY
// =====================================================

function createCategorySummary(expenses) {

    const categoryTotals = {};

    let total = 0;


    expenses.forEach(expense => {

        const category = expense.category || "Other";

        const amount = Number(expense.amount);


        if (!categoryTotals[category]) {
            categoryTotals[category] = 0;
        }


        categoryTotals[category] += amount;

        total += amount;

    });


    const container =
        document.getElementById("categorySummary");


    if (!container) {
        return;
    }


    container.innerHTML = "";


    const sortedCategories =
        Object.entries(categoryTotals)
            .sort((a, b) => b[1] - a[1]);


    sortedCategories.forEach(([category, amount]) => {

        const percentage =
            total > 0
                ? ((amount / total) * 100).toFixed(1)
                : 0;


        const item = document.createElement("div");

        item.className = "category-summary-item";


        item.innerHTML = `

            <div class="category-summary-info">

                <strong>${escapeHtml(category)}</strong>

                <span>
                   ${formatCurrency(amount)}
                </span>

            </div>

            <div class="category-progress">

                <div
                    class="category-progress-fill"
                    style="width: ${percentage}%"
                ></div>

            </div>

            <small>
                ${percentage}% of total spending
            </small>

        `;


        container.appendChild(item);

    });

}



// =====================================================
// SECURITY HELPER
// =====================================================

function escapeHtml(value) {

    return String(value)

        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");

}



// =====================================================
// LOGOUT
// =====================================================

const logoutButton =
    document.getElementById("logoutBtn");


if (logoutButton) {

    logoutButton.addEventListener("click", () => {

        localStorage.removeItem("token");

        localStorage.removeItem("user");

        window.location.href = "login.html";

    });

}



// =====================================================
// START ANALYTICS
// =====================================================

//loadAnalytics();

// Load logged-in user's profile
//loadAnalyticsUser();

// Load analytics dashboard
//loadAnalytics();

// Start Analytics after the page is ready
document.addEventListener("DOMContentLoaded", async () => {
    console.log("Analytics page loaded!");

    await loadCurrencyPreference();

    await loadAnalyticsUser();
    await loadAnalytics();
});