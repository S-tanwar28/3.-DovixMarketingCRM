
document.addEventListener("DOMContentLoaded", () => {

    // Elements
    const profileForm = document.getElementById("profileForm");
    const fullName = document.getElementById("fullName");
    const email = document.getElementById("email");
    const phone = document.getElementById("phone");

    const profileDisplayName = document.getElementById("profileDisplayName");
    const profileDisplayEmail = document.getElementById("profileDisplayEmail");
    const profileAvatar = document.getElementById("profileAvatar");

    const savePreferences = document.getElementById("savePreferences");

    const emailNotifications = document.getElementById("emailNotifications");
    const taskNotifications = document.getElementById("taskNotifications");
    const campaignNotifications = document.getElementById("campaignNotifications");

    const passwordInfoBtn = document.getElementById("passwordInfoBtn");

    // Load Profile
    function loadProfile() {
        const profile = JSON.parse(localStorage.getItem("dovixProfile")) || {
            name: "Admin User",
            email: "admin@dovixcrm.com",
            phone: ""
        };

        fullName.value = profile.name;
        email.value = profile.email;
        phone.value = profile.phone || "";

        updateProfileDisplay(profile);
    }

    // Update Profile Display
    function updateProfileDisplay(profile) {
        profileDisplayName.textContent = profile.name;
        profileDisplayEmail.textContent = profile.email;

        profileAvatar.textContent = profile.name
            ? profile.name.charAt(0).toUpperCase()
            : "A";
    }

    // Save Profile
    profileForm.addEventListener("submit", (e) => {
        e.preventDefault();

        const profile = {
            name: fullName.value.trim(),
            email: email.value.trim(),
            phone: phone.value.trim()
        };

        if (!profile.name || !profile.email) {
            alert("Please enter your name and email.");
            return;
        }

        localStorage.setItem("dovixProfile", JSON.stringify(profile));

        updateProfileDisplay(profile);

        alert("Profile updated successfully!");
    });

    // Load Notification Preferences
    function loadPreferences() {
        const preferences = JSON.parse(
            localStorage.getItem("dovixPreferences")
        ) || {
            email: true,
            tasks: true,
            campaigns: true
        };

        emailNotifications.checked = preferences.email;
        taskNotifications.checked = preferences.tasks;
        campaignNotifications.checked = preferences.campaigns;
    }

    // Save Notification Preferences
    savePreferences.addEventListener("click", () => {

        const preferences = {
            email: emailNotifications.checked,
            tasks: taskNotifications.checked,
            campaigns: campaignNotifications.checked
        };

        localStorage.setItem(
            "dovixPreferences",
            JSON.stringify(preferences)
        );

        alert("Notification preferences saved successfully!");
    });

    // Password Information
    passwordInfoBtn.addEventListener("click", () => {
        alert(
            "Password management will be available after Django backend authentication is connected."
        );
    });

    // Mobile Sidebar
    const menuToggle = document.getElementById("menuToggle");
    const sidebar = document.getElementById("sidebar");

    if (menuToggle && sidebar) {
        menuToggle.addEventListener("click", () => {
            sidebar.classList.toggle("open");
        });
    }

    // Initialize
    loadProfile();
    loadPreferences();

});
