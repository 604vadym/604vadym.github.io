import mongoose from "mongoose";
import Storage from "./storage.js";
import {
    MAX_USER_NAME_LENGTH,
    MIN_USER_AGE,
    MAX_USER_AGE,
} from "../core/constants.js";

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true,
        minlength: 1,
        maxlength: MAX_USER_NAME_LENGTH,
    },
    age: {
        type: Number,
        required: true,
        min: MIN_USER_AGE,
        max: MAX_USER_AGE,
        validate: {
            validator: Number.isInteger,
            message: "Age must be an integer",
        },
    },
});

export default new Storage("user", userSchema, "Users");
