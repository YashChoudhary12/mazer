// NexusHub Customers page — Yash Chaudhary (23B3033)
(function () {
    "use strict";
    const esc = window.NexusUtils.esc;
    let ALL = [];

    document.addEventListener("DOMContentLoaded", async () => {
        const data = await window.NexusData;
        ALL = data.customers || [];
        renderStats(ALL);
        render(ALL);
        wireFilters();
    });

    function wireFilters() {
        const q = document.getElementById("customer-search");
        const s = document.getElementById("customer-filter");
        const refresh = () => {
            const term = (q.value || "").trim().toLowerCase();
            const status = s.value;
            let rows = ALL;
            if (status !== "all") rows = rows.filter(r => r.status === status);
            if (term) rows = rows.filter(r =>
                r.name.toLowerCase().includes(term) ||
                r.email.toLowerCase().includes(term)
            );
            render(rows);
        };
        q && q.addEventListener("input", refresh);
        s && s.addEventListener("change", refresh);
    }

    function statusPill(s) {
        if (s === "Active") return `<span class="nexus-pill pill-success">${s}</span>`;
        if (s === "Trial") return `<span class="nexus-pill pill-info">${s}</span>`;
        return `<span class="nexus-pill pill-warning">${s}</span>`;
    }

    function planPill(p) {
        const map = { Enterprise: "primary", Premium: "info", Pro: "success", Starter: "warning" };
        return `<span class="nexus-pill pill-${map[p] || "primary"}">${esc(p)}</span>`;
    }

    function renderStats(rows) {
        const total = rows.length;
        const active = rows.filter(r => r.status === "Active").length;
        const trial = rows.filter(r => r.status === "Trial").length;
        const totalSpent = rows.reduce((s, r) => s + parseInt(r.spent.replace(/[$,]/g, "") || 0, 10), 0);

        const kpis = [
            { label: "Total Customers", value: total.toLocaleString(), icon: "people-fill", color: "primary" },
            { label: "Active", value: active.toLocaleString(), icon: "check-circle-fill", color: "success" },
            { label: "On Trial", value: trial.toLocaleString(), icon: "hourglass-split", color: "info" },
            { label: "Lifetime Value", value: "$" + totalSpent.toLocaleString(), icon: "cash-coin", color: "warning" }
        ];

        const row = document.getElementById("customer-stats");
        row.innerHTML = kpis.map(k => `
            <div class="col-6 col-lg-3 col-md-6">
                <div class="card nexus-stat-card">
                    <div class="card-body px-4 py-4">
                        <div class="d-flex justify-content-between align-items-start mb-3">
                            <span class="nexus-stat-icon icon-${esc(k.color)}">
                                <i class="bi bi-${esc(k.icon)}"></i>
                            </span>
                        </div>
                        <div class="nexus-stat-label">${esc(k.label)}</div>
                        <div class="nexus-stat-value">${esc(k.value)}</div>
                    </div>
                </div>
            </div>
        `).join("");
    }

    function render(rows) {
        const tbody = document.getElementById("customers-body");
        if (!tbody) return;
        if (!rows.length) {
            tbody.innerHTML = `<tr><td colspan="6" class="text-center text-muted py-5">No customers match.</td></tr>`;
            return;
        }
        tbody.innerHTML = rows.map(c => `
            <tr>
                <td>
                    <div class="d-flex align-items-center">
                        <div class="avatar avatar-md"><img src="${esc(c.avatar)}" alt="${esc(c.name)}"></div>
                        <div class="ms-3">
                            <div class="fw-bold">${esc(c.name)}</div>
                            <small class="text-muted">${esc(c.country)}</small>
                        </div>
                    </div>
                </td>
                <td>${esc(c.email)}</td>
                <td class="text-muted">${esc(c.phone)}</td>
                <td>${planPill(c.plan)}</td>
                <td>${statusPill(c.status)}</td>
                <td class="fw-semibold">${esc(c.spent)}</td>
            </tr>
        `).join("");
    }
})();
