import mongoose from "mongoose";
import Storage from "./storage.js";
import {
    MAX_ARTICLE_TITLE_LENGTH,
    MAX_ARTICLE_AUTHOR_LENGTH,
} from "../core/constants.js";

const articleSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        trim: true,
        minlength: 1,
        maxlength: MAX_ARTICLE_TITLE_LENGTH,
    },
    author: {
        type: String,
        required: true,
        trim: true,
        minlength: 1,
        maxlength: MAX_ARTICLE_AUTHOR_LENGTH,
    },
});

export default new Storage("article", articleSchema, "Articles");
