import {
    MAX_EMAIL_LENGTH,
    MIN_PASSWORD_LENGTH,
    MAX_PASSWORD_LENGTH,
} from "../core/constants.js";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function isValidEmail(email) {
    return (
        typeof email === "string" &&
        email.length <= MAX_EMAIL_LENGTH &&
        EMAIL_REGEX.test(email)
    );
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

export { isValidEmail, isValidPassword, isValidLoginPassword };
