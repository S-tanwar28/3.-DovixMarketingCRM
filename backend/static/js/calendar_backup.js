
document.addEventListener("DOMContentLoaded", () => {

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

    // Sidebar
    if (menuToggle && sidebar) {
        menuToggle.addEventListener("click", () => {
            sidebar.classList.toggle("open");
        });
    }

    // Storage
    let events = JSON.parse(localStorage.getItem("dovixEvents")) || [];
    let currentDate = new Date();
    let selectedDate = null;
    let editingId = null;

    function saveEvents() {
        localStorage.setItem("dovixEvents", JSON.stringify(events));
    }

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

    // Modal
    function openModal(event = null) {
        eventForm.reset();
        editingId = event ? event.id : null;

        document.getElementById("eventModalTitle").textContent =
            event ? "Edit Event" : "Add New Event";

        if (event) {
            eventTitle.value = event.title;
            eventDate.value = event.date;
            eventTime.value = event.time;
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

    eventModal.addEventListener("click", event => {
        if (event.target === eventModal) {
            closeModal();
        }
    });

    // Add / Edit Event
    eventForm.addEventListener("submit", event => {
        event.preventDefault();

        const title = eventTitle.value.trim();
        const date = eventDate.value;
        const time = eventTime.value;
        const type = eventType.value;
        const description = eventDescription.value.trim();

        if (!title || !date || !time || !type) {
            alert("Please fill all required fields.");
            return;
        }

        const eventData = {
            id: editingId || Date.now().toString(),
            title,
            date,
            time,
            type,
            description
        };

        if (editingId) {
            events = events.map(item =>
                item.id === editingId ? eventData : item
            );
        } else {
            events.push(eventData);
        }

        saveEvents();
        renderCalendar();
        renderUpcomingEvents();
        closeModal();
    });

    // Delete Event
    function deleteEvent(id) {
        if (!confirm("Are you sure you want to delete this event?")) {
            return;
        }

        events = events.filter(item => item.id !== id);
        saveEvents();
        renderCalendar();
        renderUpcomingEvents();
    }

    // Calendar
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
                .sort((a, b) => a.time.localeCompare(b.time));

            dayEvents.slice(0, 2).forEach(item => {
                const dot = document.createElement("div");
                dot.className = "calendar-event-dot " + item.type;
                dot.textContent = item.title;
                dot.title = `${item.title} - ${item.time}`;
                dayElement.appendChild(dot);
            });

            if (dayEvents.length > 2) {
                const more = document.createElement("div");
                more.className = "more-events";
                more.textContent = `+${dayEvents.length - 2} more`;
                dayElement.appendChild(more);
            }

            dayElement.addEventListener("click", () => {
                selectedDate = key;
                renderCalendar();
                renderUpcomingEvents();
            });

            calendarDays.appendChild(dayElement);
        }
    }

    // Upcoming Events
    function renderUpcomingEvents() {
        const today = dateKey(new Date());

        const filteredEvents = events
            .filter(item => item.date >= today)
            .sort((a, b) =>
                (a.date + a.time).localeCompare(b.date + b.time)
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
            filteredEvents.forEach(item => {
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
                        <p>${escapeHTML(item.time)} · ${escapeHTML(item.type)}</p>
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

                card.querySelector(".edit-event").addEventListener("click", () => {
                    openModal(item);
                });

                card.querySelector(".delete-event").addEventListener("click", () => {
                    deleteEvent(item.id);
                });

                upcomingEvents.appendChild(card);
            });
        }

        if (window.lucide) {
            lucide.createIcons();
        }
    }

    // Month Navigation
    document.getElementById("prevMonth").addEventListener("click", () => {
        currentDate.setMonth(currentDate.getMonth() - 1);
        renderCalendar();
    });

    document.getElementById("nextMonth").addEventListener("click", () => {
        currentDate.setMonth(currentDate.getMonth() + 1);
        renderCalendar();
    });

    document.getElementById("todayBtn").addEventListener("click", () => {
        currentDate = new Date();
        selectedDate = dateKey(new Date());
        renderCalendar();
        renderUpcomingEvents();
    });

    // Initial Load
    renderCalendar();
    renderUpcomingEvents();

    if (window.lucide) {
        lucide.createIcons();
    }

});
