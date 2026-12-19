// =====================
// ELEMENTLAR
// =====================

const header = document.querySelector(".header");
const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");
const toTop = document.getElementById("toTop");

const carGrid = document.getElementById("carGrid");
const filtersBox = document.getElementById("filters");
const searchInput = document.getElementById("searchInput");
const sortSelect = document.getElementById("sortSelect");
const resultsInfo = document.getElementById("resultsInfo");
const emptyState = document.getElementById("emptyState");
const favToggle = document.getElementById("favToggle");
const favCount = document.getElementById("favCount");
const statsBox = document.getElementById("stats");

const carModal = document.getElementById("carModal");
const modalContent = document.getElementById("modalContent");
const modalClose = document.getElementById("modalClose");

const contactForm = document.getElementById("contactForm");
const formStatus = document.getElementById("formStatus");
const submitBtn = document.getElementById("submitBtn");
const nameInput = document.getElementById("name");
const phoneInput = document.getElementById("phone");
const carSelect = document.getElementById("car");
const messageInput = document.getElementById("message");
const honeypot = document.getElementById("website");

// Haqiqiy yuborish uchun Formspree manzilini yozing.
// Bo'sh bo'lsa, forma demo rejimda ishlaydi.
const FORM_ENDPOINT = "";

const state = {
    brand: "all",
    query: "",
    sort: "default",
    favOnly: false
};

// =====================
// SEVIMLILAR
// =====================

const FAV_KEY = "bhm-favorites";

function loadFavorites() {
    try {
        const data = JSON.parse(localStorage.getItem(FAV_KEY));
        return Array.isArray(data) ? data : [];
    } catch (error) {
        return [];
    }
}

function saveFavorites() {
    try {
        localStorage.setItem(FAV_KEY, JSON.stringify(favorites));
    } catch (error) {
        // Xotira yopiq bo'lsa ham sayt ishlayveradi
    }
}

let favorites = loadFavorites();

function updateFavCount() {
    favCount.textContent = favorites.length;
}

function setFavButton(button, isFav) {
    button.classList.toggle("active", isFav);
    button.setAttribute("aria-pressed", String(isFav));
    button.setAttribute(
        "aria-label",
        isFav ? "Sevimlilardan olib tashlash" : "Sevimlilarga qo‘shish"
    );
    button.textContent = isFav ? "♥" : "♡";
}

function toggleFavorite(id) {
    const index = favorites.indexOf(id);

    if (index === -1) {
        favorites.push(id);
    } else {
        favorites.splice(index, 1);
    }

    saveFavorites();
    updateFavCount();

    // "Faqat sevimlilar" rejimida kartani darrov yo'qotamiz,
    // aks holda tugmani joyida yangilaymiz
    if (state.favOnly) {
        render();
        return;
    }

    const button = carGrid.querySelector(`[data-fav="${id}"]`);
    if (button) setFavButton(button, favorites.includes(id));
}

favToggle.addEventListener("click", () => {
    state.favOnly = !state.favOnly;
    favToggle.classList.toggle("active", state.favOnly);
    favToggle.setAttribute("aria-pressed", String(state.favOnly));
    render();
});

// =====================
// SKROLL ANIMATSIYASI
// =====================

const revealObserver = "IntersectionObserver" in window
    ? new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;

            const el = entry.target;
            el.classList.add("visible");
            observer.unobserve(el);

            // Animatsiyadan keyin klasslarni olib tashlaymiz,
            // aks holda kartaning hover effekti buziladi
            setTimeout(() => el.classList.remove("reveal", "visible"), 1500);
        });
    }, { threshold: 0.12 })
    : null;

function reveal(elements) {
    if (!revealObserver) return;

    elements.forEach((el, i) => {
        el.style.setProperty("--delay", `${(i % 3) * 0.1}s`);
        el.classList.add("reveal");
        revealObserver.observe(el);
    });
}

// =====================
// KATALOG
// =====================

