const API = (window.API_BASE || "").replace(/\/$/, "") + "/api";

const $ = (s) => document.querySelector(s);
const inr = (n) => "₹" + Number(n).toLocaleString("en-IN");
const ICONS = { Hatchback: "🚗", Sedan: "🚙", SUV: "🚛" };

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

async function request(path, options) {
  const res = await fetch(API + path, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Something went wrong");
  return data;
}

function setStatus(el, text, ok) {
  el.textContent = text;
  el.className = "status " + (ok ? "ok" : "err");
}

/* ---------- Cars ---------- */
let selectedCar = null;

async function loadCars(type = "") {
  const grid = $("#carGrid");
  grid.innerHTML = '<p class="muted">Loading cars...</p>';
  try {
    const cars = await request("/cars" + (type ? "?type=" + encodeURIComponent(type) : ""));
    if (!cars.length) {
      grid.innerHTML = '<p class="muted">No cars found.</p>';
      return;
    }
    grid.innerHTML = cars
      .map(
        (c) => `
      <article class="card">
        <div class="card-img">${ICONS[c.type] || "🚗"}</div>
        <div class="card-body">
          <h3>${escapeHtml(c.name)}</h3>
          <div class="tags">
            <span>${c.year}</span>
            <span>${Number(c.km).toLocaleString("en-IN")} km</span>
            <span>${escapeHtml(c.fuel)}</span>
            <span>${escapeHtml(c.transmission)}</span>
          </div>
          <div class="price">${inr(c.price)}</div>
          <button class="btn" data-id="${c.id}" data-name="${escapeHtml(c.name)}">Test Drive</button>
        </div>
      </article>`
      )
      .join("");
  } catch (err) {
    grid.innerHTML = '<p class="muted">Could not load cars. Is the backend running?</p>';
  }
}

$("#filters").addEventListener("click", (e) => {
  const chip = e.target.closest(".chip");
  if (!chip) return;
  document.querySelectorAll(".chip").forEach((c) => c.classList.remove("active"));
  chip.classList.add("active");
  loadCars(chip.dataset.type);
});

/* ---------- Test drive modal ---------- */
$("#carGrid").addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-id]");
  if (!btn) return;
  selectedCar = { id: btn.dataset.id, name: btn.dataset.name };
  $("#modalTitle").textContent = "Test drive: " + selectedCar.name;
  $("#modalPhone").value = "";
  $("#modalStatus").textContent = "";
  $("#modal").hidden = false;
  $("#modalPhone").focus();
});

$("#modalClose").addEventListener("click", () => ($("#modal").hidden = true));
$("#modal").addEventListener("click", (e) => { if (e.target.id === "modal") $("#modal").hidden = true; });

$("#modalSubmit").addEventListener("click", async () => {
  const status = $("#modalStatus");
  try {
    const data = await request("/test-drives", {
      method: "POST",
      body: JSON.stringify({ carId: selectedCar.id, phone: $("#modalPhone").value }),
    });
    setStatus(status, data.message, true);
  } catch (err) {
    setStatus(status, err.message, false);
  }
});

/* ---------- Forms ---------- */
function handleForm(formId, statusId, path, buildBody) {
  const form = $(formId);
  const status = $(statusId);
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = form.querySelector("button[type=submit]");
    btn.disabled = true;
    try {
      const data = await request(path, { method: "POST", body: JSON.stringify(buildBody(new FormData(form))) });
      setStatus(status, data.message, true);
      form.reset();
    } catch (err) {
      setStatus(status, err.message, false);
    } finally {
      btn.disabled = false;
    }
  });
}

handleForm("#quoteForm", "#quoteStatus", "/quotes", (f) => Object.fromEntries(f));
handleForm("#contactForm", "#contactStatus", "/messages", (f) => Object.fromEntries(f));

/* ---------- Mobile menu ---------- */
$("#menuBtn").addEventListener("click", () => $("#navLinks").classList.toggle("open"));
$("#navLinks").addEventListener("click", () => $("#navLinks").classList.remove("open"));

loadCars();
