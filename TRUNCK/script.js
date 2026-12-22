
const $ = selector => document.querySelector(selector);

let loads = [
    {
        cargo: "Elektronika",
        from: "Andijon",
        to: "Toshkent",
        vehicle: "Fura",
        price: "3 200 000",
        status: "active"
    },
    {
        cargo: "Qurilish materiallari",
        from: "Toshkent",
        to: "Samarqand",
        vehicle: "Tent",
        price: "4 800 000",
        status: "transit"
    },
    {
        cargo: "Oziq-ovqat",
        from: "Buxoro",
        to: "Toshkent",
        vehicle: "Refrigerator",
        price: "2 450 000",
        status: "delivered"
    },
    {
        cargo: "Mebel mahsulotlari",
        from: "Samarqand",
        to: "Farg‘ona",
        vehicle: "Isuzu",
        price: "1 850 000",
        status: "active"
    }
];

const drivers = [
    ["Aziz Karimov", "MAN TGX", "4.9"],
    ["Jasur Mirzayev", "Isuzu NPR", "4.8"],
    ["Sardor Bekov", "DAF XF", "5.0"],
    ["Dilshod Rahimov", "Mercedes Actros", "4.7"],
    ["Otabek Xasanov", "Volvo FH", "4.9"],
    ["Bekzod Aliyev", "Isuzu NPR", "4.8"]
];

const statusNames = {
    active: "Faol",
    transit: "Yo‘lda",
    delivered: "Yetkazilgan"
};

// NAVIGATION

document.querySelectorAll(".nav").forEach(button => {
    button.addEventListener("click", () => {
        showPage(button.dataset.page);
    });
});

document.querySelectorAll("[data-goto]").forEach(button => {
    button.addEventListener("click", () => {
        showPage(button.dataset.goto);
    });
});

function showPage(pageName) {
    document.querySelectorAll(".page").forEach(page => {
        page.classList.remove("active");
    });

    document.querySelectorAll(".nav").forEach(button => {
        button.classList.remove("active");
    });

    $("#" + pageName).classList.add("active");

    const nav = document.querySelector(
        `.nav[data-page="${pageName}"]`
    );

    if (nav) nav.classList.add("active");

    $("#pageTitle").textContent =
        nav ? nav.textContent.trim() : pageName;
}

// LOAD TABLE

function renderLoads(target, data) {
    $(target).innerHTML = data.map(load => `
        <tr>
            <td><b>${escapeHTML(load.cargo)}</b></td>
            <td>
                ${escapeHTML(load.from)}
                →
                ${escapeHTML(load.to)}
            </td>
            <td>${escapeHTML(load.vehicle)}</td>
            <td>${escapeHTML(load.price)} UZS</td>
            <td>
                <span class="status ${load.status}">
                    ${statusNames[load.status]}
                </span>
            </td>
        </tr>
    `).join("");
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

function updateTables() {
    renderLoads("#loadTable", loads.slice(0, 4));
    filterLoads();
}

function filterLoads() {
    const search = $("#search").value.toLowerCase();

    const filtered = loads.filter(load => {
        return (
            load.cargo.toLowerCase().includes(search) ||
            load.from.toLowerCase().includes(search) ||
            load.to.toLowerCase().includes(search)
        );
    });

    renderLoads("#allLoads", filtered);
}

$("#search").addEventListener("input", filterLoads);

// MODAL

function openModal() {
    $("#modal").classList.add("show");
}

function closeModal() {
    $("#modal").classList.remove("show");
}

$("#openModal").addEventListener("click", openModal);
$("#openModal2").addEventListener("click", openModal);
$("#closeModal").addEventListener("click", closeModal);

$("#modal").addEventListener("click", event => {
    if (event.target === $("#modal")) {
        closeModal();
    }
});

// ADD NEW LOAD

$("#loadForm").addEventListener("submit", event => {
    event.preventDefault();

    const form = new FormData(event.target);

    const cargo = form.get("cargo").trim();
    const from = form.get("from").trim();
    const to = form.get("to").trim();
    const vehicle = form.get("vehicle");
    const price = Number(form.get("price"));

    if (!cargo || !from || !to || !Number.isFinite(price) || price <= 0) {
        showToast("Ma'lumotlarni to‘g‘ri kiriting!");
        return;
    }

    loads.unshift({
        cargo,
        from,
        to,
        vehicle,
        price: price.toLocaleString("uz-UZ"),
        status: "active"
    });

    updateTables();

    event.target.reset();
    closeModal();

    showPage("loads");

    showToast("✓ Yuk muvaffaqiyatli joylashtirildi!");
});

// DRIVERS

function renderDrivers() {
    $("#driverList").innerHTML = drivers.map(driver => `
        <div class="driver-card">
            <h3>♙ ${driver[0]}</h3>
            <p>🚛 ${driver[1]}</p>
            <p>⭐ Reyting: ${driver[2]}</p>
            <p style="color:#159b72">● Faol</p>
        </div>
    `).join("");
}

// LANGUAGE

const translations = {
    uz: {
        title: "Bosh sahifa",
        greeting: "Assalomu alaykum, Xursandbek ✦",
        cargo: "Yuklar",
        drivers: "Haydovchilar",
        map: "Xarita",
        messages: "Xabarlar",
        settings: "Sozlamalar"
    },

    ru: {
        title: "Главная",
        greeting: "Здравствуйте, Xursandbek ✦",
        cargo: "Грузы",
        drivers: "Водители",
        map: "Карта",
        messages: "Сообщения",
        settings: "Настройки"
    },

    en: {
        title: "Dashboard",
        greeting: "Hello, Xursandbek ✦",
        cargo: "Loads",
        drivers: "Drivers",
        map: "Map",
        messages: "Messages",
        settings: "Settings"
    }
};

function changeLanguage(language) {
    const t = translations[language];

    document.documentElement.lang = language;

    const activePage = document.querySelector(".page.active");
    const activeName = activePage ? activePage.id : "dashboard";

    $("#pageTitle").textContent =
        activeName === "dashboard" ? t.title :
        activeName === "loads" ? t.cargo :
        activeName === "drivers" ? t.drivers :
        activeName === "map" ? t.map :
        activeName === "messages" ? t.messages : t.settings;

    document.querySelector(".welcome h1").textContent = t.greeting;

    const navNames = {
        dashboard: t.title,
        loads: t.cargo,
        drivers: t.drivers,
        map: t.map,
        messages: t.messages,
        settings: t.settings
    };

    document.querySelectorAll(".nav").forEach(button => {
        const name = button.dataset.page;
        button.textContent = ({
            dashboard: "⌂ ",
            loads: "▤ ",
            drivers: "♙ ",
            map: "⌖ ",
            messages: "✉ ",
            settings: "⚙ "
        })[name] + navNames[name];
    });

    document.querySelector(".subtitle").textContent =
        language === "ru" ? "ОБЗОР" :
        language === "en" ? "OVERVIEW" :
        "UMUMIY KO‘RINISH";
}

$("#language").addEventListener("change", event => {
    changeLanguage(event.target.value);
    $("#languageSettings").value = event.target.value;
});

$("#languageSettings").addEventListener("change", event => {
    $("#language").value = event.target.value;
    changeLanguage(event.target.value);
});

// NOTIFICATIONS

$(".notification").addEventListener("click", () => {
    showToast("Hozircha yangi bildirishnomalar yo‘q.");
});

// TOAST

let toastTimer;

function showToast(message) {
    const toast = $("#toast");

    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {
        toast.classList.remove("show");
    }, 2500);
}

// START

updateTables();
renderDrivers();
