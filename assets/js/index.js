// ========= Select HTML elements =========
var pageNavbar = document.getElementById("header");
var navLinks = document.getElementById("nav-links");
var sectionLinks = document.querySelectorAll(
  '#header .nav-links > a[href^="#"]',
);
var mobileMenuButton = document.getElementById("mobile-menu-button");
var themeButton = document.getElementById("theme-toggle-button");
var portfolioButtons = document.querySelectorAll(".portfolio-filter");
var portfolioItems = document.querySelectorAll(".portfolio-item");
var carousel = document.getElementById("testimonials-carousel");
var testimonialCards = document.querySelectorAll(".testimonial-card");
var indicatorsContainer = document.getElementById("testimonial-indicators");
var settingsButton = document.getElementById("settings-toggle");
var settingsSidebar = document.getElementById("settings-sidebar");
var closeSettingsButton = document.getElementById("close-settings");
var fontButtons = document.querySelectorAll(".font-option");
var scrollTopButton = document.getElementById("scroll-to-top");

var currentTestimonial = 0;
var lastTestimonial = 0;
var settings = { dark: false, color: 0, font: "tajawal" };

var themeColors = [
  {
    name: "بنفسجي",
    primary: "#6366f1",
    secondary: "#8b5cf6",
    accent: "#a855f7",
  },
  { name: "أزرق", primary: "#3b82f6", secondary: "#2563eb", accent: "#06b6d4" },
  { name: "أخضر", primary: "#10b981", secondary: "#059669", accent: "#14b8a6" },
  {
    name: "برتقالي",
    primary: "#f97316",
    secondary: "#ea580c",
    accent: "#f59e0b",
  },
  { name: "وردي", primary: "#ec4899", secondary: "#db2777", accent: "#f43f5e" },
  { name: "أحمر", primary: "#ef4444", secondary: "#dc2626", accent: "#fb7185" },
];

// ========= Get Saved Settings =========
try {
  var savedSettings = JSON.parse(localStorage.getItem("portfolioSettings"));
  if (savedSettings !== null) {
    if (typeof savedSettings.dark === "boolean") {
      settings.dark = savedSettings.dark;
    }
    if (
      Number.isInteger(savedSettings.color) &&
      savedSettings.color >= 0 &&
      savedSettings.color < themeColors.length
    ) {
      settings.color = savedSettings.color;
    }
    if (
      savedSettings.font === "tajawal" ||
      savedSettings.font === "alexandria" ||
      savedSettings.font === "cairo"
    ) {
      settings.font = savedSettings.font;
    }
  }
} catch (error) {
  console.log("Saved appearance settings could not be loaded.");
}

// ========= Connect Buttons =========
themeButton.onclick = function () {
  settings.dark = !settings.dark;
  applySettings();
  saveSettings();
};

for (var i = 0; i < portfolioButtons.length; i++) {
  portfolioButtons[i].onclick = function () {
    filterPortfolio(this.getAttribute("data-filter"));
  };
}

for (var i = 0; i < fontButtons.length; i++) {
  fontButtons[i].onclick = function () {
    settings.font = this.getAttribute("data-font");
    applySettings();
    saveSettings();
  };
}

document.getElementById("next-testimonial").onclick = nextTestimonial;
document.getElementById("prev-testimonial").onclick = previousTestimonial;

settingsButton.onclick = function () {
  if (settingsSidebar.classList.contains("translate-x-full")) {
    openSettings();
  } else {
    closeSettings();
  }
};

closeSettingsButton.onclick = function () {
  closeSettings();
  settingsButton.focus();
};

document.getElementById("reset-settings").onclick = function () {
  settings = { dark: false, color: 0, font: "tajawal" };
  applySettings();
  saveSettings();
};

mobileMenuButton.onclick = function () {
  navLinks.classList.toggle("active");
  updateMobileMenu();
};

for (var i = 0; i < sectionLinks.length; i++) {
  sectionLinks[i].onclick = closeMobileMenu;
}

scrollTopButton.onclick = function () {
  window.scrollTo({ top: 0, behavior: "smooth" });
};

document.addEventListener("click", function (event) {
  if (
    !settingsSidebar.contains(event.target) &&
    !settingsButton.contains(event.target)
  ) {
    closeSettings();
  }
  if (!pageNavbar.contains(event.target)) {
    closeMobileMenu();
  }
});