function createCard(car) {
    const isFav = favorites.includes(car.id);

    return `
        <article class="car-card" data-brand="${car.brand}">
            <div class="car-image">
                <img src="${car.image}" alt="${car.brandName} ${car.name}"
                     width="800" height="450" loading="lazy">
                <span class="car-badge">${car.badge}</span>
                <button type="button"
                        class="fav-btn ${isFav ? "active" : ""}"
                        data-fav="${car.id}"
                        aria-pressed="${isFav}"
                        aria-label="${isFav ? "Sevimlilardan olib tashlash" : "Sevimlilarga qo‘shish"}">${isFav ? "♥" : "♡"}</button>
            </div>
            <div class="car-info">
                <span class="car-brand">${car.brandName}</span>
                <h3>${car.name}</h3>
                <div class="car-specs">
                    <span>${car.power} PS</span>
                    <span>0–100: ${car.acceleration} s</span>
                    <span>${car.topSpeed} km/soat</span>
                </div>
                <div class="car-bottom">
                    <span class="price">Narxi so‘rov asosida</span>
                    <button type="button" class="btn btn-primary"
                            data-id="${car.id}">Batafsil</button>
                </div>
            </div>
        </article>
    `;
}

function getVisibleCars() {
    const query = state.query.trim().toLowerCase();

    const list = cars.filter(car => {
        const matchesBrand = state.brand === "all" || car.brand === state.brand;
        const matchesFav = !state.favOnly || favorites.includes(car.id);
        const text = `${car.brandName} ${car.name}`.toLowerCase();
        return matchesBrand && matchesFav && text.includes(query);
    });

    switch (state.sort) {
        case "power-desc":
            list.sort((a, b) => b.power - a.power);
            break;
        case "accel-asc":
            list.sort((a, b) => a.acceleration - b.acceleration);
            break;
        case "speed-desc":
            list.sort((a, b) => b.topSpeed - a.topSpeed);
            break;
        case "name-asc":
            list.sort((a, b) =>
                `${a.brandName} ${a.name}`.localeCompare(`${b.brandName} ${b.name}`)
            );
            break;
    }

    return list;
}

function render() {
    const list = getVisibleCars();

    carGrid.innerHTML = list.map(createCard).join("");
    emptyState.hidden = list.length > 0;

    emptyState.textContent = state.favOnly && favorites.length === 0
        ? "Hali sevimli avtomobil tanlamadingiz. Kartadagi ♡ belgisini bosing."
        : "Hech narsa topilmadi. Boshqa so‘z yoki brendni sinab ko‘ring.";

    resultsInfo.textContent = list.length > 0
        ? `${list.length} ta avtomobil topildi`
        : "";

    reveal(carGrid.querySelectorAll(".car-card"));
}

function buildFilters() {
    const brands = new Map();
    cars.forEach(car => brands.set(car.brand, car.brandLabel));

    const buttons = [
        { value: "all", label: "Barchasi" },
        ...[...brands].map(([value, label]) => ({ value, label }))
    ];

    filtersBox.innerHTML = buttons.map(btn => `
        <button class="filter-btn ${btn.value === "all" ? "active" : ""}"
                data-filter="${btn.value}"
                aria-pressed="${btn.value === "all"}">
            ${btn.label}
        </button>
    `).join("");
}

filtersBox.addEventListener("click", event => {
    const button = event.target.closest(".filter-btn");
    if (!button) return;

    filtersBox.querySelectorAll(".filter-btn").forEach(btn => {
        btn.classList.remove("active");
        btn.setAttribute("aria-pressed", "false");
    });

    button.classList.add("active");
    button.setAttribute("aria-pressed", "true");

    state.brand = button.dataset.filter;
    render();
});

searchInput.addEventListener("input", () => {
    state.query = searchInput.value;
    render();
});

sortSelect.addEventListener("change", () => {
    state.sort = sortSelect.value;
    render();
});

// =====================
// STATISTIKA
// =====================

function buildStats() {
    const brandCount = new Set(cars.map(car => car.brand)).size;
    const maxPower = Math.max(...cars.map(car => car.power));
    const bestAccel = Math.min(...cars.map(car => car.acceleration));

    const items = [
        { value: brandCount, label: "ta brend" },
        { value: maxPower, label: "PS gacha quvvat" },
        { value: `${bestAccel} s`, label: "0–100 km/soat" }
    ];

    statsBox.innerHTML = items.map(item => `
        <div class="stat">
            <strong>${item.value}</strong>
            <span>${item.label}</span>
        </div>
    `).join("");
}

