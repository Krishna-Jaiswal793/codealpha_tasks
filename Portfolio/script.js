
"use strict";

// Portfolio theme controller

const themeToggle = document.getElementById("theme-toggle");
const rootElement = document.documentElement;

const THEME_STORAGE_KEY = "krishna-portfolio-theme";

// Apply the selected theme
function applyTheme(theme) {
    const selectedTheme = theme === "dark" ? "dark" : "light";

    rootElement.setAttribute("data-theme", selectedTheme);

    if (themeToggle) {
        // The button displays the theme the user can switch to.
        themeToggle.textContent =
            selectedTheme === "dark" ? "Light Mode" : "Dark Mode";

        themeToggle.setAttribute(
            "aria-pressed",
            String(selectedTheme === "dark")
        );

        themeToggle.setAttribute(
            "aria-label",
            `Switch to ${selectedTheme === "dark" ? "light" : "dark"} mode`
        );
    }
}

// Load the previously saved theme
function loadSavedTheme() {
    try {
        const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);

        // Use light mode when no preference has been saved.
        return savedTheme === "dark" ? "dark" : "light";
    } catch (error) {
        console.warn("Could not access saved theme preference:", error);
        return "light";
    }
}

// Save the selected theme
function saveTheme(theme) {
    try {
        localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch (error) {
        console.warn("Could not save theme preference:", error);
    }
}

// Initialise the portfolio
applyTheme(loadSavedTheme());

// Handle the theme button
if (themeToggle) {
    themeToggle.addEventListener("click", function () {
        const currentTheme = rootElement.getAttribute("data-theme");

        const newTheme =
            currentTheme === "dark" ? "light" : "dark";

        applyTheme(newTheme);
        saveTheme(newTheme);
    });
}