document.addEventListener("keydown", function (event) {
  if (event.key === "Escape") {
    if (!settingsSidebar.classList.contains("translate-x-full")) {
      closeSettings();
      settingsButton.focus();
    }
    if (navLinks.classList.contains("active")) {
      closeMobileMenu();
      mobileMenuButton.focus();
    }
  }
});

window.addEventListener("scroll", function () {
  updateNavbarSection();
  updateScrollButton();
});

window.addEventListener("resize", function () {
  setupCarousel();
  updateMobileMenu();
  updateNavbarSection();
});

window.addEventListener("load", function () {
  setupCarousel();
  updateMobileMenu();
  updateNavbarSection();
  updateScrollButton();
});

createColorButtons();
applySettings();
filterPortfolio("all");
setupCarousel();
updateMobileMenu();
updateNavbarSection();
updateScrollButton();

// ========= Active Navbar Link =========
function updateNavbarSection() {
  var currentLink = sectionLinks[0];
  var reachedBottom =
    window.scrollY > 0 &&
    window.innerHeight + window.scrollY >=
      document.documentElement.scrollHeight - 2;

  for (var i = 0; i < sectionLinks.length; i++) {
    var section = document.getElementById(sectionLinks[i].hash.slice(1));
    if (
      section &&
      (section.getBoundingClientRect().top <= pageNavbar.offsetHeight + 20 ||
        reachedBottom)
    ) {
      currentLink = sectionLinks[i];
    }
  }
  for (var i = 0; i < sectionLinks.length; i++) {
    var isActive = sectionLinks[i] === currentLink;
    sectionLinks[i].classList.toggle("active", isActive);
    if (isActive) {
      sectionLinks[i].setAttribute("aria-current", "location");
    } else {
      sectionLinks[i].removeAttribute("aria-current");
    }
  }
}

// ========= Portfolio Tabs =========
function filterPortfolio(category) {
  for (var i = 0; i < portfolioButtons.length; i++) {
    var isActive = portfolioButtons[i].getAttribute("data-filter") === category;
    portfolioButtons[i].classList.toggle("active", isActive);
    portfolioButtons[i].setAttribute("aria-pressed", String(isActive));
  }
  for (var i = 0; i < portfolioItems.length; i++) {
    var itemCategory = portfolioItems[i].getAttribute("data-category");
    if (category === "all" || itemCategory === category) {
      portfolioItems[i].style.display = "";
    } else {
      portfolioItems[i].style.display = "none";
    }
  }
  updateNavbarSection();
}

// ========= Testimonials Carousel =========
function setupCarousel() {
  var cardWidth = testimonialCards[0].getBoundingClientRect().width;
  var visibleCards = Math.round(carousel.clientWidth / cardWidth);
  lastTestimonial = testimonialCards.length - visibleCards;
  if (currentTestimonial > lastTestimonial) {
    currentTestimonial = lastTestimonial;
  }

  var cartona = "";
  for (var i = 0; i <= lastTestimonial; i++) {
    cartona += `
      <button type="button"
        class="carousel-indicator w-3 h-3 rounded-full bg-slate-400 dark:bg-slate-600 transition-all duration-300 hover:scale-125 cursor-pointer"
        data-index="${i}" onclick="showTestimonial(${i})"
        aria-label="عرض آراء العملاء من ${i + 1} إلى ${i + visibleCards}"
        aria-controls="testimonials-carousel" aria-pressed="false">
      </button>`;
  }
  indicatorsContainer.innerHTML = cartona;
  showTestimonial(currentTestimonial);
}

function showTestimonial(index) {
  if (index > lastTestimonial) {
    index = 0;
  } else if (index < 0) {
    index = lastTestimonial;
  }
  currentTestimonial = index;

  var cardWidth = testimonialCards[0].getBoundingClientRect().width;
  var distance = currentTestimonial * cardWidth;
  if (getComputedStyle(carousel).direction !== "rtl") {
    distance = -distance;
  }
  carousel.style.transform = "translateX(" + distance + "px)";

  var indicators = indicatorsContainer.querySelectorAll(".carousel-indicator");
  for (var i = 0; i < indicators.length; i++) {
    var isActive = i === currentTestimonial;
    indicators[i].classList.toggle("active", isActive);
    indicators[i].setAttribute("aria-pressed", String(isActive));
  }
  var visibleCards = testimonialCards.length - lastTestimonial;
  for (var i = 0; i < testimonialCards.length; i++) {
    var isVisible =
      i >= currentTestimonial && i < currentTestimonial + visibleCards;
    testimonialCards[i].setAttribute("aria-hidden", String(!isVisible));
  }
}

