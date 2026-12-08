import { ObjectId } from "mongodb";
import { connectDB } from "../db.js";

// Read operations assume that database documents have the expected structure.
// Data validation will be handled during write operations.
export default class Storage {
    #dbCollection;

    constructor(dbCollection) {
        if (typeof dbCollection !== "string" || !dbCollection.trim()) {
            throw new Error("Collection name must be a non-empty string");
        }
        this.#dbCollection = dbCollection.trim();
    }

    async get() {
        const collection = await this.#getCollection();
        return collection.find({}).toArray();
    }

    // Temporarily not implemented: pending migration to MongoDB
    // post(item = {}) {
    //     const id = Date.now().toString();
    //     const { id: _, ...cleanData } = item;
    //     this.#map.set(id, structuredClone(cleanData));
    //     return this.#getClone(id);
    // }

    async getItem(id) {
        if (!ObjectId.isValid(id)) {
            return null;
        }

        const collection = await this.#getCollection();
        return collection.findOne({ _id: new ObjectId(id) });
    }

    // Temporarily not implemented: pending migration to MongoDB
    // put(id, item = {}) {
    //     if (!this.#map.has(id)) return null;
    //     const { id: _, ...cleanData } = item;
    //     this.#map.set(id, structuredClone(cleanData));
    //     return this.#getClone(id);
    // }

    // Temporarily not implemented: pending migration to MongoDB
    // delete(id) {
    //     return this.#map.delete(id);
    // }

    // Temporarily not implemented: pending migration to MongoDB
    // isExists(id) {
    //     return this.#map.has(id);
    // }

    async #getCollection() {
        const db = await connectDB();
        return db.collection(this.#dbCollection);
    }
}
