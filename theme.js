function toggleTheme() {
    const html = document.documentElement;
    const btn = document.getElementById('themeToggle');
    const isDark = html.getAttribute('data-theme') === 'dark';

    if (isDark) {
        html.removeAttribute('data-theme');
        btn.textContent = '🌙 Dark';
        localStorage.setItem('theme', 'light');
    } else {
        html.setAttribute('data-theme', 'dark');
        btn.textContent = '☀️ Light';
        localStorage.setItem('theme', 'dark');
    }
}

// On page load, restore saved preference
(function () {
    const saved = localStorage.getItem('theme');
    if (saved === 'dark') {
        document.documentElement.setAttribute('data-theme', 'dark');
        document.getElementById('themeToggle').textContent = '☀️ Light';
    }
})();