const toggle = document.querySelector("#light-toggle");
let savedTheme;
try {
    savedTheme = localStorage.getItem("theme");
} catch {
    // Browsers with storage disabled can still switch themes for this visit.
}

function renderTheme() {
    const dark = savedTheme === "dark";
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    toggle.setAttribute("aria-pressed", String(dark));
}

renderTheme();
toggle.hidden = false;
toggle.addEventListener("click", () => {
    savedTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    renderTheme();
    try {
        localStorage.setItem("theme", savedTheme);
    } catch {
        // Keep the in-memory preference.
    }
});

const menu = document.querySelector("#navigation");
const menuToggle = document.querySelector(".navbar-toggler");
function setMenu(open) {
    menu.classList.toggle("show", open);
    menuToggle.classList.toggle("collapsed", !open);
    menuToggle.setAttribute("aria-expanded", String(open));
}
menuToggle.addEventListener("click", () => setMenu(!menu.classList.contains("show")));

function updateNavigation() {
    const current = location.hash || "#about";
    for (const link of menu.querySelectorAll(".nav-link")) {
        const active = link.hash === current;
        link.parentElement.classList.toggle("active", active);
        if (active) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
    }
}
menu.addEventListener("click", event => {
    if (event.target.closest(".nav-link")) setMenu(false);
});
window.addEventListener("hashchange", updateNavigation);
updateNavigation();

const progress = document.querySelector("#progress");
const navbar = document.querySelector("nav");
function updateProgress() {
    const range = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    progress.value = range > 0 ? window.scrollY / range : 1;
}
const layoutObserver = new ResizeObserver(() => {
    progress.style.top = navbar.getBoundingClientRect().bottom + "px";
    updateProgress();
});
layoutObserver.observe(navbar);
layoutObserver.observe(document.body);
window.addEventListener("scroll", updateProgress, { passive: true });
window.addEventListener("resize", updateProgress);
updateProgress();

for (const player of document.querySelectorAll(".demo-player")) {
    const video = player.querySelector("video");
    const button = player.querySelector(".demo-sound");
    function updateSoundButton() {
        const action = video.muted || video.volume === 0 ? "Unmute" : "Mute";
        button.textContent = action;
        button.setAttribute("aria-label", action + " " + video.getAttribute("aria-label"));
    }
    button.addEventListener("click", () => {
        if (video.volume === 0) {
            video.volume = 1;
            video.muted = false;
        } else {
            video.muted = !video.muted;
        }
    });
    video.addEventListener("volumechange", updateSoundButton);
    updateSoundButton();
    button.hidden = false;
}
