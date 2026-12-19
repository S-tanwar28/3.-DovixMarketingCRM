
document.addEventListener("DOMContentLoaded", function () {

    // =====================================
    // 1. LOAD CRM DATA
    // =====================================

    function getData(key) {
        try {
            const data = JSON.parse(localStorage.getItem(key)) || [];
            return Array.isArray(data) ? data : [];
        } catch (error) {
            console.error("Data loading error:", key, error);
            return [];
        }
    }

    const leads = getData("dovixLeads");
    const contacts = getData("dovixContacts");
    const campaigns = getData("dovixCampaigns");
    const tasks = getData("dovixTasks");


    // =====================================
    // 2. HELPER FUNCTIONS
    // =====================================

    function updateValue(id, value) {
        const element = document.getElementById(id);

        if (element) {
            element.textContent = value;
        }
    }

    function formatCurrency(amount) {
        return "₹" + Number(amount || 0).toLocaleString("en-IN");
    }


    // =====================================
    // 3. LEAD ANALYTICS
    // =====================================

    const convertedLeads = leads.filter(function (lead) {
        const status = String(lead.status || "").toLowerCase();
        return status === "converted" || status === "won";
    }).length;

    const conversionRate = leads.length > 0
        ? ((convertedLeads / leads.length) * 100).toFixed(1)
        : "0";


    // =====================================
    // 4. CAMPAIGN ANALYTICS
    // =====================================

    const activeCampaigns = campaigns.filter(function (campaign) {
        return String(campaign.status || "").toLowerCase() === "active";
    }).length;

    const completedCampaigns = campaigns.filter(function (campaign) {
        return String(campaign.status || "").toLowerCase() === "completed";
    }).length;

    const totalCampaignBudget = campaigns.reduce(function (total, campaign) {
        return total + (Number(campaign.budget) || 0);
    }, 0);


    // =====================================
    // 5. TASK ANALYTICS
    // =====================================

    const completedTasks = tasks.filter(function (task) {
        return String(task.status || "").toLowerCase() === "completed";
    }).length;

    const pendingTasks = tasks.length - completedTasks;


    // =====================================
    // 6. UPDATE STAT CARDS
    // =====================================

    updateValue("analyticsTotalLeads", leads.length);
    updateValue("analyticsTotalContacts", contacts.length);
    updateValue("analyticsActiveCampaigns", activeCampaigns);
    updateValue("analyticsCompletedTasks", completedTasks);

    updateValue("analyticsPendingTasks", pendingTasks);
    updateValue("analyticsCampaignBudget", formatCurrency(totalCampaignBudget));
    updateValue("analyticsConvertedLeads", convertedLeads);
    updateValue("analyticsConversionRate", conversionRate + "%");


    // =====================================
    // 7. LEAD STATUS CHART
    // =====================================

    const leadStatuses = {};

    leads.forEach(function (lead) {
        const status = lead.status || "Unknown";
        leadStatuses[status] = (leadStatuses[status] || 0) + 1;
    });

    const leadLabels = Object.keys(leadStatuses);
    const leadValues = Object.values(leadStatuses);

    const leadCanvas = document.getElementById("leadStatusChart");

    if (leadCanvas && window.Chart) {
        new Chart(leadCanvas, {
            type: "doughnut",

            data: {
                labels: leadLabels.length ? leadLabels : ["No Leads"],

                datasets: [{
                    data: leadValues.length ? leadValues : [1],

                    backgroundColor: [
                        "#6258e8",
                        "#3984dc",
                        "#ed9638",
                        "#25a66a",
                        "#e65b83",
                        "#8b8b9f"
                    ],

                    borderWidth: 0
                }]
            },

            options: {
                responsive: true,
                maintainAspectRatio: false,

                plugins: {
                    legend: {
                        position: "bottom"
                    }
                }
            }
        });
    }


    // =====================================
    // 8. CAMPAIGN STATUS CHART
    // =====================================

    const campaignStatuses = {};

    campaigns.forEach(function (campaign) {
        const status = campaign.status || "Unknown";

        campaignStatuses[status] =
            (campaignStatuses[status] || 0) + 1;
    });

    const campaignLabels = Object.keys(campaignStatuses);
    const campaignValues = Object.values(campaignStatuses);

    const campaignCanvas = document.getElementById("campaignChart");

    if (campaignCanvas && window.Chart) {
        new Chart(campaignCanvas, {
            type: "bar",

            data: {
                labels: campaignLabels.length
                    ? campaignLabels
                    : ["No Campaigns"],

                datasets: [{
                    label: "Campaigns",

                    data: campaignValues.length
                        ? campaignValues
                        : [0],

                    backgroundColor: "#6258e8",
                    borderRadius: 7,
                    barThickness: 40
                }]
            },

            options: {
                responsive: true,
                maintainAspectRatio: false,

                plugins: {
                    legend: {
                        display: false
                    }
                },

                scales: {
                    y: {
                        beginAtZero: true,

                        ticks: {
                            precision: 0
                        }
                    }
                }
            }
        });
    }


    // =====================================
    // 9. EXPORT CSV REPORT
    // =====================================

    const exportButton = document.getElementById("exportReport");

    if (exportButton) {
        exportButton.addEventListener("click", function () {

            const report = [
                ["Dovix CRM - Analytics Report"],
                ["Generated On", new Date().toLocaleString()],
                [],
                ["Metric", "Value"],
                ["Total Leads", leads.length],
                ["Total Contacts", contacts.length],
                ["Active Campaigns", activeCampaigns],
                ["Completed Campaigns", completedCampaigns],
                ["Completed Tasks", completedTasks],
                ["Pending Tasks", pendingTasks],
                ["Converted Leads", convertedLeads],
                ["Conversion Rate", conversionRate + "%"],
                ["Total Campaign Budget", totalCampaignBudget]
            ];

            const csvContent = report.map(function (row) {
                return row.map(function (value) {
                    return '"' + String(value ?? "").replace(/"/g, '""') + '"';
                }).join(",");
            }).join("\n");

            const blob = new Blob([csvContent], {
                type: "text/csv;charset=utf-8;"
            });

            const url = URL.createObjectURL(blob);
            const link = document.createElement("a");

            link.href = url;
            link.download = "Dovix-Analytics-Report.csv";

            document.body.appendChild(link);
            link.click();
            link.remove();

            URL.revokeObjectURL(url);
        });
    }


    // =====================================
    // 10. MOBILE SIDEBAR
    // =====================================

    const menuToggle = document.getElementById("menuToggle");
    const sidebar = document.getElementById("sidebar");

    if (menuToggle && sidebar) {

        // Open and close sidebar
        menuToggle.addEventListener("click", function (event) {
            event.stopPropagation();
            sidebar.classList.toggle("open");
        });

        // Close sidebar when clicking outside
        document.addEventListener("click", function (event) {

            if (
                sidebar.classList.contains("open") &&
                !sidebar.contains(event.target) &&
                !menuToggle.contains(event.target)
            ) {
                sidebar.classList.remove("open");
            }

        });

        // Close sidebar after navigation
        sidebar.querySelectorAll(".nav-link").forEach(function (link) {

            link.addEventListener("click", function () {
                sidebar.classList.remove("open");
            });

        });
    }


    // =====================================
    // 11. INITIALIZE ICONS
    // =====================================

    if (window.lucide) {
        lucide.createIcons();
    }

});
