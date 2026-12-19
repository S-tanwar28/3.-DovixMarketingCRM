
document.addEventListener("DOMContentLoaded", () => {

    // Elements
    const addCampaignBtn = document.getElementById("addCampaignBtn");
    const campaignModal = document.getElementById("campaignModal");
    const closeCampaignModal = document.getElementById("closeCampaignModal");
    const cancelCampaign = document.getElementById("cancelCampaign");
    const campaignForm = document.getElementById("campaignForm");

    const campaignTableBody = document.getElementById("campaignTableBody");
    const emptyCampaigns = document.getElementById("emptyCampaigns");

    const campaignSearch = document.getElementById("campaignSearch");
    const campaignStatusFilter = document.getElementById("campaignStatusFilter");

    // Sidebar
    const menuToggle = document.getElementById("menuToggle");
    const sidebar = document.getElementById("sidebar");

    if (menuToggle && sidebar) {
        menuToggle.addEventListener("click", () => {
            sidebar.classList.toggle("open");
        });
    }

    // Form fields
    const campaignName = document.getElementById("campaignName");
    const campaignType = document.getElementById("campaignType");
    const campaignBudget = document.getElementById("campaignBudget");
    const campaignStartDate = document.getElementById("campaignStartDate");
    const campaignEndDate = document.getElementById("campaignEndDate");
    const campaignStatus = document.getElementById("campaignStatus");

    // Storage
    let campaigns = JSON.parse(localStorage.getItem("dovixCampaigns")) || [];
    let editingId = null;

    function saveCampaigns() {
        localStorage.setItem("dovixCampaigns", JSON.stringify(campaigns));
    }

    // Open modal
    function openModal(editId = null) {
        campaignForm.reset();
        editingId = editId;

        if (editId !== null) {
            const campaign = campaigns.find(item => item.id === editId);
            if (!campaign) return;

            document.getElementById("campaignModalTitle").textContent = "Edit Campaign";

            campaignName.value = campaign.name;
            campaignType.value = campaign.type;
            campaignBudget.value = campaign.budget;
            campaignStartDate.value = campaign.startDate;
            campaignEndDate.value = campaign.endDate;
            campaignStatus.value = campaign.status;
        } else {
            document.getElementById("campaignModalTitle").textContent = "Add New Campaign";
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

    campaignModal.addEventListener("click", (event) => {
        if (event.target === campaignModal) {
            closeModal();
        }
    });

    // Add / Update Campaign
    campaignForm.addEventListener("submit", (event) => {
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

        if (editingId !== null) {
            campaigns = campaigns.map(item => {
                if (item.id === editingId) {
                    return {
                        ...item,
                        name,
                        type,
                        budget,
                        startDate,
                        endDate,
                        status
                    };
                }
                return item;
            });
        } else {
            campaigns.push({
                id: Date.now().toString(),
                name,
                type,
                budget,
                startDate,
                endDate,
                status
            });
        }

        saveCampaigns();
        renderCampaigns();
        closeModal();
    });

    // Delete Campaign
    function deleteCampaign(id) {
        if (!confirm("Are you sure you want to delete this campaign?")) {
            return;
        }

        campaigns = campaigns.filter(item => item.id !== id);
        saveCampaigns();
        renderCampaigns();
    }

    // Format Budget
    function formatBudget(amount) {
        return "₹" + Number(amount).toLocaleString("en-IN");
    }

    // Render Campaigns
    function renderCampaigns() {
        const searchText = campaignSearch.value.toLowerCase();
        const selectedStatus = campaignStatusFilter.value;

        const filteredCampaigns = campaigns.filter(item => {
            const matchesSearch =
                item.name.toLowerCase().includes(searchText) ||
                item.type.toLowerCase().includes(searchText);

            const matchesStatus =
                selectedStatus === "all" || item.status === selectedStatus;

            return matchesSearch && matchesStatus;
        });

        campaignTableBody.innerHTML = "";

        if (filteredCampaigns.length === 0) {
            emptyCampaigns.style.display = "block";
        } else {
            emptyCampaigns.style.display = "none";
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
            dateCell.textContent = `${campaign.startDate} - ${campaign.endDate}`;

            const statusCell = document.createElement("td");
            const statusBadge = document.createElement("span");
            statusBadge.className = "status-badge " + campaign.status.toLowerCase();
            statusBadge.textContent = campaign.status;
            statusCell.appendChild(statusBadge);

            const actionsCell = document.createElement("td");

            const editButton = document.createElement("button");
            editButton.type = "button";
            editButton.className = "icon-button";
            editButton.innerHTML = '<i data-lucide="edit-2"></i>';
            editButton.title = "Edit";
            editButton.addEventListener("click", () => openModal(campaign.id));

            const deleteButton = document.createElement("button");
            deleteButton.type = "button";
            deleteButton.className = "icon-button delete-button";
            deleteButton.innerHTML = '<i data-lucide="trash-2"></i>';
            deleteButton.title = "Delete";
            deleteButton.addEventListener("click", () => deleteCampaign(campaign.id));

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

    // Update Stats
    function updateStats() {
        const total = campaigns.length;
        const active = campaigns.filter(item => item.status === "Active").length;
        const completed = campaigns.filter(item => item.status === "Completed").length;
        const totalBudget = campaigns.reduce((sum, item) => sum + Number(item.budget), 0);

        document.getElementById("totalCampaigns").textContent = total;
        document.getElementById("activeCampaigns").textContent = active;
        document.getElementById("completedCampaigns").textContent = completed;
        document.getElementById("totalBudget").textContent = formatBudget(totalBudget);
    }

    // Search and Filter
    campaignSearch.addEventListener("input", renderCampaigns);
    campaignStatusFilter.addEventListener("change", renderCampaigns);

    // Initial Load
    renderCampaigns();

});
