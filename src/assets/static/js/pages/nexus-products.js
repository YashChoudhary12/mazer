// NexusHub Products page — Yash Chaudhary (23B3033)
// Renders a live-filterable table from data.json
(function () {
    "use strict";
    const esc = window.NexusUtils.esc;
    let ALL = [];

    document.addEventListener("DOMContentLoaded", async () => {
        const data = await window.NexusData;
        ALL = data.products || [];
        render(ALL);

        const search = document.getElementById("products-search");
        if (search) {
            search.addEventListener("input", () => {
                const q = search.value.trim().toLowerCase();
                const filtered = !q ? ALL : ALL.filter(p =>
                    p.name.toLowerCase().includes(q) ||
                    p.sku.toLowerCase().includes(q) ||
                    p.category.toLowerCase().includes(q)
                );
                render(filtered);
            });
        }
    });

    function statusPill(s) {
        if (s === "Active") return `<span class="nexus-pill pill-success">${s}</span>`;
        if (s === "Discontinued") return `<span class="nexus-pill pill-danger">${s}</span>`;
        return `<span class="nexus-pill pill-warning">${s}</span>`;
    }

    function stars(rating) {
        const full = Math.floor(rating);
        const half = rating - full >= 0.5;
        let out = "";
        for (let i = 0; i < full; i++) out += `<i class="bi bi-star-fill text-warning"></i>`;
        if (half) out += `<i class="bi bi-star-half text-warning"></i>`;
        for (let i = full + (half ? 1 : 0); i < 5; i++) out += `<i class="bi bi-star text-warning"></i>`;
        return `${out} <small class="text-muted ms-1">${rating.toFixed(1)}</small>`;
    }

    function render(rows) {
        const tbody = document.getElementById("products-body");
        if (!tbody) return;
        if (!rows.length) {
            tbody.innerHTML = `<tr><td colspan="8" class="text-center text-muted py-5">No products match.</td></tr>`;
            return;
        }
        tbody.innerHTML = rows.map(p => `
            <tr>
                <td><code>${esc(p.sku)}</code></td>
                <td class="fw-semibold">${esc(p.name)}</td>
                <td><span class="nexus-pill pill-primary">${esc(p.category)}</span></td>
                <td>${esc(p.price)}</td>
                <td>${stars(p.rating)}</td>
                <td class="text-muted">${esc(p.stock)}</td>
                <td>${statusPill(p.status)}</td>
                <td class="text-end">
                    <button class="btn btn-sm btn-light"><i class="bi bi-pencil"></i></button>
                    <button class="btn btn-sm btn-light"><i class="bi bi-three-dots-vertical"></i></button>
                </td>
            </tr>
        `).join("");
    }
})();
