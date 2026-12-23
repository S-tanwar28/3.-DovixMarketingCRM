
// MOBILE NAVIGATION

const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");

menuToggle.addEventListener("click", () => {
    navLinks.classList.toggle("show");
});

// CLOSE MENU AFTER CLICK

document.querySelectorAll(".nav-links a").forEach(link => {
    link.addEventListener("click", () => {
        navLinks.classList.remove("show");
    });
});

// FEATURE TABS

const featureData = {
    capture: {
        title: "Get More Leads In The Door",
        description: "Attract the right people, turn interest into leads and keep your business pipeline full.",
        visual: "Lead Generation",
        list: [
            "CRM & Contact Management",
            "AI Voice Calls",
            "Websites & Landing Pages",
            "Forms, Surveys & Quizzes",
            "Social Media Planner"
        ]
    },

    nurture: {
        title: "Build Strong Customer Relationships",
        description: "Keep your audience engaged with personalized communication and automated follow-ups.",
        visual: "Customer Engagement",
        list: [
            "Email Marketing",
            "SMS Campaigns",
            "Conversation AI",
            "Automated Follow-ups",
            "Customer Segmentation"
        ]
    },

    close: {
        title: "Turn More Leads Into Customers",
        description: "Manage your sales pipeline and convert opportunities into successful deals.",
        visual: "Sales Management",
        list: [
            "Sales Pipeline",
            "Appointment Booking",
            "Payment Collection",
            "Sales Automation",
            "Opportunity Tracking"
        ]
    },

    evangelize: {
        title: "Turn Customers Into Brand Advocates",
        description: "Build customer trust and encourage happy customers to share their experiences.",
        visual: "Reputation Management",
        list: [
            "Review Management",
            "Customer Feedback",
            "Reputation Monitoring",
            "Review Requests",
            "Customer Surveys"
        ]
    },

    reactivate: {
        title: "Bring Old Customers Back",
        description: "Reconnect with inactive leads and existing customers through smart campaigns.",
        visual: "Customer Reactivation",
        list: [
            "Reactivation Campaigns",
            "Automated Messages",
            "Lead Follow-ups",
            "Customer Retention",
            "Campaign Analytics"
        ]
    }
};

const tabs = document.querySelectorAll(".tab");

tabs.forEach(tab => {
    tab.addEventListener("click", () => {

        tabs.forEach(item => item.classList.remove("active"));
        tab.classList.add("active");

        const selected = featureData[tab.dataset.tab];

        document.getElementById("featureTitle").textContent = selected.title;
        document.getElementById("featureDescription").textContent = selected.description;
        document.getElementById("featureVisualTitle").textContent = selected.visual;

        const list = document.getElementById("featureList");
        list.innerHTML = "";

        selected.list.forEach(item => {
            const li = document.createElement("li");
            li.textContent = item;
            list.appendChild(li);
        });

    });
});

console.log("DovixMarketingCRM Homepage Loaded Successfully!");
