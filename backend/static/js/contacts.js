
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

    // Django API
    const API_URL = "/api/contacts/";

    let contacts = [];
    let editingContactId = null;

    // Load Contacts from Django
    async function loadContacts() {
        try {
            const response = await fetch(API_URL);

            if (!response.ok) {
                throw new Error("Contacts load nahi ho paaye.");
            }

            const data = await response.json();
            contacts = Array.isArray(data) ? data : (data.results || []);

            renderContacts();

        } catch (error) {
            console.error("Contacts API Error:", error);
            alert("Contacts load karne mein problem aayi. Server aur API check karo.");
        }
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

    // Add or Update Contact using Django API
    contactForm.addEventListener("submit", async event => {
        event.preventDefault();

        const contactData = {
            name: contactName.value.trim(),
            email: contactEmail.value.trim() || null,
            phone: contactPhone.value.trim() || null,
            company: contactCompany.value.trim() || null,
            job: contactJob.value.trim() || null
        };

        try {
            let response;

            if (editingContactId !== null) {
                response = await fetch(
                    `${API_URL}${editingContactId}/`,
                    {
                        method: "PATCH",
                        headers: {
                            "Content-Type": "application/json"
                        },
                        body: JSON.stringify(contactData)
                    }
                );
            } else {
                response = await fetch(API_URL, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(contactData)
                });
            }

            if (!response.ok) {
                const errorData = await response.json();
                console.error("API Error:", errorData);
                throw new Error("Contact save nahi ho paaya.");
            }

            alert(
                editingContactId !== null
                    ? "Contact updated successfully!"
                    : "Contact added successfully!"
            );

            closeModal();
            await loadContacts();

        } catch (error) {
            console.error("Contact Save Error:", error);
            alert(error.message || "Contact save karne mein problem aayi.");
        }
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

    // Delete Contact using Django API
    async function deleteContact(id) {
        const confirmDelete = confirm(
            "Are you sure you want to delete this contact?"
        );

        if (!confirmDelete) return;

        try {
            const response = await fetch(`${API_URL}${id}/`, {
                method: "DELETE"
            });

            if (!response.ok) {
                throw new Error("Contact delete nahi ho paaya.");
            }

            alert("Contact deleted successfully!");
            await loadContacts();

        } catch (error) {
            console.error("Contact Delete Error:", error);
            alert(error.message || "Contact delete karne mein problem aayi.");
        }
    }

    // Search and Company Filter
    contactSearch.addEventListener("input", renderContacts);
    companyFilter.addEventListener("change", renderContacts);

    // Initial Load
    loadContacts();

    if (window.lucide) {
        lucide.createIcons();
    }

});
