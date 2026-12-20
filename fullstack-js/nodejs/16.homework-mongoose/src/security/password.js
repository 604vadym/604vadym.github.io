import {
    randomBytes,
    scrypt as scryptCallback,
    timingSafeEqual,
} from "node:crypto";
import { promisify } from "node:util";
import {
    SALT_LENGTH_BYTES,
    PASSWORD_HASH_LENGTH_BYTES,
} from "../core/constants.js";

const scrypt = promisify(scryptCallback);

async function hashPassword(password) {
    if (typeof password !== "string") {
        throw new TypeError("Password must be a string");
    }

    const salt = randomBytes(SALT_LENGTH_BYTES).toString("hex");
    const hash = await scrypt(password, salt, PASSWORD_HASH_LENGTH_BYTES);

    return {
        salt,
        hash: hash.toString("hex"),
    };
}

async function verifyPassword(password, salt, passwordHash) {
    if (
        typeof password !== "string" ||
        typeof salt !== "string" ||
        typeof passwordHash !== "string"
    ) {
        return false;
    }

    const hash = await scrypt(password, salt, PASSWORD_HASH_LENGTH_BYTES);
    const storedHash = Buffer.from(passwordHash, "hex");

    return (
        storedHash.length === hash.length && timingSafeEqual(storedHash, hash)
    );
}

export { hashPassword, verifyPassword };
