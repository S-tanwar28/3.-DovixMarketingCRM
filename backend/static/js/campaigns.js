
document.addEventListener("DOMContentLoaded", () => {
    const API_URL = "/api/campaigns/";

    const addCampaignBtn = document.getElementById("addCampaignBtn");
    const campaignModal = document.getElementById("campaignModal");
    const closeCampaignModal = document.getElementById("closeCampaignModal");
    const cancelCampaign = document.getElementById("cancelCampaign");
    const campaignForm = document.getElementById("campaignForm");

    const campaignTableBody = document.getElementById("campaignTableBody");
    const emptyCampaigns = document.getElementById("emptyCampaigns");

    const campaignSearch = document.getElementById("campaignSearch");
    const campaignStatusFilter = document.getElementById("campaignStatusFilter");

    const campaignName = document.getElementById("campaignName");
    const campaignType = document.getElementById("campaignType");
    const campaignBudget = document.getElementById("campaignBudget");
    const campaignStartDate = document.getElementById("campaignStartDate");
    const campaignEndDate = document.getElementById("campaignEndDate");
    const campaignStatus = document.getElementById("campaignStatus");

    const menuToggle = document.getElementById("menuToggle");
    const sidebar = document.getElementById("sidebar");

    let campaigns = [];
    let editingId = null;

    // CSRF token for Django
    function getCookie(name) {
        const cookies = document.cookie ? document.cookie.split(";") : [];

        for (const cookie of cookies) {
            const item = cookie.trim();

            if (item.startsWith(name + "=")) {
                return decodeURIComponent(item.substring(name.length + 1));
            }
        }

        return "";
    }

    // API request helper
    async function apiRequest(url, options = {}) {
        const headers = {
            "Content-Type": "application/json",
            ...(options.headers || {})
        };

        const csrfToken = getCookie("csrftoken");

        if (csrfToken) {
            headers["X-CSRFToken"] = csrfToken;
        }

        const response = await fetch(url, {
            ...options,
            headers,
            credentials: "same-origin"
        });

        if (response.status === 204) {
            return null;
        }

        const contentType = response.headers.get("content-type") || "";

        const data = contentType.includes("application/json")
            ? await response.json()
            : await response.text();

        if (!response.ok) {
            const errorText = typeof data === "object"
                ? JSON.stringify(data)
                : data;

            throw new Error(errorText || `Request failed: ${response.status}`);
        }

        return data;
    }

    // Sidebar
    if (menuToggle && sidebar) {
        menuToggle.addEventListener("click", () => {
            sidebar.classList.toggle("open");
        });
    }

    // Modal
    function openModal(editId = null) {
        campaignForm.reset();
        editingId = editId;

        if (editId !== null) {
            const campaign = campaigns.find(
                item => Number(item.id) === Number(editId)
            );

            if (!campaign) return;

            document.getElementById("campaignModalTitle").textContent =
                "Edit Campaign";

            campaignName.value = campaign.name || "";
            campaignType.value = campaign.type || "";
            campaignBudget.value = campaign.budget || "";
            campaignStartDate.value = campaign.start_date || "";
            campaignEndDate.value = campaign.end_date || "";
            campaignStatus.value = campaign.status || "Active";
        } else {
            document.getElementById("campaignModalTitle").textContent =
                "Add New Campaign";
        }

        campaignModal.classList.add("active");
    }

    function closeModal() {
        campaignModal.classList.remove("active");
        campaignForm.reset();
        editingId = null;
    }

    addCampaignBtn.addEventListener("click", () => openModal());

    closeCampaignModal.addEventListener("click", closeModal);
    cancelCampaign.addEventListener("click", closeModal);

    campaignModal.addEventListener("click", event => {
        if (event.target === campaignModal) {
            closeModal();
        }
    });

    // Load campaigns from Django
    async function loadCampaigns() {
        try {
            const data = await apiRequest(API_URL);

            campaigns = Array.isArray(data)
                ? data
                : (data.results || []);

            renderCampaigns();

        } catch (error) {
            console.error("Campaign loading error:", error);

            emptyCampaigns.style.display = "block";
            emptyCampaigns.textContent =
                "Campaigns load nahi ho paaye: " + error.message;
        }
    }

    // Add / Update campaign
    campaignForm.addEventListener("submit", async event => {
        event.preventDefault();

        const name = campaignName.value.trim();
        const type = campaignType.value;
        const budget = Number(campaignBudget.value);
        const startDate = campaignStartDate.value;
        const endDate = campaignEndDate.value;
        const status = campaignStatus.value;

        if (!name || !type || !budget || !startDate || !endDate || !status) {
            alert("Please fill all campaign details.");
            return;
        }

        if (budget <= 0) {
            alert("Budget must be greater than zero.");
            return;
        }

        if (endDate < startDate) {
            alert("End date cannot be before start date.");
            return;
        }

        const payload = {
            name: name,
            type: type,
            budget: budget.toFixed(2),
            start_date: startDate,
            end_date: endDate,
            status: status
        };

        const submitButton = campaignForm.querySelector(
            'button[type="submit"]'
        );

        if (submitButton) {
            submitButton.disabled = true;
        }

        try {
            if (editingId !== null) {
                await apiRequest(`${API_URL}${editingId}/`, {
                    method: "PATCH",
                    body: JSON.stringify(payload)
                });
            } else {
                await apiRequest(API_URL, {
                    method: "POST",
                    body: JSON.stringify(payload)
                });
            }

            closeModal();
            await loadCampaigns();

        } catch (error) {
            console.error("Campaign save error:", error);
            alert("Campaign save nahi hua: " + error.message);

        } finally {
            if (submitButton) {
                submitButton.disabled = false;
            }
        }
    });

    // Delete campaign
    async function deleteCampaign(id) {
        if (!confirm("Are you sure you want to delete this campaign?")) {
            return;
        }

        try {
            await apiRequest(`${API_URL}${id}/`, {
                method: "DELETE"
            });

            await loadCampaigns();

        } catch (error) {
            console.error("Campaign delete error:", error);
            alert("Campaign delete nahi hua: " + error.message);
        }
    }

    // Budget formatting
    function formatBudget(amount) {
        return "₹" + Number(amount || 0).toLocaleString("en-IN", {
            maximumFractionDigits: 2
        });
    }

    // Render campaigns
    function renderCampaigns() {
        const searchText = campaignSearch.value.toLowerCase().trim();
        const selectedStatus = campaignStatusFilter.value;

        const filteredCampaigns = campaigns.filter(item => {
            const matchesSearch =
                (item.name || "").toLowerCase().includes(searchText) ||
                (item.type || "").toLowerCase().includes(searchText);

            const matchesStatus =
                selectedStatus === "all" ||
                selectedStatus === "" ||
                item.status === selectedStatus;

            return matchesSearch && matchesStatus;
        });

        campaignTableBody.innerHTML = "";

        emptyCampaigns.style.display =
            filteredCampaigns.length === 0 ? "block" : "none";

        if (filteredCampaigns.length === 0) {
            emptyCampaigns.textContent = campaigns.length
                ? "No matching campaigns found."
                : "No campaigns found. Add your first campaign.";
        }

        filteredCampaigns.forEach(campaign => {
            const row = document.createElement("tr");

            const nameCell = document.createElement("td");
            nameCell.textContent = campaign.name;

            const typeCell = document.createElement("td");
            typeCell.textContent = campaign.type;

            const budgetCell = document.createElement("td");
            budgetCell.textContent = formatBudget(campaign.budget);

            const dateCell = document.createElement("td");
            dateCell.textContent =
                `${campaign.start_date} - ${campaign.end_date}`;

            const statusCell = document.createElement("td");
            const statusBadge = document.createElement("span");

            statusBadge.className =
                "status-badge " + campaign.status.toLowerCase();

            statusBadge.textContent = campaign.status;
            statusCell.appendChild(statusBadge);

            const actionsCell = document.createElement("td");

            const editButton = document.createElement("button");
            editButton.type = "button";
            editButton.className = "icon-button";
            editButton.innerHTML = '<i data-lucide="edit-2"></i>';
            editButton.title = "Edit";

            editButton.addEventListener("click", () => {
                openModal(campaign.id);
            });

            const deleteButton = document.createElement("button");
            deleteButton.type = "button";
            deleteButton.className = "icon-button delete-button";
            deleteButton.innerHTML = '<i data-lucide="trash-2"></i>';
            deleteButton.title = "Delete";

            deleteButton.addEventListener("click", () => {
                deleteCampaign(campaign.id);
            });

            actionsCell.append(editButton, deleteButton);

            row.append(
                nameCell,
                typeCell,
                budgetCell,
                dateCell,
                statusCell,
                actionsCell
            );

            campaignTableBody.appendChild(row);
        });

        updateStats();

        if (window.lucide) {
            lucide.createIcons();
        }
    }

    // Update statistics
    function updateStats() {
        const total = campaigns.length;

        const active = campaigns.filter(
            item => item.status === "Active"
        ).length;

        const completed = campaigns.filter(
            item => item.status === "Completed"
        ).length;

        const totalBudget = campaigns.reduce(
            (sum, item) => sum + Number(item.budget || 0),
            0
        );

        document.getElementById("totalCampaigns").textContent = total;
        document.getElementById("activeCampaigns").textContent = active;
        document.getElementById("completedCampaigns").textContent = completed;
        document.getElementById("totalBudget").textContent =
            formatBudget(totalBudget);
    }

    // Search and filters
    campaignSearch.addEventListener("input", renderCampaigns);
    campaignStatusFilter.addEventListener("change", renderCampaigns);

    // Initial load
    loadCampaigns();

});