function nextTestimonial() {
  showTestimonial(currentTestimonial + 1);
}

function previousTestimonial() {
  showTestimonial(currentTestimonial - 1);
}

// ========= Colors, Fonts and Theme =========
function createColorButtons() {
  var cartona = "";
  for (var i = 0; i < themeColors.length; i++) {
    cartona += `
      <button type="button" class="theme-color" data-color="${i}"
        style="background-color: ${themeColors[i].primary}"
        onclick="changeColor(${i})" aria-label="${themeColors[i].name}"
        title="${themeColors[i].name}" aria-pressed="false"></button>`;
  }
  document.getElementById("theme-colors-grid").innerHTML = cartona;
}

function changeColor(index) {
  settings.color = index;
  applySettings();
  saveSettings();
}

function applySettings() {
  document.documentElement.classList.toggle("dark", settings.dark);
  themeButton.setAttribute("aria-pressed", String(settings.dark));
  if (settings.dark) {
    themeButton.setAttribute("aria-label", "تفعيل الوضع الفاتح");
  } else {
    themeButton.setAttribute("aria-label", "تفعيل الوضع الداكن");
  }

  var color = themeColors[settings.color];
  document.documentElement.style.setProperty("--color-primary", color.primary);
  document.documentElement.style.setProperty(
    "--color-secondary",
    color.secondary,
  );
  document.documentElement.style.setProperty("--color-accent", color.accent);

  document.body.classList.remove(
    "font-alexandria",
    "font-tajawal",
    "font-cairo",
  );
  document.body.classList.add("font-" + settings.font);
  for (var i = 0; i < fontButtons.length; i++) {
    var isActive = fontButtons[i].getAttribute("data-font") === settings.font;
    fontButtons[i].classList.toggle("active", isActive);
    fontButtons[i].setAttribute("aria-checked", String(isActive));
  }
  var colorButtons = document.querySelectorAll(".theme-color");
  for (var i = 0; i < colorButtons.length; i++) {
    var isActive = i === settings.color;
    colorButtons[i].classList.toggle("active", isActive);
    colorButtons[i].setAttribute("aria-pressed", String(isActive));
  }
  updateNavbarSection();
}

function saveSettings() {
  try {
    localStorage.setItem("portfolioSettings", JSON.stringify(settings));
  } catch (error) {
    console.log("Appearance settings could not be saved in this browser.");
  }
}

// ========= Settings Sidebar =========
function openSettings() {
  settingsSidebar.inert = false;
  settingsSidebar.classList.remove("translate-x-full");
  settingsSidebar.setAttribute("aria-hidden", "false");
  settingsButton.setAttribute("aria-expanded", "true");
  closeSettingsButton.focus();
}

function closeSettings() {
  settingsSidebar.classList.add("translate-x-full");
  settingsSidebar.inert = true;
  settingsSidebar.setAttribute("aria-hidden", "true");
  settingsButton.setAttribute("aria-expanded", "false");
}

// ========= Scroll to Top =========
function updateScrollButton() {
  var isHidden = window.scrollY <= 400;
  scrollTopButton.classList.toggle("opacity-0", isHidden);
  scrollTopButton.classList.toggle("invisible", isHidden);
}

// ========= Mobile Navbar =========
function updateMobileMenu() {
  if (window.innerWidth > 1024) {
    navLinks.classList.remove("active");
    navLinks.inert = false;
  } else {
    navLinks.inert = !navLinks.classList.contains("active");
  }
  mobileMenuButton.setAttribute(
    "aria-expanded",
    String(navLinks.classList.contains("active")),
  );
  document.documentElement.style.setProperty(
    "--nav-height",
    pageNavbar.offsetHeight + "px",
  );
}

function closeMobileMenu() {
  navLinks.classList.remove("active");
  updateMobileMenu();
}
