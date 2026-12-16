const ALLOWED_THEMES = ["light", "dark"];

function getTheme(req) {
    const theme = req.cookies?.theme;

    return ALLOWED_THEMES.includes(theme) ? theme : "light";
}

function isAuthenticated(req) {
    return req.isAuthenticated ? req.isAuthenticated() : false;
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, (char) => {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;",
        };

        return entities[char];
    });
}

export { getTheme, isAuthenticated, escapeHTML };
