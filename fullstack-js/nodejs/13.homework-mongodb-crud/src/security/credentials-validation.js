const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 7;
const MAX_PASSWORD_LENGTH = 128;

function isValidEmail(email) {
    return typeof email === "string" && EMAIL_REGEX.test(email);
}

function isValidPassword(password) {
    return (
        typeof password === "string" &&
        password.length >= MIN_PASSWORD_LENGTH &&
        password.length <= MAX_PASSWORD_LENGTH
    );
}

function isValidLoginPassword(password) {
    return (
        typeof password === "string" &&
        password.length > 0 &&
        password.length <= MAX_PASSWORD_LENGTH
    );
}

export {
    MIN_PASSWORD_LENGTH,
    MAX_PASSWORD_LENGTH,
    isValidEmail,
    isValidPassword,
    isValidLoginPassword,
};