// =====================
// MODAL OYNA
// =====================

let lastFocused = null;

function openModal(car) {
    lastFocused = document.activeElement;

    modalContent.innerHTML = `
        <div class="modal-image">
            <img src="${car.image}" alt="${car.brandName} ${car.name}">
        </div>
        <div class="modal-body">
            <span class="car-brand">${car.brandName}</span>
            <h2 id="modalTitle">${car.name}</h2>
            <p class="modal-desc">${car.description}</p>

            <table class="spec-table">
                <tbody>
                    <tr><th>Quvvat</th><td>${car.power} PS</td></tr>
                    <tr><th>Burilish momenti</th><td>${car.torque}</td></tr>
                    <tr><th>0–100 km/soat</th><td>${car.acceleration} s</td></tr>
                    <tr><th>Maksimal tezlik</th><td>${car.topSpeed} km/soat</td></tr>
                    <tr><th>Dvigatel</th><td>${car.engine}</td></tr>
                    <tr><th>Uzatma</th><td>${car.transmission}</td></tr>
                    <tr><th>Yuritma</th><td>${car.drive}</td></tr>
                </tbody>
            </table>

            <div class="modal-actions">
                <a href="#contact" class="btn btn-primary"
                   data-request="${car.id}">Test-drive so‘rash</a>
                <button type="button" class="btn btn-outline"
                        data-close>Yopish</button>
            </div>
        </div>
    `;

    carModal.showModal();
    carModal.scrollTop = 0;
    document.body.classList.add("modal-open");
}

function closeModal() {
    carModal.close();
}

carGrid.addEventListener("click", event => {
    const favButton = event.target.closest(".fav-btn");
    if (favButton) {
        toggleFavorite(favButton.dataset.fav);
        return;
    }

    const button = event.target.closest("button[data-id]");
    if (!button) return;

    const car = cars.find(item => item.id === button.dataset.id);
    if (car) openModal(car);
});

modalContent.addEventListener("click", event => {
    if (event.target.closest("[data-close]")) {
        closeModal();
        return;
    }

    const request = event.target.closest("[data-request]");
    if (request) {
        carSelect.value = request.dataset.request;
        lastFocused = null; // fokus formaga o'tadi, eski tugmaga qaytmasin
        closeModal();
    }
});

modalClose.addEventListener("click", closeModal);

carModal.addEventListener("click", event => {
    if (event.target === carModal) closeModal();
});

carModal.addEventListener("close", () => {
    document.body.classList.remove("modal-open");
    if (lastFocused) lastFocused.focus();
});

// =====================
// ALOQA FORMASI
// =====================

function buildCarOptions() {
    carSelect.innerHTML =
        `<option value="">Avtomobilni tanlang</option>` +
        cars.map(car =>
            `<option value="${car.id}">${car.brandName} ${car.name}</option>`
        ).join("");
}

function formatPhone(value) {
    let digits = value.replace(/\D/g, "");

    if (digits.startsWith("998")) digits = digits.slice(3);
    digits = digits.slice(0, 9);

    let result = "+998";
    if (digits.length > 0) result += " " + digits.slice(0, 2);
    if (digits.length > 2) result += " " + digits.slice(2, 5);
    if (digits.length > 5) result += " " + digits.slice(5, 7);
    if (digits.length > 7) result += " " + digits.slice(7, 9);

    return result;
}

phoneInput.addEventListener("focus", () => {
    if (!phoneInput.value) phoneInput.value = "+998 ";
});

phoneInput.addEventListener("input", () => {
    phoneInput.value = formatPhone(phoneInput.value);
});

phoneInput.addEventListener("blur", () => {
    if (phoneInput.value.trim() === "+998") phoneInput.value = "";
});

function showStatus(message, type) {
    formStatus.className = type;
    formStatus.textContent = message;
}

function markInvalid(field, isInvalid) {
    field.classList.toggle("invalid", isInvalid);
}

[nameInput, phoneInput, carSelect].forEach(field => {
    field.addEventListener("input", () => markInvalid(field, false));
});

