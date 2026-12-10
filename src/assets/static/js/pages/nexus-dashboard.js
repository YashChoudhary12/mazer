// =============================================================
// NexusHub — Dashboard renderer
// Yash Chaudhary (23B3033)
//
// Waits on window.NexusData (the shared fetch promise), then renders:
//   - KPI tiles
//   - Revenue line chart
//   - Region donut
//   - Traffic sources bar list
//   - Device breakdown pie
//   - Recent activity feed
//   - Recent orders table
//   - Top products list
// Everything here uses the JSON payload — nothing is hard-coded.
// =============================================================
(function () {
    "use strict";

    const $ = (sel) => document.querySelector(sel);
    const esc = window.NexusUtils.esc;
    const currency = window.NexusUtils.currency;
    const trendPill = window.NexusUtils.trendPill;

    document.addEventListener("DOMContentLoaded", async () => {
        const data = await window.NexusData;

        renderKPIs(data.kpis || []);
        renderRevenueChart(data.revenueChart || {});
        renderRegionChart(data.regionChart || {});
        renderTrafficSources(data.trafficSources || []);
        renderDeviceChart(data.performanceMetrics?.deviceBreakdown || []);
        renderActivity(data.recentActivity || []);
        renderOrders(data.recentOrders || []);
        renderTopProducts(data.topProducts || []);
        updateWelcome(data.user?.name);
    });

    function updateWelcome(name) {
        if (!name) return;
        const el = $("#nexus-welcome");
        if (el) {
            const hour = new Date().getHours();
            const greet = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
            el.textContent = `${greet}, ${name.split(" ")[0]} — here's what's happening today.`;
        }
    }

    function renderKPIs(kpis) {
        const row = $("#kpi-row");
        if (!row) return;
        row.innerHTML = kpis.map((k) => `
            <div class="col-6 col-lg-3 col-md-6">
                <div class="card nexus-stat-card">
                    <div class="card-body px-4 py-4">
                        <div class="d-flex justify-content-between align-items-start mb-3">
                            <span class="nexus-stat-icon icon-${esc(k.color)}">
                                <i class="bi bi-${esc(k.icon)}"></i>
                            </span>
                            ${trendPill(k.change)}
                        </div>
                        <div class="nexus-stat-label">${esc(k.label)}</div>
                        <div class="nexus-stat-value">${esc(k.formatted)}</div>
                    </div>
                </div>
            </div>
        `).join("");
    }

    function renderRevenueChart(rc) {
        if (!document.getElementById("chart-revenue") || !window.ApexCharts) return;
        const options = {
            chart: { type: "area", height: 330, toolbar: { show: false }, fontFamily: "Nunito" },
            series: rc.series || [],
            colors: ["#7c3aed", "#06b6d4"],
            stroke: { curve: "smooth", width: 3 },
            dataLabels: { enabled: false },
            fill: {
                type: "gradient",
                gradient: { shadeIntensity: 1, opacityFrom: 0.35, opacityTo: 0.02, stops: [0, 95, 100] }
            },
            xaxis: { categories: rc.categories || [], labels: { style: { colors: "#7c8db5" } } },
            yaxis: { labels: { formatter: (v) => "$" + (v / 1000).toFixed(0) + "K", style: { colors: "#7c8db5" } } },
            tooltip: { y: { formatter: (v) => currency(v) } },
            grid: { borderColor: "#eef1f8", strokeDashArray: 4 },
            legend: { position: "top", horizontalAlign: "right" }
        };
        new ApexCharts(document.getElementById("chart-revenue"), options).render();
    }

    function renderRegionChart(rc) {
        if (!document.getElementById("chart-region") || !window.ApexCharts) return;
        const options = {
            chart: { type: "donut", height: 320, fontFamily: "Nunito" },
            series: rc.data || [],
            labels: rc.categories || [],
            colors: ["#7c3aed", "#06b6d4", "#10b981", "#f59e0b", "#ef4444", "#64748b"],
            legend: { position: "bottom", fontSize: "13px" },
            dataLabels: { enabled: true, formatter: (v) => v.toFixed(0) + "%" },
            plotOptions: { pie: { donut: { size: "60%" } } }
        };
        new ApexCharts(document.getElementById("chart-region"), options).render();
    }

    function renderTrafficSources(sources) {
        const el = $("#traffic-sources");
        if (!el) return;
        el.innerHTML = sources.map((s) => `
            <div class="mb-3">
                <div class="d-flex justify-content-between mb-1">
                    <span class="fw-semibold">${esc(s.source)}</span>
                    <span class="text-muted">${window.NexusUtils.number(s.visits)} <small>(${s.percentage}%)</small></span>
                </div>
                <div class="progress" style="height: 8px;">
                    <div class="progress-bar bg-${esc(s.color)}" role="progressbar" style="width: ${s.percentage * 2}%"></div>
                </div>
            </div>
        `).join("");
    }

    function renderDeviceChart(dev) {
        if (!document.getElementById("chart-device") || !window.ApexCharts) return;
        const options = {
            chart: { type: "pie", height: 320, fontFamily: "Nunito" },
            series: dev.map((d) => d.percentage),
            labels: dev.map((d) => d.device),
            colors: ["#7c3aed", "#06b6d4", "#f59e0b"],
            legend: { position: "bottom", fontSize: "13px" },
            dataLabels: { enabled: true, formatter: (v) => v.toFixed(0) + "%" }
        };
        new ApexCharts(document.getElementById("chart-device"), options).render();
    }

    function renderActivity(activities) {
        const el = $("#recent-activity");
        if (!el) return;
        el.innerHTML = activities.map((a) => `
            <div class="nexus-activity-item">
                <div class="avatar avatar-md">
                    <img src="${esc(a.avatar)}" alt="${esc(a.user)}">
                </div>
                <div class="flex-grow-1">
                    <div class="nexus-activity-text">
                        <strong>${esc(a.user)}</strong> ${esc(a.action)}
                    </div>
                    <div class="nexus-activity-time">${esc(a.time)}</div>
                </div>
            </div>
        `).join("");
    }

    function renderOrders(orders) {
        const tbody = $("#recent-orders-body");
        if (!tbody) return;
        tbody.innerHTML = orders.slice(0, 6).map((o) => `
            <tr>
                <td><span class="fw-bold">${esc(o.id)}</span></td>
                <td>${esc(o.customer)}</td>
                <td class="text-muted">${esc(o.product)}</td>
                <td class="fw-semibold">${esc(o.amount)}</td>
                <td><span class="nexus-pill pill-${esc(o.statusColor)}">${esc(o.status)}</span></td>
            </tr>
        `).join("");
    }

    function renderTopProducts(products) {
        const el = $("#top-products");
        if (!el) return;
        el.innerHTML = products.map((p) => `
            <div class="nexus-activity-item nexus-product-card">
                <div class="flex-grow-1">
                    <div class="d-flex justify-content-between align-items-start">
                        <div>
                            <div class="fw-bold" style="color:#1e1b4b;">${esc(p.name)}</div>
                            <small class="text-muted">${esc(p.category)} · ${window.NexusUtils.number(p.sales)} sales</small>
                        </div>
                        <div class="text-end">
                            <div class="fw-semibold">${esc(p.revenue)}</div>
                            ${trendPill(p.growth)}
                        </div>
                    </div>
                </div>
            </div>
        `).join("");
    }
})();
