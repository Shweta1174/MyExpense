const token = localStorage.getItem("token");
const user = JSON.parse(localStorage.getItem("user"));

const hour = new Date().getHours();

let greeting;

if (hour < 12) {
    greeting = "Good morning,";
} else if (hour < 17) {
    greeting = "Good afternoon,";
} else {
    greeting = "Good evening,";
}

const greetingElem = document.getElementById("greetingText");
if (greetingElem) {
    greetingElem.textContent = greeting;
}

if (!token) {
    window.location.href = "login.html";
}

if (user) {
    const userNameElem = document.getElementById("userName");
    const welcomeNameElem = document.getElementById("welcomeName");

    if (userNameElem) userNameElem.textContent = user.name;
    if (welcomeNameElem) welcomeNameElem.textContent = user.name.split(" ")[0];
}

// =========================================
// SEARCH & FILTERS
// =========================================

const searchInput = document.getElementById("searchExpense");
if (searchInput) searchInput.addEventListener("input", applyFilters);

const categorySelect = document.getElementById("categoryFilter");
if (categorySelect) categorySelect.addEventListener("change", applyFilters);

const dateSelect = document.getElementById("dateFilter");
if (dateSelect) dateSelect.addEventListener("change", applyFilters);

const sortSelect = document.getElementById("sortFilter");
if (sortSelect) sortSelect.addEventListener("change", applyFilters);


// =========================================
// APPLY FILTERS
// =========================================

function applyFilters() {

    const searchValue = (document.getElementById("searchExpense")?.value || "")
        .toLowerCase()
        .trim();

    const categoryValue = document.getElementById("categoryFilter")?.value || "all";
    const dateValue = document.getElementById("dateFilter")?.value || "all";
    const sortValue = document.getElementById("sortFilter")?.value || "newest";

    let filteredExpenses = [...allExpenses];


    // SEARCH
    if (searchValue) {
        filteredExpenses = filteredExpenses.filter(expense => {
            const searchableText = `
                ${expense.category || ""}
                ${expense.description || ""}
                ${expense.payment_method || ""}
            `.toLowerCase();

            return searchableText.includes(searchValue);
        });
    }


    // CATEGORY
    if (categoryValue !== "all") {
        filteredExpenses = filteredExpenses.filter(
            expense => expense.category === categoryValue
        );
    }


    // DATE
    if (dateValue !== "all") {
        const now = new Date();
        const currentMonth = now.getMonth();
        const currentYear = now.getFullYear();

        filteredExpenses = filteredExpenses.filter(expense => {
            const expenseDate = new Date(expense.date);

            if (dateValue === "thisMonth") {
                return (
                    expenseDate.getMonth() === currentMonth &&
                    expenseDate.getFullYear() === currentYear
                );
            }

            if (dateValue === "lastMonth") {
                const lastMonth = currentMonth === 0 ? 11 : currentMonth - 1;
                const lastMonthYear = currentMonth === 0 ? currentYear - 1 : currentYear;

                return (
                    expenseDate.getMonth() === lastMonth &&
                    expenseDate.getFullYear() === lastMonthYear
                );
            }

            return true;
        });
    }


    // SORT
    if (sortValue === "newest") {
        filteredExpenses.sort((a, b) => new Date(b.date) - new Date(a.date));
    }

    if (sortValue === "oldest") {
        filteredExpenses.sort((a, b) => new Date(a.date) - new Date(b.date));
    }

    if (sortValue === "highest") {
        filteredExpenses.sort((a, b) => Number(b.amount) - Number(a.amount));
    }

    if (sortValue === "lowest") {
        filteredExpenses.sort((a, b) => Number(a.amount) - Number(b.amount));
    }

    displayExpenses(filteredExpenses, false);
}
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
        const response = await fetch("http://localhost:5000/api/auth/settings", {
            method: "GET",
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        if (!response.ok) {
            console.error("Unable to load currency preference");
            return;
        }

        const data = await response.json();

        selectedCurrency =
            data.currency ||
            data.settings?.currency ||
            "INR";

    } catch (error) {
        console.error("Currency preference error:", error);
    }
}
// =========================================
// EDIT STATE
// =========================================

let editingExpenseId = null;
let allExpenses = [];


// =========================================
// CATEGORY ICONS
// =========================================

const categoryIcons = {
    Food: "🍔",
    Transport: "🚕",
    Shopping: "🛍️",
    Rent: "🏠",
    Bills: "💡",
    Education: "🎓",
    Healthcare: "🏥",
    Entertainment: "🎬",
    Subscription: "📱",
    Other: "📦"
};


// =========================================
// LOAD EXPENSES
// =========================================

