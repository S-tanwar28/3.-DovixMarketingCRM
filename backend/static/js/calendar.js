
document.addEventListener("DOMContentLoaded", async function () {

    const API_URL = "/api/calendar/events/";

    const calendarDays = document.getElementById("calendarDays");
    const monthYear = document.getElementById("calendarMonthYear");
    const upcomingEvents = document.getElementById("upcomingEvents");

    const eventModal = document.getElementById("eventModal");
    const eventForm = document.getElementById("eventForm");

    const addEventBtn = document.getElementById("addEventBtn");
    const closeEventModal = document.getElementById("closeEventModal");
    const cancelEvent = document.getElementById("cancelEvent");

    const eventTitle = document.getElementById("eventTitle");
    const eventDate = document.getElementById("eventDate");
    const eventTime = document.getElementById("eventTime");
    const eventType = document.getElementById("eventType");
    const eventDescription = document.getElementById("eventDescription");

    const menuToggle = document.getElementById("menuToggle");
    const sidebar = document.getElementById("sidebar");

    let events = [];
    let currentDate = new Date();
    let selectedDate = null;
    let editingId = null;

    // =====================================
    // 1. CSRF HELPER
    // =====================================

    function getCookie(name) {
        const cookies = document.cookie.split(";");

        for (let cookie of cookies) {
            cookie = cookie.trim();

            if (cookie.startsWith(name + "=")) {
                return decodeURIComponent(cookie.substring(name.length + 1));
            }
        }

        return "";
    }

    // =====================================
    // 2. API HELPER
    // =====================================

    async function apiRequest(url, method = "GET", data = null) {

        const headers = {
            "Content-Type": "application/json"
        };

        const csrfToken = getCookie("csrftoken");

        if (csrfToken) {
            headers["X-CSRFToken"] = csrfToken;
        }

        const options = {
            method: method,
            headers: headers,
            credentials: "same-origin"
        };

        if (data !== null) {
            options.body = JSON.stringify(data);
        }

        const response = await fetch(url, options);

        if (!response.ok) {
            const errorText = await response.text();
            console.error("Calendar API Error:", errorText);
            throw new Error("Request failed: " + response.status);
        }

        if (response.status === 204) {
            return null;
        }

        return response.json();
    }

    // =====================================
    // 3. LOAD EVENTS FROM DATABASE
    // =====================================

    async function loadEvents() {
        try {
            const data = await apiRequest(API_URL);

            events = Array.isArray(data)
                ? data
                : (data.results || []);

            renderCalendar();
            renderUpcomingEvents();

        } catch (error) {
            console.error("Events loading failed:", error);
            alert("Calendar events load nahi ho paye. Please check API.");
        }
    }

    // =====================================
    // 4. HELPER FUNCTIONS
    // =====================================

    function dateKey(date) {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const day = String(date.getDate()).padStart(2, "0");

        return `${year}-${month}-${day}`;
    }

    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        })[char]);
    }

    function formatTime(time) {
        return String(time || "").slice(0, 5);
    }

    function getTypeClass(type) {
        return String(type || "other")
            .toLowerCase()
            .replace(/[^a-z0-9-]/g, "-");
    }

    // =====================================
    // 5. MODAL
    // =====================================

    function openModal(event = null) {

        eventForm.reset();

        editingId = event ? event.id : null;

        document.getElementById("eventModalTitle").textContent =
            event ? "Edit Event" : "Add New Event";

        if (event) {
            eventTitle.value = event.title;
            eventDate.value = event.date;
            eventTime.value = formatTime(event.time);
            eventType.value = event.type;
            eventDescription.value = event.description || "";
        } else {
            eventDate.value = selectedDate || dateKey(new Date());
        }

        eventModal.classList.add("active");
    }

    function closeModal() {
        eventModal.classList.remove("active");
        eventForm.reset();
        editingId = null;
    }

    addEventBtn.addEventListener("click", () => openModal());

    closeEventModal.addEventListener("click", closeModal);
    cancelEvent.addEventListener("click", closeModal);

    eventModal.addEventListener("click", function (event) {
        if (event.target === eventModal) {
            closeModal();
        }
    });

    // =====================================
    // 6. ADD / EDIT EVENT
    // =====================================

    eventForm.addEventListener("submit", async function (event) {

        event.preventDefault();

        const eventData = {
            title: eventTitle.value.trim(),
            date: eventDate.value,
            time: eventTime.value,
            type: eventType.value,
            description: eventDescription.value.trim()
        };

        if (
            !eventData.title ||
            !eventData.date ||
            !eventData.time ||
            !eventData.type
        ) {
            alert("Please fill all required fields.");
            return;
        }

        const submitButton = eventForm.querySelector('[type="submit"]');

        submitButton.disabled = true;

        try {

            if (editingId !== null) {

                await apiRequest(
                    API_URL + editingId + "/",
                    "PATCH",
                    eventData
                );

            } else {

                await apiRequest(
                    API_URL,
                    "POST",
                    eventData
                );

            }

            await loadEvents();
            closeModal();

        } catch (error) {
            console.error("Event save failed:", error);
            alert("Event save nahi hua. Please check server/API.");
        } finally {
            submitButton.disabled = false;
        }
    });

    // =====================================
    // 7. DELETE EVENT
    // =====================================

    async function deleteEvent(id) {

        if (!confirm("Are you sure you want to delete this event?")) {
            return;
        }

        try {

            await apiRequest(
                API_URL + id + "/",
                "DELETE"
            );

            await loadEvents();

        } catch (error) {
            console.error("Event delete failed:", error);
            alert("Event delete nahi hua. Please try again.");
        }
    }

    // =====================================
    // 8. RENDER CALENDAR
    // =====================================

    function renderCalendar() {

        const year = currentDate.getFullYear();
        const month = currentDate.getMonth();

        monthYear.textContent = currentDate.toLocaleDateString("en-US", {
            month: "long",
            year: "numeric"
        });

        calendarDays.innerHTML = "";

        const firstDay = new Date(year, month, 1).getDay();
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        const previousMonthDays = new Date(year, month, 0).getDate();

        const today = dateKey(new Date());

        for (let i = 0; i < 42; i++) {

            let day;
            let cellDate;
            let otherMonth = false;

            if (i < firstDay) {
                day = previousMonthDays - firstDay + i + 1;
                cellDate = new Date(year, month - 1, day);
                otherMonth = true;

            } else if (i >= firstDay + daysInMonth) {
                day = i - firstDay - daysInMonth + 1;
                cellDate = new Date(year, month + 1, day);
                otherMonth = true;

            } else {
                day = i - firstDay + 1;
                cellDate = new Date(year, month, day);
            }

            const key = dateKey(cellDate);

            const dayElement = document.createElement("div");
            dayElement.className = "calendar-day";

            if (otherMonth) dayElement.classList.add("other-month");
            if (key === today) dayElement.classList.add("today");
            if (key === selectedDate) dayElement.classList.add("selected");

            const number = document.createElement("div");
            number.className = "day-number";
            number.textContent = day;

            dayElement.appendChild(number);

            const dayEvents = events
                .filter(item => item.date === key)
                .sort((a, b) =>
                    formatTime(a.time).localeCompare(formatTime(b.time))
                );

            dayEvents.slice(0, 2).forEach(function (item) {

                const dot = document.createElement("div");

                dot.className =
                    "calendar-event-dot " + getTypeClass(item.type);

                dot.textContent = item.title;
                dot.title = `${item.title} - ${formatTime(item.time)}`;

                dayElement.appendChild(dot);
            });

            if (dayEvents.length > 2) {

                const more = document.createElement("div");

                more.className = "more-events";
                more.textContent = `+${dayEvents.length - 2} more`;

                dayElement.appendChild(more);
            }

            dayElement.addEventListener("click", function () {
                selectedDate = key;
                renderCalendar();
                renderUpcomingEvents();
            });

            calendarDays.appendChild(dayElement);
        }
    }

    // =====================================
    // 9. UPCOMING EVENTS
    // =====================================

    function renderUpcomingEvents() {

        const today = dateKey(new Date());

        const filteredEvents = events
            .filter(item => item.date >= today)
            .sort((a, b) =>
                (a.date + formatTime(a.time)).localeCompare(
                    b.date + formatTime(b.time)
                )
            )
            .slice(0, 10);

        upcomingEvents.innerHTML = "";

        if (filteredEvents.length === 0) {

            upcomingEvents.innerHTML = `
                <div class="empty-events">
                    <i data-lucide="calendar-check"></i>
                    <p>No upcoming events</p>
                    <span>Add an event to get started.</span>
                </div>
            `;

        } else {

            filteredEvents.forEach(function (item) {

                const date = new Date(item.date + "T00:00:00");

                const card = document.createElement("div");
                card.className = "upcoming-event";

                card.innerHTML = `
                    <div class="event-date-box">
                        <strong>${date.getDate()}</strong>
                        <span>${date.toLocaleDateString("en-US", {
                            month: "short"
                        })}</span>
                    </div>

                    <div class="event-details">
                        <h4>${escapeHTML(item.title)}</h4>
                        <p>${escapeHTML(formatTime(item.time))} · ${escapeHTML(item.type)}</p>
                        <span class="event-type-label">${escapeHTML(item.type)}</span>
                    </div>

                    <div class="event-actions">
                        <button type="button" class="edit-event" title="Edit">
                            <i data-lucide="edit-2"></i>
                        </button>

                        <button type="button" class="delete-event" title="Delete">
                            <i data-lucide="trash-2"></i>
                        </button>
                    </div>
                `;

                card.querySelector(".edit-event").addEventListener("click", function () {
                    openModal(item);
                });

                card.querySelector(".delete-event").addEventListener("click", function () {
                    deleteEvent(item.id);
                });

                upcomingEvents.appendChild(card);
            });
        }

        if (window.lucide) {
            lucide.createIcons();
        }
    }

    // =====================================
    // 10. MONTH NAVIGATION
    // =====================================

    document.getElementById("prevMonth").addEventListener("click", function () {
        currentDate.setMonth(currentDate.getMonth() - 1);
        renderCalendar();
    });

    document.getElementById("nextMonth").addEventListener("click", function () {
        currentDate.setMonth(currentDate.getMonth() + 1);
        renderCalendar();
    });

    document.getElementById("todayBtn").addEventListener("click", function () {
        currentDate = new Date();
        selectedDate = dateKey(new Date());

        renderCalendar();
        renderUpcomingEvents();
    });

    // =====================================
    // 11. MOBILE SIDEBAR
    // =====================================

    if (menuToggle && sidebar) {

        menuToggle.addEventListener("click", function (event) {
            event.stopPropagation();
            sidebar.classList.toggle("open");
        });

        document.addEventListener("click", function (event) {

            if (
                sidebar.classList.contains("open") &&
                !sidebar.contains(event.target) &&
                !menuToggle.contains(event.target)
            ) {
                sidebar.classList.remove("open");
            }
        });

        sidebar.querySelectorAll(".nav-link").forEach(function (link) {
            link.addEventListener("click", function () {
                sidebar.classList.remove("open");
            });
        });
    }

    // =====================================
    // 12. INITIAL LOAD
    // =====================================

    if (window.lucide) {
        lucide.createIcons();
    }

    await loadEvents();

    console.log("Dovix Calendar connected to Django API.");

});
