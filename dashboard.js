
document.addEventListener("DOMContentLoaded", () => {

    // =====================================
    // MAIN ELEMENTS
    // =====================================

    const menuToggle = document.getElementById("menuToggle");
    const sidebar = document.getElementById("sidebar");

    const addLeadBtn = document.getElementById("addLead");
    const leadModal = document.getElementById("leadModal");
    const closeLeadModal = document.getElementById("closeLeadModal");
    const cancelLead = document.getElementById("cancelLead");
    const leadForm = document.getElementById("leadForm");

    const searchLead = document.getElementById("searchLead");
    const filterStatus = document.getElementById("filterStatus");
    const filterSource = document.getElementById("filterSource");
    const tableBody = document.getElementById("leadsTableBody");


    // =====================================
    // MOBILE SIDEBAR
    // =====================================

    function closeSidebar() {
        if (sidebar) {
            sidebar.classList.remove("open");
        }
    }

    if (menuToggle && sidebar) {

        menuToggle.addEventListener("click", (event) => {
            event.stopPropagation();
            sidebar.classList.toggle("open");
        });

        // Close sidebar when clicking outside
        document.addEventListener("click", (event) => {

            const clickedInsideSidebar = sidebar.contains(event.target);
            const clickedMenuButton = menuToggle.contains(event.target);

            if (!clickedInsideSidebar && !clickedMenuButton) {
                closeSidebar();
            }
        });

        // Close sidebar after clicking a navigation link
        const navLinks = sidebar.querySelectorAll(".nav-link");

        navLinks.forEach((link) => {
            link.addEventListener("click", () => {
                closeSidebar();
            });
        });
    }


    // =====================================
    // LOCAL STORAGE
    // =====================================

    function getSavedLeads() {

        try {
            const data = JSON.parse(
                localStorage.getItem("dovixLeads") || "[]"
            );

            return Array.isArray(data) ? data : [];

        } catch (error) {
            console.error("Could not read saved leads:", error);
            return [];
        }
    }

    function saveLeads(leads) {
        localStorage.setItem("dovixLeads", JSON.stringify(leads));
    }


    // =====================================
    // STATUS CLASS
    // =====================================

    function getStatusClass(status) {

        const value = (status || "").toLowerCase();

        if (value === "new") return "new";
        if (value === "contacted") return "contacted";
        if (value === "qualified") return "qualified";
        if (value === "in progress") return "progress";

        return "new";
    }


    // =====================================
    // SEARCH AND FILTER
    // =====================================

    function applyLeadFilters() {

        if (!tableBody) return;

        const searchText = searchLead
            ? searchLead.value.toLowerCase().trim()
            : "";

        const selectedStatus = filterStatus
            ? filterStatus.value.toLowerCase()
            : "";

        const selectedSource = filterSource
            ? filterSource.value.toLowerCase()
            : "";

        const rows = tableBody.querySelectorAll("tr");

        let visibleCount = 0;

        rows.forEach(row => {

            const rowText = row.textContent.toLowerCase();

            const status = row.cells[3]
                ? row.cells[3].textContent.trim().toLowerCase()
                : "";

            const source = (row.dataset.source || "").toLowerCase();

            const matchesSearch = rowText.includes(searchText);

            const matchesStatus =
                !selectedStatus || status === selectedStatus;

            const matchesSource =
                !selectedSource || source === selectedSource;

            const shouldShow =
                matchesSearch && matchesStatus && matchesSource;

            row.style.display = shouldShow ? "" : "none";

            if (shouldShow) visibleCount++;
        });

        const countLabel = document.getElementById("leadCountLabel");

        if (countLabel) {
            countLabel.textContent =
                `Showing ${visibleCount} of ${rows.length} leads`;
        }
    }

    if (searchLead) {
        searchLead.addEventListener("input", applyLeadFilters);
    }

    if (filterStatus) {
        filterStatus.addEventListener("change", applyLeadFilters);
    }

    if (filterSource) {
        filterSource.addEventListener("change", applyLeadFilters);
    }


    // =====================================
    // DASHBOARD STATISTICS
    // =====================================

    function updateDashboardStats() {

        const savedLeads = getSavedLeads();

        const demoRows = tableBody
            ? Array.from(
                tableBody.querySelectorAll("tr:not([data-saved-lead])")
            )
            : [];

        const demoStatuses = demoRows.map(row =>
            row.cells[3] ? row.cells[3].textContent.trim() : ""
        );

        const allStatuses = [
            ...demoStatuses,
            ...savedLeads.map(lead => lead.status || "New")
        ];

        const total = allStatuses.length;

        const newCount = allStatuses.filter(
            status => status.toLowerCase() === "new"
        ).length;

        const qualifiedCount = allStatuses.filter(
            status => status.toLowerCase() === "qualified"
        ).length;

        const totalElement = document.getElementById("totalLeads");
        const newElement = document.getElementById("newLeads");
        const qualifiedElement = document.getElementById("qualifiedLeads");

        if (totalElement) totalElement.textContent = total;
        if (newElement) newElement.textContent = newCount;
        if (qualifiedElement) qualifiedElement.textContent = qualifiedCount;
    }


    // =====================================
    // RENDER SAVED LEADS
    // =====================================

    function renderSavedLeads() {

        if (!tableBody) return;

        // Remove only previously rendered saved rows
        tableBody.querySelectorAll("[data-saved-lead]").forEach(row => {
            row.remove();
        });

        const leads = getSavedLeads();

        [...leads].reverse().forEach(lead => {

            const row = document.createElement("tr");

            row.dataset.savedLead = "true";
            row.dataset.source = lead.source || "";

            const initials = (lead.name || "L")
                .trim()
                .split(/\s+/)
                .slice(0, 2)
                .map(word => word.charAt(0).toUpperCase())
                .join("");

            // Name
            const nameCell = document.createElement("td");

            const person = document.createElement("div");
            person.className = "person";

            const avatar = document.createElement("span");
            avatar.className = "person-avatar a1";
            avatar.textContent = initials || "L";

            const name = document.createElement("strong");
            name.textContent = lead.name || "Unnamed";

            person.append(avatar, name);
            nameCell.append(person);

            // Email
            const emailCell = document.createElement("td");
            emailCell.textContent = lead.email || "—";

            // Company
            const companyCell = document.createElement("td");
            companyCell.textContent = lead.company || "—";

            // Status
            const statusCell = document.createElement("td");

            const statusBadge = document.createElement("span");
            statusBadge.className =
                `status ${getStatusClass(lead.status)}`;

            statusBadge.textContent = lead.status || "New";
            statusCell.append(statusBadge);

            // Value
            const valueCell = document.createElement("td");
            valueCell.textContent = "—";

            // Actions
            const actionsCell = document.createElement("td");

            const editBtn = document.createElement("button");
            editBtn.type = "button";
            editBtn.className = "lead-edit-btn";
            editBtn.textContent = "Edit";

            editBtn.addEventListener("click", () => {
                editLead(lead.id);
            });

            const deleteBtn = document.createElement("button");
            deleteBtn.type = "button";
            deleteBtn.className = "lead-delete-btn";
            deleteBtn.textContent = "Delete";

            deleteBtn.addEventListener("click", () => {
                deleteLead(lead.id);
            });

            actionsCell.append(editBtn, deleteBtn);

            row.append(
                nameCell,
                emailCell,
                companyCell,
                statusCell,
                valueCell,
                actionsCell
            );

            tableBody.appendChild(row);
        });

        applyLeadFilters();
        updateDashboardStats();
    }


    // =====================================
    // EDIT LEAD
    // =====================================

    function editLead(leadId) {

        const leads = getSavedLeads();

        const index = leads.findIndex(
            lead => String(lead.id) === String(leadId)
        );

        if (index === -1) {
            alert("Lead not found.");
            return;
        }

        const lead = leads[index];

        const updatedName = prompt(
            "Enter Lead Name:",
            lead.name || ""
        );

        if (updatedName === null) return;

        const updatedEmail = prompt(
            "Enter Email:",
            lead.email || ""
        );

        if (updatedEmail === null) return;

        const updatedCompany = prompt(
            "Enter Company:",
            lead.company || ""
        );

        if (updatedCompany === null) return;

        const updatedStatus = prompt(
            "Enter Status (New / Contacted / Qualified):",
            lead.status || "New"
        );

        if (updatedStatus === null) return;

        const validStatuses = ["new", "contacted", "qualified"];
        const cleanStatus = updatedStatus.trim();

        if (
            !updatedName.trim() ||
            !updatedEmail.trim() ||
            !validStatuses.includes(cleanStatus.toLowerCase())
        ) {
            alert("Please enter a valid name, email and status.");
            return;
        }

        leads[index].name = updatedName.trim();
        leads[index].email = updatedEmail.trim();
        leads[index].company = updatedCompany.trim();
        leads[index].status = cleanStatus;

        saveLeads(leads);
        renderSavedLeads();

        alert("Lead updated successfully!");
    }


    // =====================================
    // DELETE LEAD
    // =====================================

    function deleteLead(leadId) {

        const confirmed = confirm(
            "Are you sure you want to delete this lead?"
        );

        if (!confirmed) return;

        const leads = getSavedLeads();

        const updatedLeads = leads.filter(
            lead => String(lead.id) !== String(leadId)
        );

        saveLeads(updatedLeads);
        renderSavedLeads();

        alert("Lead deleted successfully!");
    }


    // =====================================
    // LEAD MODAL
    // =====================================

    if (addLeadBtn && leadModal) {

        addLeadBtn.addEventListener("click", () => {
            leadModal.classList.add("active");
        });
    }

    function closeModal() {

        if (leadModal) {
            leadModal.classList.remove("active");
        }
    }

    if (closeLeadModal) {
        closeLeadModal.addEventListener("click", closeModal);
    }

    if (cancelLead) {
        cancelLead.addEventListener("click", closeModal);
    }

    if (leadModal) {

        leadModal.addEventListener("click", event => {

            if (event.target === leadModal) {
                closeModal();
            }
        });
    }


    // =====================================
    // SAVE NEW LEAD
    // =====================================

    if (leadForm) {

        leadForm.addEventListener("submit", event => {

            event.preventDefault();

            const lead = {
                id: Date.now(),
                name: document.getElementById("leadName").value.trim(),
                email: document.getElementById("leadEmail").value.trim(),
                phone: document.getElementById("leadPhone").value.trim(),
                company: document.getElementById("leadCompany").value.trim(),
                source: document.getElementById("leadSource").value,
                status: document.getElementById("leadStatus").value
            };

            if (!lead.name || !lead.email) {
                alert("Please enter name and email.");
                return;
            }

            const leads = getSavedLeads();

            leads.push(lead);

            saveLeads(leads);
            renderSavedLeads();

            leadForm.reset();
            closeModal();

            alert("Lead saved successfully!");
        });
    }


    // =====================================
    // INITIAL LOAD
    // =====================================

    renderSavedLeads();

    if (window.lucide) {
        window.lucide.createIcons();
    }

});
