const token = localStorage.getItem("token");
const user = JSON.parse(localStorage.getItem("user"));


// Protect page
if (!token) {
    window.location.href = "login.html";
}


// Show user name
if (user) {
    const userNameElement = document.getElementById("userName");

    if (userNameElement) {
        userNameElement.textContent = user.name;
    }
}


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
        `₹${total.toFixed(2)}`;


    document.getElementById("analyticsCount").textContent =
        count;


    document.getElementById("analyticsAverage").textContent =
        `₹${average.toFixed(2)}`;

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


    expenses.forEach(expense => {

        const date = new Date(expense.date);


        if (isNaN(date)) {
            return;
        }


        const monthName = date.toLocaleString(
            "default",
            {
                month: "short"
            }
        );


        const year = date.getFullYear();


        const key = `${monthName} ${year}`;


        if (!monthlyTotals[key]) {
            monthlyTotals[key] = 0;
        }


        monthlyTotals[key] += Number(expense.amount);

    });


    const labels = Object.keys(monthlyTotals);
    const values = Object.values(monthlyTotals);


    const canvas =
        document.getElementById("monthlyChart");


    if (!canvas) {
        return;
    }


    const ctx = canvas.getContext("2d");


    if (monthlyChart) {
        monthlyChart.destroy();
    }


    monthlyChart = new Chart(ctx, {

        type: "bar",

        data: {

            labels: labels,

            datasets: [

                {

                    label: "Monthly Spending",

                    data: values,

                    backgroundColor: "#8355ed",

                    borderRadius: 12,

                    borderSkipped: false

                }

            ]

        },

        options: {

            responsive: true,

            maintainAspectRatio: false,

            scales: {

                y: {

                    beginAtZero: true,

                    ticks: {

                        callback: function(value) {

                            return "₹" + value;

                        }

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
                    ₹${amount.toFixed(2)}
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

loadAnalytics();