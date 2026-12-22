/* Invoice Master Pro - Shared Config, Auth, Sheets API & Drive Uploader */

// PASTE YOUR DEPLOYED GOOGLE APPS SCRIPT WEB APP URL BELOW:
const API_URL = "https://script.google.com/macros/s/AKfycbzgdX7I_gxxlRA4iOPSGkFdzxwqEmHgm9I5OY1MfFbHjrqcc7rx1joZPghG7Co1Jrulcg/exec";

function isApiConfigured() {
    return API_URL && API_URL.startsWith("https://script.google.com/");
}

function showLoader(msg = "Please wait...") {
    let el = document.getElementById("globalLoader");
    if (!el) {
        el = document.createElement("div");
        el.id = "globalLoader";
        el.innerHTML = `<div class="spinner"></div><div id="globalLoaderText" style="font-size:13px;font-weight:700;"></div>`;
        document.body.appendChild(el);
    }
    document.getElementById("globalLoaderText").innerText = msg;
    el.style.display = "flex";
}
function hideLoader() {
    const el = document.getElementById("globalLoader");
    if (el) el.style.display = "none";
}

function getSession() {
    try { return JSON.parse(localStorage.getItem("imp_session") || "null"); } catch { return null; }
}
function setSession(user) { localStorage.setItem("imp_session", JSON.stringify(user)); }
function logoutUser() { localStorage.removeItem("imp_session"); window.location.href = "login.html"; }

function requireAuth(allowedRoles = null) {
    const s = getSession();
    if (!s) { window.location.href = "login.html"; return null; }
    if (allowedRoles && !allowedRoles.includes(s.role)) {
        alert("⛔ Access Denied: " + allowedRoles.join(" / ") + " only.");
        window.location.href = "home.html";
        return null;
    }
    return s;
}

// POST to Google Apps Script Web App (uses text/plain to avoid CORS preflight issues)
async function apiCall(action, payload = {}) {
    if (!isApiConfigured()) {
        return { ok: false, offline: true, message: "Backend API_URL not set yet. Running in Local Preview Mode." };
    }
    const s = getSession();
    const res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({ action, token: s ? s.token : "", userId: s ? s.userId : "", role: s ? s.role : "", ...payload })
    });
    return await res.json();
}

// Compress image before uploading to Google Drive
async function fileToCompressedBase64(file, maxWidth = 1280, quality = 0.72) {
    if (!file.type.startsWith("image/")) {
        return new Promise((resolve, reject) => {
            const r = new FileReader();
            r.onload = () => resolve({ base64: r.result.split(",")[1], mimeType: file.type, name: file.name });
            r.onerror = reject;
            r.readAsDataURL(file);
        });
    }
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = e => {
            const img = new Image();
            img.onload = () => {
                let w = img.width, h = img.height;
                if (w > maxWidth) { h = Math.round(h * (maxWidth / w)); w = maxWidth; }
                const c = document.createElement("canvas"); c.width = w; c.height = h;
                c.getContext("2d").drawImage(img, 0, 0, w, h);
                const dataUrl = c.toDataURL("image/jpeg", quality);
                resolve({ base64: dataUrl.split(",")[1], mimeType: "image/jpeg", name: file.name.replace(/\.[^.]+$/, "") + ".jpg" });
            };
            img.onerror = reject;
            img.src = e.target.result;
        };
        reader.readAsDataURL(file);
    });
}

async function uploadPhotoToDrive(file, folderType = "General") {
    showLoader("Compressing & uploading to Google Drive...");
    try {
        const prepared = await fileToCompressedBase64(file);
        const res = await apiCall("uploadFile", {
            fileName: prepared.name,
            mimeType: prepared.mimeType,
            base64: prepared.base64,
            folderType
        });
        hideLoader();
        return res;
    } catch (err) {
        hideLoader();
        return { ok: false, message: err.message };
    }
}

// Render shared mobile-friendly Navbar + Pill Sidebar
function initLayout(pageTitle, activeFile) {
    const s = getSession();
    const displayName = s ? s.name : "Visitor";
    const displayRole = s ? `${s.userId} (${s.role})` : "GUEST MODE";

    const menuItems = [
        { href: "home.html", label: "🏠 Home Dashboard" },
        { href: "invoice.html", label: "🧾 Tax Invoice (PC Mode)" },
        { href: "nach.html", label: "✍️ NACH 3-Sig PDF" },
        { href: "customers.html", label: "📷 Sanction Scanner" },
        { href: "hyp.html", label: "🔖 HYP Stamp & Seal" },
        { href: "collect.html", label: "💳 Collect Master (UPI)" },
        { href: "followups.html", label: "📞 Follow-ups" },
        { href: "dealers.html", label: "🏪 Dealers" },
        { href: "admin.html", label: "🛡️ Users & Audit Logs" },
        { href: "profile.html", label: "👤 Profile" },
        { href: "terms.html", label: "📜 Terms & Conditions" }
    ];

    const navHtml = `
        <div class="top-navbar no-print">
            <div class="nav-left">
                <button class="menu-btn" onclick="toggleSidebar()">☰</button>
                <h1>${pageTitle}</h1>
            </div>
            <span class="nav-badge">${s ? s.role : 'VISITOR'}</span>
        </div>
        <div class="sidebar-overlay no-print" id="sidebarOverlay" onclick="toggleSidebar()"></div>
        <div class="sidebar no-print" id="sidebar">
            <div class="sidebar-header">
                <h2>${displayName}</h2>
                <p>${displayRole}</p>
            </div>
            <div class="sidebar-menu">
                ${menuItems.map(m => `<a href="${m.href}" class="${activeFile === m.href ? 'active' : ''}">${m.label}</a>`).join('')}
                ${s ? `<a href="#" class="logout-link" onclick="logoutUser(); return false;">🚪 Logout</a>` : `<a href="login.html">🔐 Login / Register</a>`}
            </div>
        </div>
    `;
    document.body.insertAdjacentHTML("afterbegin", navHtml);
}

function toggleSidebar() {
    document.getElementById("sidebar").classList.toggle("active");
    document.getElementById("sidebarOverlay").classList.toggle("active");
}
