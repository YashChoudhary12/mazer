// =============================================================
// NexusHub — Data Loader
// Yash Chaudhary (23B3033)
//
// A tiny data layer that fetches assets/static/data/data.json once,
// caches the result on window.__NEXUS_DATA__, and exposes a Promise
// (window.NexusData) that every page waits on before rendering.
// Any future switch to a real REST endpoint only needs ENDPOINT changed.
// =============================================================
(function () {
    "use strict";

    const ENDPOINT = "assets/static/data/data.json";

    // Build once, reuse across tab navigation if cached.
    const fetchData = async () => {
        try {
            const res = await fetch(ENDPOINT, { cache: "no-store" });
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            const json = await res.json();
            window.__NEXUS_DATA__ = json;
            return json;
        } catch (err) {
            console.error("[NexusHub] data fetch failed:", err);
            // Fallback so pages still render something readable
            return {
                brand: { name: "NexusHub" },
                kpis: [], revenueChart: { categories: [], series: [] },
                regionChart: { categories: [], data: [] },
                trafficSources: [], recentOrders: [], topProducts: [],
                recentActivity: [], customers: [], products: [],
                notifications: [], performanceMetrics: {}
            };
        }
    };

    window.NexusData = fetchData();

    // Tiny helper utilities used by pages
    window.NexusUtils = {
        // Format a number as $12,345.67
        currency(n) {
            return new Intl.NumberFormat("en-US", {
                style: "currency", currency: "USD", maximumFractionDigits: 0
            }).format(n);
        },
        // Format a plain integer with thousands separators
        number(n) {
            return new Intl.NumberFormat("en-US").format(n);
        },
        // Safely escape HTML coming from the JSON file
        esc(str) {
            if (str == null) return "";
            return String(str)
                .replace(/&/g, "&amp;")
                .replace(/</g, "&lt;")
                .replace(/>/g, "&gt;")
                .replace(/"/g, "&quot;")
                .replace(/'/g, "&#39;");
        },
        // Build a trend chip (up/down coloured pill)
        trendPill(change) {
            const up = change >= 0;
            const arrow = up ? "arrow-up-right" : "arrow-down-right";
            const cls = up ? "trend-up" : "trend-down";
            return `<span class="nexus-stat-trend ${cls}">
                <i class="bi bi-${arrow}"></i>
                ${Math.abs(change).toFixed(1)}%
            </span>`;
        }
    };
})();
