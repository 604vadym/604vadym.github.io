import { ObjectId } from "mongodb";
import { connectDB } from "../db.js";

const DUPLICATE_KEY_ERROR = 11000;

export default class Storage {
    #dbCollection;

    constructor(dbCollection) {
        if (typeof dbCollection !== "string" || !dbCollection.trim()) {
            throw new Error("Collection name must be a non-empty string");
        }
        this.#dbCollection = dbCollection.trim();
    }

    async makeUnique(property) {
        if (typeof property !== "string" || !property.trim()) {
            throw new TypeError("Property must be a non-empty string");
        }

        const collection = await this.#getCollection();
        await collection.createIndex({ [property]: 1 }, { unique: true });
    }

    async getOneById(id) {
        if (!ObjectId.isValid(id)) {
            return null;
        }

        const collection = await this.#getCollection();
        const document = await collection.findOne({ _id: new ObjectId(id) });

        return this.#normalizeDocument(document);
    }

    async getOneByProperty(property, value) {
        if (typeof property !== "string" || !property.trim()) {
            throw new TypeError("Property must be a non-empty string");
        }

        if (value === null || value === undefined) {
            throw new TypeError("Value must not be null or undefined");
        }

        if (property === "id") {
            return this.getOneById(value);
        }

        const collection = await this.#getCollection();
        const document = await collection.findOne({ [property]: value });

        return this.#normalizeDocument(document);
    }

