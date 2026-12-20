import mongoose from "mongoose";
import Storage from "./storage.js";
import { isValidEmail } from "../security/credentials-validation.js";
import {
    MAX_EMAIL_LENGTH,
    SALT_LENGTH_HEX,
    PASSWORD_HASH_LENGTH_HEX,
} from "../core/constants.js";

const credentialSchema = new mongoose.Schema({
    email: {
        type: String,
        required: true,
        trim: true,
        lowercase: true,
        maxlength: MAX_EMAIL_LENGTH,
        unique: true,
        validate: {
            validator(value) {
                return isValidEmail(value);
            },
            message(props) {
                return `Invalid email: ${props.value}`;
            },
        },
    },
    salt: {
        type: String,
        required: true,
        minlength: SALT_LENGTH_HEX,
        maxlength: SALT_LENGTH_HEX,
    },
    passwordHash: {
        type: String,
        required: true,
        minlength: PASSWORD_HASH_LENGTH_HEX,
        maxlength: PASSWORD_HASH_LENGTH_HEX,
    },
});

class CredentialsStorage extends Storage {
    async init() {
        await this._initModel();
    }
}

const credentials = new CredentialsStorage(
    "credential",
    credentialSchema,
    "Credentials",
);

await credentials.init();

export default credentials;
