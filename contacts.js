
document.addEventListener("DOMContentLoaded", () => {

    // HTML Elements
    const tableBody = document.getElementById("contactsTableBody");
    const emptyState = document.getElementById("emptyContacts");

    const addContactBtn = document.getElementById("addContactBtn");
    const contactModal = document.getElementById("contactModal");
    const contactForm = document.getElementById("contactForm");
    const cancelContact = document.getElementById("cancelContact");
    const modalTitle = document.getElementById("contactModalTitle");

    const contactSearch = document.getElementById("contactSearch");
    const companyFilter = document.getElementById("companyFilter");

    // Form Fields
    const contactName = document.getElementById("contactName");
    const contactEmail = document.getElementById("contactEmail");
    const contactPhone = document.getElementById("contactPhone");
    const contactCompany = document.getElementById("contactCompany");
    const contactJob = document.getElementById("contactJob");

    // Load Contacts
    let contacts = [];

    try {
        contacts = JSON.parse(localStorage.getItem("dovixContacts")) || [];
        if (!Array.isArray(contacts)) contacts = [];
    } catch (error) {
        console.error("Contacts loading error:", error);
        contacts = [];
    }

    let editingContactId = null;

    // Save Contacts
    function saveContacts() {
        localStorage.setItem("dovixContacts", JSON.stringify(contacts));
    }

    // Update Summary
    function updateSummary() {
        document.getElementById("totalContacts").textContent = contacts.length;

        document.getElementById("emailContacts").textContent =
            contacts.filter(contact => contact.email).length;

        document.getElementById("phoneContacts").textContent =
            contacts.filter(contact => contact.phone).length;
    }

    // Create Table Cell
    function createCell(value) {
        const cell = document.createElement("td");
        cell.textContent = value || "-";
        return cell;
    }

    // Update Company Filter
    function updateCompanyFilter() {
        const selectedCompany = companyFilter.value;

        const companies = [
            ...new Set(
                contacts
                    .map(contact => contact.company)
                    .filter(company => company && company.trim())
            )
        ].sort();

        companyFilter.innerHTML = '<option value="">All Companies</option>';

        companies.forEach(company => {
            const option = document.createElement("option");
            option.value = company;
            option.textContent = company;
            companyFilter.appendChild(option);
        });

        companyFilter.value = companies.includes(selectedCompany)
            ? selectedCompany
            : "";
    }

    // Render Contacts
    function renderContacts() {

        tableBody.innerHTML = "";

        const searchText = contactSearch.value.toLowerCase().trim();
        const selectedCompany = companyFilter.value;

        const filteredContacts = contacts.filter(contact => {

            const searchableText = [
                contact.name,
                contact.email,
                contact.phone,
                contact.company,
                contact.job
            ].join(" ").toLowerCase();

            const matchesSearch = searchableText.includes(searchText);

            const matchesCompany =
                !selectedCompany || contact.company === selectedCompany;

            return matchesSearch && matchesCompany;
        });

        emptyState.style.display =
            filteredContacts.length === 0 ? "block" : "none";

        filteredContacts.forEach(contact => {

            const row = document.createElement("tr");

            // Contact Name
            const nameCell = document.createElement("td");

            const avatar = document.createElement("span");
            avatar.className = "contact-avatar";
            avatar.textContent = (contact.name || "C").charAt(0).toUpperCase();

            const name = document.createElement("span");
            name.className = "contact-name";
            name.textContent = contact.name || "-";

            nameCell.append(avatar, name);
            row.appendChild(nameCell);

            row.appendChild(createCell(contact.email));
            row.appendChild(createCell(contact.phone));
            row.appendChild(createCell(contact.company));
            row.appendChild(createCell(contact.job));

            // Actions
            const actionsCell = document.createElement("td");

            const editButton = document.createElement("button");
            editButton.type = "button";
            editButton.className = "action-btn";
            editButton.textContent = "Edit";

            editButton.addEventListener("click", () => {
                editContact(contact.id);
            });

            const deleteButton = document.createElement("button");
            deleteButton.type = "button";
            deleteButton.className = "action-btn delete-btn";
            deleteButton.textContent = "Delete";

            deleteButton.addEventListener("click", () => {
                deleteContact(contact.id);
            });

            actionsCell.append(editButton, deleteButton);
            row.appendChild(actionsCell);

            tableBody.appendChild(row);
        });

        updateSummary();
        updateCompanyFilter();
    }

    // Open Add Contact Modal
    addContactBtn.addEventListener("click", () => {

        editingContactId = null;
        contactForm.reset();

        modalTitle.textContent = "Add New Contact";
        contactModal.classList.add("show");
    });

    // Close Modal
    function closeModal() {
        contactModal.classList.remove("show");
        contactForm.reset();
        editingContactId = null;
    }

    cancelContact.addEventListener("click", closeModal);

    // Add or Update Contact
    contactForm.addEventListener("submit", event => {

        event.preventDefault();

        const contactData = {
            name: contactName.value.trim(),
            email: contactEmail.value.trim(),
            phone: contactPhone.value.trim(),
            company: contactCompany.value.trim(),
            job: contactJob.value.trim()
        };

        if (editingContactId !== null) {

            contacts = contacts.map(contact => {

                if (String(contact.id) === String(editingContactId)) {
                    return { ...contact, ...contactData };
                }

                return contact;
            });

            alert("Contact updated successfully!");

        } else {

            contactData.id = Date.now();
            contacts.push(contactData);

            alert("Contact added successfully!");
        }

        saveContacts();
        closeModal();
        renderContacts();
    });

    // Edit Contact
    function editContact(id) {

        const contact = contacts.find(
            item => String(item.id) === String(id)
        );

        if (!contact) return;

        editingContactId = id;

        contactName.value = contact.name || "";
        contactEmail.value = contact.email || "";
        contactPhone.value = contact.phone || "";
        contactCompany.value = contact.company || "";
        contactJob.value = contact.job || "";

        modalTitle.textContent = "Edit Contact";
        contactModal.classList.add("show");
    }

    // Delete Contact
    function deleteContact(id) {

        const confirmDelete = confirm(
            "Are you sure you want to delete this contact?"
        );

        if (!confirmDelete) return;

        contacts = contacts.filter(
            contact => String(contact.id) !== String(id)
        );

        saveContacts();
        renderContacts();

        alert("Contact deleted successfully!");
    }

    // Search and Company Filter
    contactSearch.addEventListener("input", renderContacts);
    companyFilter.addEventListener("change", renderContacts);

    // Initial Render
    renderContacts();

    if (window.lucide) {
        lucide.createIcons();
    }

});
