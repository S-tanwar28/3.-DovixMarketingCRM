
document.addEventListener("DOMContentLoaded", () => {

    const PROFILE_API = "/api/settings/profile/";
    const PREFERENCES_API = "/api/settings/preferences/";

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

    let profileId = null;
    let preferencesId = null;

    function getCookie(name) {
        const cookies = document.cookie.split(";");

        for (let cookie of cookies) {
            cookie = cookie.trim();

            if (cookie.startsWith(name + "=")) {
                return decodeURIComponent(cookie.substring(name.length + 1));
            }
        }

        return null;
    }

    async function apiRequest(url, method = "GET", data = null) {
        const options = {
            method: method,
            headers: {
                "Content-Type": "application/json"
            },
            credentials: "same-origin"
        };

        const csrfToken = getCookie("csrftoken");

        if (csrfToken) {
            options.headers["X-CSRFToken"] = csrfToken;
        }

        if (data !== null) {
            options.body = JSON.stringify(data);
        }

        const response = await fetch(url, options);

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(errorText || "API request failed");
        }

        if (response.status === 204) {
            return null;
        }

        return response.json();
    }

    function updateProfileDisplay(profile) {
        profileDisplayName.textContent = profile.name;
        profileDisplayEmail.textContent = profile.email;

        profileAvatar.textContent = profile.name
            ? profile.name.charAt(0).toUpperCase()
            : "A";
    }

    async function loadProfile() {
        try {
            const profiles = await apiRequest(PROFILE_API);

            if (profiles.length > 0) {
                const profile = profiles[0];

                profileId = profile.id;

                fullName.value = profile.name;
                email.value = profile.email;
                phone.value = profile.phone || "";

                updateProfileDisplay(profile);
            } else {
                fullName.value = "Admin User";
                email.value = "admin@dovixcrm.com";
                phone.value = "";

                updateProfileDisplay({
                    name: fullName.value,
                    email: email.value
                });
            }

        } catch (error) {
            console.error("Profile loading error:", error);
            alert("Unable to load profile. Please refresh the page.");
        }
    }

    profileForm.addEventListener("submit", async (e) => {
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

        try {
            let savedProfile;

            if (profileId) {
                savedProfile = await apiRequest(
                    PROFILE_API + profileId + "/",
                    "PATCH",
                    profile
                );
            } else {
                savedProfile = await apiRequest(
                    PROFILE_API,
                    "POST",
                    profile
                );
            }

            profileId = savedProfile.id;

            updateProfileDisplay(savedProfile);

            alert("Profile updated successfully!");

        } catch (error) {
            console.error("Profile saving error:", error);
            alert("Unable to save profile. Please try again.");
        }
    });

    async function loadPreferences() {
        try {
            const preferences = await apiRequest(PREFERENCES_API);

            if (preferences.length > 0) {
                const data = preferences[0];

                preferencesId = data.id;

                emailNotifications.checked = data.email_notifications;
                taskNotifications.checked = data.task_notifications;
                campaignNotifications.checked = data.campaign_notifications;

            } else {
                emailNotifications.checked = true;
                taskNotifications.checked = true;
                campaignNotifications.checked = true;
            }

        } catch (error) {
            console.error("Preferences loading error:", error);
            alert("Unable to load notification preferences.");
        }
    }

    savePreferences.addEventListener("click", async () => {

        const preferences = {
            email_notifications: emailNotifications.checked,
            task_notifications: taskNotifications.checked,
            campaign_notifications: campaignNotifications.checked
        };

        try {
            let savedPreferences;

            if (preferencesId) {
                savedPreferences = await apiRequest(
                    PREFERENCES_API + preferencesId + "/",
                    "PATCH",
                    preferences
                );
            } else {
                savedPreferences = await apiRequest(
                    PREFERENCES_API,
                    "POST",
                    preferences
                );
            }

            preferencesId = savedPreferences.id;

            alert("Notification preferences saved successfully!");

        } catch (error) {
            console.error("Preferences saving error:", error);
            alert("Unable to save notification preferences.");
        }
    });

    if (passwordInfoBtn) {
        passwordInfoBtn.addEventListener("click", () => {
            alert(
                "Password management will be available after Django backend authentication is connected."
            );
        });
    }

    const menuToggle = document.getElementById("menuToggle");
    const sidebar = document.getElementById("sidebar");

    if (menuToggle && sidebar) {
        menuToggle.addEventListener("click", () => {
            sidebar.classList.toggle("open");
        });
    }

    loadProfile();
    loadPreferences();

});
