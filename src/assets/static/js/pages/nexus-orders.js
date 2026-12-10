// NexusHub Orders page — Yash Chaudhary (23B3033)
(function () {
    "use strict";
    const esc = window.NexusUtils.esc;
    let ALL = [];

    document.addEventListener("DOMContentLoaded", async () => {
        const data = await window.NexusData;
        ALL = data.recentOrders || [];
        renderStats(ALL);
        render(ALL);
        wireFilter();
    });

    function wireFilter() {
        document.querySelectorAll("#order-status-filter button").forEach(btn => {
            btn.addEventListener("click", () => {
                document.querySelectorAll("#order-status-filter button").forEach(b => {
                    b.classList.remove("btn-nexus");
                    b.classList.add("btn-outline-secondary");
                });
                btn.classList.add("btn-nexus");
                btn.classList.remove("btn-outline-secondary");
                const s = btn.dataset.status;
                render(s === "all" ? ALL : ALL.filter(o => o.status === s));
            });
        });
    }

    function renderStats(rows) {
        const total = rows.length;
        const completed = rows.filter(r => r.status === "Completed").length;
        const processing = rows.filter(r => r.status === "Processing").length;
        const sum = rows.reduce((s, r) =>
            s + parseFloat(r.amount.replace(/[$,]/g, "") || 0), 0);

        const kpis = [
            { label: "Total Orders", value: total.toLocaleString(), icon: "bag-check-fill", color: "primary" },
            { label: "Completed", value: completed.toLocaleString(), icon: "check-circle-fill", color: "success" },
            { label: "Processing", value: processing.toLocaleString(), icon: "clock-fill", color: "warning" },
            { label: "Gross Volume", value: window.NexusUtils.currency(sum), icon: "cash-stack", color: "info" }
        ];

        document.getElementById("orders-stats").innerHTML = kpis.map(k => `
            <div class="col-6 col-lg-3 col-md-6">
                <div class="card nexus-stat-card">
                    <div class="card-body px-4 py-4">
                        <div class="d-flex justify-content-between align-items-start mb-3">
                            <span class="nexus-stat-icon icon-${esc(k.color)}"><i class="bi bi-${esc(k.icon)}"></i></span>
                        </div>
                        <div class="nexus-stat-label">${esc(k.label)}</div>
                        <div class="nexus-stat-value">${esc(k.value)}</div>
                    </div>
                </div>
            </div>
        `).join("");
    }

    function render(rows) {
        const tbody = document.getElementById("orders-body");
        if (!rows.length) {
            tbody.innerHTML = `<tr><td colspan="6" class="text-center text-muted py-5">No orders in this view.</td></tr>`;
            return;
        }
        tbody.innerHTML = rows.map(o => `
            <tr>
                <td><span class="fw-bold">${esc(o.id)}</span></td>
                <td>${esc(o.customer)}</td>
                <td class="text-muted">${esc(o.product)}</td>
                <td class="text-muted">${esc(o.date)}</td>
                <td class="fw-semibold">${esc(o.amount)}</td>
                <td><span class="nexus-pill pill-${esc(o.statusColor)}">${esc(o.status)}</span></td>
            </tr>
        `).join("");
    }
})();
