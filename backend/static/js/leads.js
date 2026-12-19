
document.addEventListener("DOMContentLoaded", () => {
    const API_URL = "/api/leads/";

    const tableBody = document.getElementById("leadsTableBody");
    const emptyState = document.getElementById("emptyState");
    const addLeadBtn = document.getElementById("addLeadBtn");
    const leadModal = document.getElementById("leadModal");
    const leadForm = document.getElementById("leadForm");
    const cancelLead = document.getElementById("cancelLead");
    const modalTitle = document.getElementById("modalTitle");

    const leadSearch = document.getElementById("leadSearch");
    const statusFilter = document.getElementById("statusFilter");
    const sourceFilter = document.getElementById("sourceFilter");

    const leadName = document.getElementById("leadName");
    const leadEmail = document.getElementById("leadEmail");
    const leadPhone = document.getElementById("leadPhone");
    const leadCompany = document.getElementById("leadCompany");
    const leadSource = document.getElementById("leadSource");
    const leadStatus = document.getElementById("leadStatus");

    const menuToggle = document.getElementById("menuToggle");
    const sidebar = document.getElementById("sidebar");

    if (menuToggle && sidebar) {
        menuToggle.addEventListener("click", event => {
            event.stopPropagation();
            sidebar.classList.toggle("open");
        });

        document.addEventListener("click", event => {
            if (
                sidebar.classList.contains("open") &&
                !sidebar.contains(event.target) &&
                !menuToggle.contains(event.target)
            ) {
                sidebar.classList.remove("open");
            }
        });

        sidebar.querySelectorAll("a.nav-link").forEach(link => {
            link.addEventListener("click", () => {
                sidebar.classList.remove("open");
            });
        });
    }

    let leads = [];
    let editingLeadId = null;

    async function apiRequest(url, options = {}) {
        const response = await fetch(url, {
            ...options,
            headers: {
                "Content-Type": "application/json",
                ...(options.headers || {})
            }
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(
                `API Error ${response.status}: ${errorText}`
            );
        }

        if (response.status === 204) return null;

        return response.json();
    }

    async function loadLeads() {
        try {
            const data = await apiRequest(API_URL);
            leads = Array.isArray(data) ? data : data.results || [];
            renderLeads();
        } catch (error) {
            console.error("Leads loading error:", error);
            alert("Leads load nahi ho paayi. Please try again.");
        }
    }

    async function saveLead(leadData) {
        try {
            if (editingLeadId !== null) {
                await apiRequest(
                    `${API_URL}${editingLeadId}/`,
                    {
                        method: "PATCH",
                        body: JSON.stringify(leadData)
                    }
                );

                alert("Lead updated successfully!");
            } else {
                await apiRequest(API_URL, {
                    method: "POST",
                    body: JSON.stringify(leadData)
                });

                alert("Lead added successfully!");
            }

            closeModal();
            await loadLeads();

        } catch (error) {
            console.error("Lead save error:", error);
            alert("Lead save nahi ho paayi. Please try again.");
        }
    }

    function updateSummary() {
        document.getElementById("totalCount").textContent = leads.length;

        document.getElementById("newCount").textContent =
            leads.filter(lead => lead.status === "New").length;

        document.getElementById("contactedCount").textContent =
            leads.filter(lead => lead.status === "Contacted").length;

        document.getElementById("qualifiedCount").textContent =
            leads.filter(lead => lead.status === "Qualified").length;
    }

    function createCell(value) {
        const cell = document.createElement("td");
        cell.textContent = value || "-";
        return cell;
    }

    function renderLeads() {
        tableBody.innerHTML = "";

        const searchText = leadSearch.value.toLowerCase().trim();
        const selectedStatus = statusFilter.value;
        const selectedSource = sourceFilter.value;

        const filteredLeads = leads.filter(lead => {
            const searchableText = [
                lead.name,
                lead.email,
                lead.company,
                lead.phone
            ].join(" ").toLowerCase();

            return searchableText.includes(searchText) &&
                (!selectedStatus || lead.status === selectedStatus) &&
                (!selectedSource || lead.source === selectedSource);
        });

        emptyState.style.display =
            filteredLeads.length === 0 ? "block" : "none";

        filteredLeads.forEach(lead => {
            const row = document.createElement("tr");

            row.appendChild(createCell(lead.name));
            row.appendChild(createCell(lead.email));
            row.appendChild(createCell(lead.phone));
            row.appendChild(createCell(lead.company));
            row.appendChild(createCell(lead.source));

            const statusCell = document.createElement("td");
            const statusBadge = document.createElement("span");

            statusBadge.classList.add("status-pill");

            if (lead.status === "Contacted") {
                statusBadge.classList.add("status-contacted");
            } else if (lead.status === "Qualified") {
                statusBadge.classList.add("status-qualified");
            } else if (lead.status === "In Progress") {
                statusBadge.classList.add("status-progress");
            }

            statusBadge.textContent = lead.status || "New";
            statusCell.appendChild(statusBadge);
            row.appendChild(statusCell);

            const actionsCell = document.createElement("td");

            const editButton = document.createElement("button");
            editButton.type = "button";
            editButton.className = "action-btn";
            editButton.textContent = "Edit";
            editButton.addEventListener("click", () => editLead(lead.id));

            const deleteButton = document.createElement("button");
            deleteButton.type = "button";
            deleteButton.className = "action-btn delete-btn";
            deleteButton.textContent = "Delete";
            deleteButton.addEventListener("click", () => deleteLead(lead.id));

            actionsCell.append(editButton, deleteButton);
            row.appendChild(actionsCell);
            tableBody.appendChild(row);
        });

        updateSummary();
    }

    function closeModal() {
        leadModal.classList.remove("show");
        leadForm.reset();
        editingLeadId = null;
    }

    addLeadBtn.addEventListener("click", () => {
        editingLeadId = null;
        leadForm.reset();
        modalTitle.textContent = "Add New Lead";
        leadModal.classList.add("show");
    });

    cancelLead.addEventListener("click", closeModal);

    leadForm.addEventListener("submit", event => {
        event.preventDefault();

        const leadData = {
            name: leadName.value.trim(),
            email: leadEmail.value.trim() || null,
            phone: leadPhone.value.trim() || null,
            company: leadCompany.value.trim() || null,
            source: leadSource.value || null,
            status: leadStatus.value
        };

        saveLead(leadData);
    });

    function editLead(id) {
        const lead = leads.find(item => String(item.id) === String(id));
        if (!lead) return;

        editingLeadId = id;

        leadName.value = lead.name || "";
        leadEmail.value = lead.email || "";
        leadPhone.value = lead.phone || "";
        leadCompany.value = lead.company || "";
        leadSource.value = lead.source || "";
        leadStatus.value = lead.status || "New";

        modalTitle.textContent = "Edit Lead";
        leadModal.classList.add("show");
    }

    async function deleteLead(id) {
        if (!confirm("Are you sure you want to delete this lead?")) return;

        try {
            await apiRequest(`${API_URL}${id}/`, {
                method: "DELETE"
            });

            alert("Lead deleted successfully!");
            await loadLeads();

        } catch (error) {
            console.error("Lead delete error:", error);
            alert("Lead delete nahi ho paayi. Please try again.");
        }
    }

    leadSearch.addEventListener("input", renderLeads);
    statusFilter.addEventListener("change", renderLeads);
    sourceFilter.addEventListener("change", renderLeads);

    loadLeads();

    if (window.lucide) {
        lucide.createIcons();
    }
});
