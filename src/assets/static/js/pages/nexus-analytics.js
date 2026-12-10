// NexusHub Analytics page renderer — Yash Chaudhary (23B3033)
(function () {
    "use strict";
    const esc = window.NexusUtils.esc;
    const currency = window.NexusUtils.currency;

    document.addEventListener("DOMContentLoaded", async () => {
        const data = await window.NexusData;
        drawWeeklyVisits(data.performanceMetrics?.weeklyVisits || {});
        drawDeviceChart(data.performanceMetrics?.deviceBreakdown || []);
        drawRevenue(data.revenueChart || {});
        drawTraffic(data.trafficSources || []);
        drawRegion(data.regionChart || {});
    });

    function drawWeeklyVisits(w) {
        if (!window.ApexCharts) return;
        new ApexCharts(document.getElementById("chart-weekly-visits"), {
            chart: { type: "bar", height: 320, toolbar: { show: false }, fontFamily: "Nunito" },
            series: [{ name: "Visits", data: w.data || [] }],
            colors: ["#7c3aed"],
            plotOptions: { bar: { borderRadius: 8, columnWidth: "40%" } },
            xaxis: { categories: w.days || [] },
            dataLabels: { enabled: false },
            grid: { borderColor: "#eef1f8", strokeDashArray: 4 }
        }).render();
    }

    function drawDeviceChart(dev) {
        if (!window.ApexCharts) return;
        new ApexCharts(document.getElementById("chart-device-analytics"), {
            chart: { type: "donut", height: 320, fontFamily: "Nunito" },
            series: dev.map(d => d.percentage),
            labels: dev.map(d => d.device),
            colors: ["#7c3aed", "#06b6d4", "#f59e0b"],
            legend: { position: "bottom" },
            dataLabels: { enabled: true, formatter: v => v.toFixed(0) + "%" },
            plotOptions: { pie: { donut: { size: "65%" } } }
        }).render();
    }

    function drawRevenue(rc) {
        if (!window.ApexCharts) return;
        new ApexCharts(document.getElementById("chart-revenue-analytics"), {
            chart: { type: "line", height: 340, toolbar: { show: false }, fontFamily: "Nunito" },
            series: rc.series || [],
            colors: ["#7c3aed", "#06b6d4"],
            stroke: { curve: "smooth", width: [4, 3], dashArray: [0, 5] },
            dataLabels: { enabled: false },
            xaxis: { categories: rc.categories || [] },
            yaxis: { labels: { formatter: v => "$" + (v / 1000).toFixed(0) + "K" } },
            tooltip: { y: { formatter: v => currency(v) } },
            grid: { borderColor: "#eef1f8", strokeDashArray: 4 },
            legend: { position: "top", horizontalAlign: "right" },
            markers: { size: 4 }
        }).render();
    }

    function drawTraffic(sources) {
        const el = document.getElementById("analytics-traffic");
        if (!el) return;
        el.innerHTML = sources.map(s => `
            <div class="mb-4">
                <div class="d-flex justify-content-between mb-1">
                    <span class="fw-semibold">${esc(s.source)}</span>
                    <span class="text-muted">${window.NexusUtils.number(s.visits)} visits</span>
                </div>
                <div class="progress" style="height: 10px;">
                    <div class="progress-bar bg-${esc(s.color)}" style="width: ${s.percentage * 2}%"></div>
                </div>
                <small class="text-muted">${s.percentage}% of total</small>
            </div>
        `).join("");
    }

    function drawRegion(rc) {
        if (!window.ApexCharts) return;
        new ApexCharts(document.getElementById("chart-region-analytics"), {
            chart: { type: "bar", height: 320, toolbar: { show: false }, fontFamily: "Nunito" },
            series: [{ name: "Share %", data: rc.data || [] }],
            colors: ["#06b6d4"],
            plotOptions: { bar: { horizontal: true, borderRadius: 6 } },
            xaxis: { categories: rc.categories || [] },
            dataLabels: { enabled: true, formatter: v => v + "%" },
            grid: { borderColor: "#eef1f8", strokeDashArray: 4 }
        }).render();
    }
})();