async function loadExpenses() {

    await loadCurrencyPreference();

    try {
        const response = await fetch("http://localhost:5000/api/expenses", {
            method: "GET",
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!response.ok) {
            const expenseList = document.getElementById("expenseList");
            if (expenseList) {
                expenseList.textContent = data.message || "Unable to load expenses";
            }
            return;
        }

        allExpenses = data.expenses || [];

        displayExpenses(allExpenses);
        displayRecentTransactions(allExpenses);

    } catch (error) {
        console.error("Get expenses error:", error);

        const expenseList = document.getElementById("expenseList");
        if (expenseList) {
            expenseList.textContent = "Unable to connect to server";
        }
    }
}

function formatExpenseDate(dateValue) {
    if (!dateValue) return "N/A";

    const parts = String(dateValue).slice(0, 10).split("-");
    if (parts.length !== 3) return "N/A";

    const [year, month, day] = parts;
    const date = new Date(Number(year), Number(month) - 1, Number(day));

    if (Number.isNaN(date.getTime())) return "N/A";

    return date.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });
}

// =========================================
// DISPLAY EXPENSES
// =========================================

function displayExpenses(expenses, updateSummary = true) {

    const expenseList = document.getElementById("expenseList");
    if (!expenseList) return;

    if (expenses.length === 0) {

        expenseList.innerHTML = `
            <div class="empty-expenses">
                <div class="empty-icon">💸</div>
                <h3>No expenses yet</h3>
                <p>Add your first expense and start tracking your spending.</p>
            </div>
        `;

        if (updateSummary) {
            const totalElement = document.getElementById("totalExpenses");
            const countElement = document.getElementById("expenseCount");
            if (totalElement) totalElement.textContent = formatCurrency(0);
            //if (totalElement) totalElement.textContent = "₹0.00";
            if (countElement) countElement.textContent = "0";
        }

        return;
    }


    let total = 0;

    expenseList.innerHTML = "";


    expenses.forEach((expense) => {

        total += Number(expense.amount || 0);

        const icon = categoryIcons[expense.category] || "📦";

        const date = expense.date
            ? expense.date.toString().slice(0, 10)
            : "No date";

        const expenseItem = document.createElement("div");

        expenseItem.className = `expense-item themed-expense ${getCategoryClass(expense.category)}`;

        expenseItem.innerHTML = `
            <div class="expense-item-left">

                <div class="category-icon">
                    ${icon}
                </div>

                <div class="expense-item-info">
                    <h3>
                        ${escapeHtml(expense.category || "Other")}
                    </h3>

                    <p>
                        ${escapeHtml(expense.description || "No description")}
                    </p>

                    <small>
                        ${date}
                        •
                        ${escapeHtml(expense.payment_method || "N/A")}
                    </small>
                </div>

            </div>

            <div class="expense-item-right">
                <strong>
                    ${formatCurrency(expense.amount)}
                </strong>

                <div class="expense-actions">
                    <button
                        class="edit-btn"
                        onclick="editExpense(${expense.expense_id})"
                    >
                        ✏️ Edit
                    </button>

                    <button
                        class="delete-btn"
                        onclick="deleteExpense(${expense.expense_id})"
                    >
                        🗑️ Delete
                    </button>
                </div>
            </div>

            ${expense.receipt_url ? `
                <button
                    type="button"
                    class="view-receipt-btn"
                    data-expense-id="${expense.expense_id}">
                    📎 View Receipt
                </button>
            ` : ""}
        `;

        expenseList.appendChild(expenseItem);
    });

    if (updateSummary) {
        const totalElement = document.getElementById("totalExpenses");
        const countElement = document.getElementById("expenseCount");

        if (totalElement) totalElement.textContent = formatCurrency(total);
        if (countElement) countElement.textContent = expenses.length;
    }
}


// =========================================
// CATEGORY COLORS
// =========================================

function getCategoryClass(category) {

    const classes = {
        Food: "category-food",
        Transport: "category-transport",
        Shopping: "category-shopping",
        Rent: "category-rent",
        Bills: "category-bills",
        Education: "category-education",
        Healthcare: "category-healthcare",
        Entertainment: "category-entertainment",
        Subscription: "category-subscription",
        Other: "category-other"
    };

    return classes[category] || "category-other";
}


// =========================================
// SAFE HTML
// =========================================

function escapeHtml(value) {

    return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}


// =========================================
// ADD / UPDATE EXPENSE
// =========================================

const expenseForm = document.getElementById("expenseForm");