    async getAll(projection) {
        if (
            projection &&
            (typeof projection !== "object" || Array.isArray(projection))
        ) {
            throw new TypeError("Projection must be an object");
        }

        const collection = await this.#getCollection();
        const documents = await collection
            .find({}, { projection: this.#normalizeProjection(projection) })
            .toArray();

        return documents.map((document) => this.#normalizeDocument(document));
    }

    async getAllAndExecuteEach(projection, executor) {
        if (
            projection &&
            (typeof projection !== "object" || Array.isArray(projection))
        ) {
            throw new TypeError("Projection must be an object");
        }

        const collection = await this.#getCollection();

        const cursor = collection.find(
            {},
            { projection: this.#normalizeProjection(projection) },
        );

        try {
            for await (const document of cursor) {
                await executor(this.#normalizeDocument(document));
            }
        } finally {
            await cursor.close();
        }
    }

    async getAllAggregateAverage(property) {
        if (typeof property !== "string" || !property.trim()) {
            throw new TypeError("Property must be a non-empty string");
        }

        const collection = await this.#getCollection();
        const pipeline = [
            {
                $group: {
                    _id: null,
                    [property + "Average"]: { $avg: "$" + property },
                },
            },
        ];

        const result = await collection.aggregate(pipeline).next();

        return result !== null ? this.#removeId(result) : null;
    }

    async getPropertyUniqueCount(property) {
        if (typeof property !== "string" || !property.trim()) {
            throw new TypeError("Property must be a non-empty string");
        }

        const propertyUniqueCount = property + "UniqueCount";
        const collection = await this.#getCollection();
        const pipeline = [
            { $match: { [property]: { $exists: true, $ne: null } } },
            {
                $group: {
                    _id: "$" + property,
                },
            },
            {
                $count: propertyUniqueCount,
            },
        ];

        const result = await collection.aggregate(pipeline).next();

        return {
            [propertyUniqueCount]:
                result !== null ? result[propertyUniqueCount] : 0,
        };
    }

    async getItemsCountByProperty(property, sortDirection = -1) {
        if (typeof property !== "string" || !property.trim()) {
            throw new TypeError("Property must be a non-empty string");
        }

        if (
            sortDirection !== -1 &&
            sortDirection !== 1 &&
            sortDirection !== 0
        ) {
            throw new RangeError("Sort direction must be -1, 1, or 0");
        }

        const collection = await this.#getCollection();
        const pipeline = [
            { $match: { [property]: { $exists: true, $ne: null } } },
            {
                $group: {
                    _id: "$" + property,
                    count: { $count: {} },
                },
            },
        ];
        if (sortDirection) {
            pipeline.push({ $sort: { count: sortDirection } });
        }

        const result = await collection.aggregate(pipeline).toArray();

        return result.map((document) => {
            return { [document._id]: document.count };
        });
    }

    async insertOne(item) {
        if (!item || typeof item !== "object" || Array.isArray(item)) {
            throw new TypeError("Item must be an object");
        }

        const cleanData = this.#removeId(item);

        const collection = await this.#getCollection();
        try {
            await collection.insertOne(cleanData);
        } catch (err) {
            if (err.code === DUPLICATE_KEY_ERROR) {
                throw new DuplicateKeyError();
            }
            throw err;
        }

        return this.#normalizeDocument(cleanData);
    }

    async insertMany(items) {
        if (!Array.isArray(items)) {
            throw new TypeError("Items must be an array");
        }

        if (items.length === 0) {
            throw new Error("Items array must not be empty");
        }

        const cleanData = items.map((item) => this.#removeId(item));

        const collection = await this.#getCollection();
        await collection.insertMany(cleanData);

        return cleanData.map((document) => this.#normalizeDocument(document));
    }

    async replaceOne(id, item) {
        if (!ObjectId.isValid(id)) {
            return null;
        }

        if (!item || typeof item !== "object" || Array.isArray(item)) {
            throw new TypeError("Item must be an object");
        }

        const cleanData = this.#removeId(item);

        const collection = await this.#getCollection();
        const result = await collection.replaceOne(
            {
                _id: new ObjectId(id),
            },
            cleanData,
        );

        return result.matchedCount > 0 ? { id, ...cleanData } : null;
    }

    async updateOne(id, item) {
        if (!ObjectId.isValid(id)) {
            return null;
        }

        if (!item || typeof item !== "object" || Array.isArray(item)) {
            throw new TypeError("Item must be an object");
        }

        const cleanData = this.#removeId(item);

        const collection = await this.#getCollection();
        const result = await collection.updateOne(
            {
                _id: new ObjectId(id),
            },
            { $set: cleanData },
        );

        return result.matchedCount > 0 ? { id, ...cleanData } : null;
    }

    async updateMany(filter, item) {
        if (!filter || typeof filter !== "object" || Array.isArray(filter)) {
            throw new TypeError("Filter must be an object");
        }

        if (!item || typeof item !== "object" || Array.isArray(item)) {
            throw new TypeError("Item must be an object");
        }

        const cleanData = this.#removeId(item);

        const collection = await this.#getCollection();
        const result = await collection.updateMany(filter, { $set: cleanData });

        return {
            matchedCount: result.matchedCount,
            modifiedCount: result.modifiedCount,
        };
    }

    async deleteOne(id) {
        if (!ObjectId.isValid(id)) {
            return false;
        }

        const collection = await this.#getCollection();
        const result = await collection.deleteOne({ _id: new ObjectId(id) });

        return Boolean(result.deletedCount);
    }

    async deleteMany(filter) {
        if (!filter || typeof filter !== "object" || Array.isArray(filter)) {
            throw new TypeError("Filter must be an object");
        }

        const collection = await this.#getCollection();
        const result = await collection.deleteMany(filter);

        return Boolean(result.deletedCount);
    }

    async #getCollection() {
        const db = await connectDB();
        return db.collection(this.#dbCollection);
    }

    #removeId(item) {
        const { id: _, _id: __, ...cleanData } = item;
        return cleanData;
    }

    #normalizeDocument(document) {
        if (!document) return null;

        const { _id, ...data } = document;
        return _id ? { id: _id, ...data } : data;
    }

    #normalizeProjection(projection) {
        if (!projection || Object.keys(projection).length === 0) return {};

        return {
            ...this.#removeId(projection),
            _id: Boolean(projection.id),
        };
    }
}

export class DuplicateKeyError extends Error {
    constructor(message = "Duplicate key") {
        super(message);
        this.name = "DuplicateKeyError";
    }
}