contactForm.addEventListener("submit", async event => {
    event.preventDefault();

    const name = nameInput.value.trim();
    const digits = phoneInput.value.replace(/\D/g, "").replace(/^998/, "");

    const nameOk = name.length >= 2;
    const phoneOk = digits.length === 9;
    const carOk = carSelect.value !== "";

    markInvalid(nameInput, !nameOk);
    markInvalid(phoneInput, !phoneOk);
    markInvalid(carSelect, !carOk);

    if (!nameOk) {
        showStatus("Iltimos, ismingizni kiriting.", "error");
        nameInput.focus();
        return;
    }
    if (!phoneOk) {
        showStatus("Telefon raqamini to‘liq kiriting: +998 XX XXX XX XX", "error");
        phoneInput.focus();
        return;
    }
    if (!carOk) {
        showStatus("Iltimos, avtomobilni tanlang.", "error");
        carSelect.focus();
        return;
    }

    // Bot to'ldirgan bo'lsa, jim "muvaffaqiyat" ko'rsatamiz
    if (honeypot.value) {
        showStatus("Rahmat! Arizangiz qabul qilindi.", "success");
        contactForm.reset();
        return;
    }

    const selectedCar = cars.find(car => car.id === carSelect.value);

    const payload = {
        name: name,
        phone: "+998" + digits,
        car: `${selectedCar.brandName} ${selectedCar.name}`,
        message: messageInput.value.trim()
    };

    // Demo rejim
    if (!FORM_ENDPOINT) {
        showStatus(
            `Rahmat, ${name}! Demo ariza tekshirildi. Ma’lumotlar yuborilmadi.`,
            "success"
        );
        contactForm.reset();
        return;
    }

    // Haqiqiy yuborish
    submitBtn.disabled = true;
    submitBtn.textContent = "Yuborilmoqda...";

    try {
        const response = await fetch(FORM_ENDPOINT, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Accept": "application/json"
            },
            body: JSON.stringify(payload)
        });

        if (!response.ok) throw new Error("Server xatosi");

        showStatus(
            `Rahmat, ${name}! Arizangiz yuborildi. Tez orada bog‘lanamiz.`,
            "success"
        );
        contactForm.reset();
    } catch (error) {
        showStatus(
            "Yuborishda xatolik yuz berdi. Iltimos, keyinroq urinib ko‘ring.",
            "error"
        );
    } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = "Ariza yuborish";
    }
});

// =====================
// MOBIL MENYU
// =====================

function closeMenu() {
    navLinks.classList.remove("active");
    menuToggle.textContent = "☰";
    menuToggle.setAttribute("aria-expanded", "false");
}

menuToggle.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("active");
    menuToggle.textContent = isOpen ? "✕" : "☰";
    menuToggle.setAttribute("aria-expanded", String(isOpen));
});

navLinks.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", closeMenu);
});

document.addEventListener("keydown", event => {
    if (event.key === "Escape") closeMenu();
});

document.addEventListener("click", event => {
    if (
        navLinks.classList.contains("active") &&
        !navLinks.contains(event.target) &&
        !menuToggle.contains(event.target)
    ) {
        closeMenu();
    }
});

// =====================
// SKROLL: NAVBAR, TUGMA, AKTIV BO'LIM
// =====================

const sections = document.querySelectorAll("main section[id]");
const menuLinks = navLinks.querySelectorAll("a");

function setActive(id) {
    menuLinks.forEach(link => {
        link.classList.toggle("active", link.getAttribute("href") === "#" + id);
    });
}

function onScroll() {
    header.classList.toggle("scrolled", window.scrollY > 20);
    toTop.classList.toggle("show", window.scrollY > 600);

    // Sahifa eng pastiga yetganda oxirgi bo'limni yoritamiz
    const atBottom =
        window.innerHeight + window.scrollY >= document.body.offsetHeight - 2;
    if (atBottom) setActive("contact");
}

window.addEventListener("scroll", onScroll, { passive: true });

toTop.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
});

if ("IntersectionObserver" in window) {
    const spy = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) setActive(entry.target.id);
        });
    }, { rootMargin: "-40% 0px -55% 0px" });

    sections.forEach(section => spy.observe(section));
}

// =====================
// BOSHLASH
// =====================

buildFilters();
buildCarOptions();
buildStats();
updateFavCount();
render();
onScroll();

reveal(document.querySelectorAll(
    ".section-heading, .about-image, .about-content, .service-card, .faq-item, .contact-content, .contact-form"
));