if (expenseForm) {
    expenseForm.addEventListener("submit", async (event) => {

        event.preventDefault();

        const amount = document.getElementById("amount")?.value;
        const category = document.getElementById("category")?.value;
        const description = document.getElementById("description")?.value;
        const date = document.getElementById("date")?.value;
        const payment_method = document.getElementById("payment_method")?.value;

        let receiptUrl = null;

        const receiptFile = document.getElementById("receipt")?.files[0];

        if (receiptFile) {
            const receiptFormData = new FormData();
            receiptFormData.append("receipt", receiptFile);

            try {
                const uploadResponse = await fetch(
                    "http://localhost:5000/api/upload-receipt",
                    {
                        method: "POST",
                        headers: {
                            Authorization: `Bearer ${token}`
                        },
                        body: receiptFormData
                    }
                );

                const uploadData = await uploadResponse.json();

                if (!uploadResponse.ok) {
                    const msg = document.getElementById("expenseMessage");
                    if (msg) msg.textContent = uploadData.message || "Receipt upload failed";
                    return;
                }

                receiptUrl = uploadData.fileName;

            } catch (error) {
                console.error("Receipt upload error:", error);
                const msg = document.getElementById("expenseMessage");
                if (msg) msg.textContent = "Unable to upload receipt";
                return;
            }
        }

        const expenseData = {
            amount,
            category,
            description,
            date,
            payment_method,
            receipt_url: receiptUrl
        };

        try {
            let response;

            if (editingExpenseId) {
                response = await fetch(
                    `http://localhost:5000/api/expenses/${editingExpenseId}`,
                    {
                        method: "PUT",
                        headers: {
                            "Content-Type": "application/json",
                            "Authorization": `Bearer ${token}`
                        },
                        body: JSON.stringify(expenseData)
                    }
                );
            } else {
                response = await fetch(
                    "http://localhost:5000/api/expenses",
                    {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json",
                            "Authorization": `Bearer ${token}`
                        },
                        body: JSON.stringify(expenseData)
                    }
                );
            }

            const data = await response.json();
            const message = document.getElementById("expenseMessage");

            if (response.ok) {
                if (message) {
                    message.textContent = editingExpenseId
                        ? "Expense updated successfully! ✨"
                        : "Expense added successfully! 🎉";
                }

                resetExpenseForm();
                loadExpenses();
            } else {
                if (message) message.textContent = data.message || "Operation failed";
            }

        } catch (error) {
            console.error("Expense operation error:", error);
            const msg = document.getElementById("expenseMessage");
            if (msg) msg.textContent = "Unable to connect to server";
        }
    });
}


// =========================================
// EDIT EXPENSE
// =========================================

async function editExpense(expenseId) {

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
            alert(data.message || "Unable to load expense");
            return;
        }

        const expense = data.expenses.find(
            item => item.expense_id === expenseId
        );

        if (!expense) {
            alert("Expense not found.");
            return;
        }

        editingExpenseId = expenseId;

        const amountInput = document.getElementById("amount");
        const categoryInput = document.getElementById("category");
        const descInput = document.getElementById("description");
        const dateInput = document.getElementById("date");
        const paymentInput = document.getElementById("payment_method");

        if (amountInput) amountInput.value = expense.amount;
        if (categoryInput) categoryInput.value = expense.category;
        if (descInput) descInput.value = expense.description || "";
        if (dateInput) {
            dateInput.value = expense.date
                ? expense.date.toString().slice(0, 10)
                : "";
        }
        if (paymentInput) paymentInput.value = expense.payment_method || "";

        if (expenseForm) {
            const submitButton = expenseForm.querySelector('button[type="submit"]');

            if (submitButton) {
                submitButton.textContent = "Save Changes";
                submitButton.classList.add("editing-button");
            }
        }

        createCancelButton();

        const expenseSec = document.querySelector(".expense-section");
        if (expenseSec) {
            expenseSec.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });
        }

        const message = document.getElementById("expenseMessage");
        if (message) message.textContent = "Editing this expense ✏️";

    } catch (error) {
        console.error("Edit expense error:", error);
        alert("Unable to connect to server");
    }
}


// =========================================
// CANCEL EDIT
// =========================================

function createCancelButton() {

    if (document.getElementById("cancelEditBtn") || !expenseForm) {
        return;
    }

    const submitButton = expenseForm.querySelector('button[type="submit"]');
    if (!submitButton) return;

    const cancelButton = document.createElement("button");

    cancelButton.type = "button";
    cancelButton.id = "cancelEditBtn";
    cancelButton.className = "cancel-edit-btn";
    cancelButton.textContent = "Cancel";

    cancelButton.addEventListener("click", resetExpenseForm);

    if (submitButton.parentElement) {
        submitButton.parentElement.appendChild(cancelButton);
    }
}


// =========================================
// RESET FORM
// =========================================

function resetExpenseForm() {

    editingExpenseId = null;

    if (expenseForm) {
        expenseForm.reset();

        const submitButton = expenseForm.querySelector('button[type="submit"]');
        if (submitButton) {
            submitButton.textContent = "+ Add Expense";
            submitButton.classList.remove("editing-button");
        }
    }

    const cancelButton = document.getElementById("cancelEditBtn");
    if (cancelButton) {
        cancelButton.remove();
    }

    const message = document.getElementById("expenseMessage");
    if (message) message.textContent = "";
}


// =========================================
// DELETE EXPENSE
// =========================================

async function deleteExpense(expenseId) {

    const confirmed = confirm(
        "Are you sure you want to delete this expense?"
    );

    if (!confirmed) return;

    try {
        const response = await fetch(
            `http://localhost:5000/api/expenses/${expenseId}`,
            {
                method: "DELETE",
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );

        const data = await response.json();

        if (response.ok) {
            loadExpenses();
        } else {
            alert(data.message || "Failed to delete expense");
        }

    } catch (error) {
        console.error("Delete expense error:", error);
        alert("Unable to connect to server");
    }
}


// =========================================
// LOGOUT
// =========================================

const logoutBtn = document.getElementById("logoutBtn");
if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        window.location.href = "login.html";
    });
}


// =========================================
// INITIAL LOAD
// =========================================

loadExpenses();


// =========================================
// VIEW RECEIPT HANDLER
// =========================================

document.addEventListener("click", async (event) => {
    const button = event.target.closest(".view-receipt-btn");

    if (!button) return;

    const expenseId = button.dataset.expenseId;

    try {
        button.disabled = true;
        button.textContent = "Opening receipt...";

        const response = await fetch(
            `http://localhost:5000/api/receipts/view/${expenseId}`,
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to open receipt");
        }

        window.open(data.url, "_blank", "noopener,noreferrer");

    } catch (error) {
        console.error("View receipt error:", error);
        alert(error.message || "Unable to open receipt");
    } finally {
        button.disabled = false;
        button.textContent = "📎 View Receipt";
    }
});


// =========================================
// NAVIGATION HANDLERS
// =========================================

document.addEventListener("DOMContentLoaded", () => {
    const overviewNav = document.getElementById("overviewNav");
    const expensesNav = document.getElementById("expensesNav");

    const welcomeSection = document.getElementById("welcomeSection");
    const summarySection = document.getElementById("summarySection");
    const expenseSection = document.getElementById("expenseSection");
    const historySection = document.getElementById("historySection");
    const recentTxSection = document.getElementById("recentTransactionsSection");
    const expensesView = document.getElementById("expensesView");

    if (
        !overviewNav ||
        !expensesNav ||
        !welcomeSection ||
        !summarySection ||
        !expenseSection ||
        !historySection
    ) {
        console.error("Navigation setup incomplete. Check the section IDs.");
        return;
    }

    function showOverview() {
        welcomeSection.hidden = false;
        summarySection.hidden = false;
        expenseSection.hidden = true;
        historySection.hidden = true;
        if (recentTxSection) recentTxSection.hidden = false;
        if (expensesView) expensesView.hidden = true;
        setActiveNav(overviewNav);
    }

function showExpenses() {
    welcomeSection.hidden = true;
    summarySection.hidden = true;
    expenseSection.hidden = false;
    historySection.hidden = false;

    const recentTransactions = document.getElementById("recentTransactionsSection");
    if (recentTransactions) {
        recentTransactions.hidden = true;
    }

    document.getElementById("expensesView")?.removeAttribute("hidden");

    setActiveNav(expensesNav);
}



    overviewNav.addEventListener("click", (event) => {
        event.preventDefault();
        showOverview();
    });

    expensesNav.addEventListener("click", (event) => {
        event.preventDefault();
        showExpenses();
    });

    const viewAllBtn = document.getElementById("viewAllExpenses");
    if (viewAllBtn) {
        viewAllBtn.addEventListener("click", function (event) {
            event.preventDefault();
            showExpenses();
        });
    }

    function setActiveNav(activeLink) {
        document.querySelectorAll(".sidebar .nav-item").forEach(link => {
            link.classList.remove("active");
            link.removeAttribute("aria-current");
        });

        activeLink.classList.add("active");
        activeLink.setAttribute("aria-current", "page");
    }

    showOverview();
});


// =========================================
// RECENT TRANSACTIONS TABLE
// =========================================

function displayRecentTransactions(expenses) {
    const tbody = document.getElementById("recentTransactionsList");
    if (!tbody) return;

    const recent = [...expenses]
        .sort((a, b) => new Date(b.date) - new Date(a.date))
        .slice(0, 2);

    if (recent.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="5">No transactions yet.</td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = recent.map(expense => `
        <tr>
            <td>${escapeHtml(expense.category || "Other")}</td>
            <td>${formatCurrency(expense.amount)}</td>
            <td>${escapeHtml(expense.payment_method || "N/A")}</td>
            <td>${escapeHtml(formatExpenseDate(expense.date))}</td>
            <td>${escapeHtml(expense.description || "No description")}</td>
        </tr>
    `).join("");
}