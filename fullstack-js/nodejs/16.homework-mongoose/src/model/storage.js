import mongoose from "mongoose";

const DUPLICATE_KEY_ERROR = 11000;

export default class Storage {
    #Model;

    constructor(modelName, schema, collectionName = "") {
        if (typeof modelName !== "string" || !modelName.trim()) {
            throw new Error("Model name must be a non-empty string");
        }

        if (
            typeof collectionName !== "string" ||
            (collectionName.length > 0 && !collectionName.trim())
        ) {
            throw new Error(
                "Collection name must be a non-empty string or an empty string",
            );
        }

        schema.pre("findOneAndReplace", async function () {
            const replacementData = this.getUpdate();
            const Model = this.model;
            const document = new Model(replacementData);
            await document.validate();
        });

        this.#Model = mongoose.model(
            modelName.trim(),
            schema,
            collectionName || undefined,
        );
    }

    async getOneById(id) {
        try {
            const document = await this.#Model.findById(id).lean();

            return this.#normalizeDocument(document);
        } catch (err) {
            this.#handleError(err);
        }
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

        const document = await this.#Model
            .findOne({ [property]: value })
            .lean();

        return this.#normalizeDocument(document);
    }

    async getAll(projection) {
        if (
            projection &&
            (typeof projection !== "object" || Array.isArray(projection))
        ) {
            throw new TypeError("Projection must be an object");
        }

        const documents = await this.#Model
            .find({}, this.#normalizeProjection(projection))
            .lean();

        return documents.map((document) => this.#normalizeDocument(document));
    }

    async getAllAndExecuteEach(projection, executor) {
        if (
            projection &&
            (typeof projection !== "object" || Array.isArray(projection))
        ) {
            throw new TypeError("Projection must be an object");
        }

        const cursor = this.#Model
            .find({}, this.#normalizeProjection(projection))
            .cursor();

        try {
            for await (const document of cursor) {
                await executor(this.#normalizeDocument(document.toObject()));
            }
        } finally {
            await cursor.close();
        }
    }

    async getAllAggregateAverage(property) {
        if (typeof property !== "string" || !property.trim()) {
            throw new TypeError("Property must be a non-empty string");
        }

        const pipeline = [
            {
                $group: {
                    _id: null,
                    [property + "Average"]: { $avg: "$" + property },
                },
            },
        ];

        const result = (await this.#Model.aggregate(pipeline))[0] ?? null;

        return result !== null ? this.#removeId(result) : null;
    }

    async getPropertyUniqueCount(property) {
        if (typeof property !== "string" || !property.trim()) {
            throw new TypeError("Property must be a non-empty string");
        }

        const propertyUniqueCount = property + "UniqueCount";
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

        const result = (await this.#Model.aggregate(pipeline))[0] ?? null;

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

        const result = await this.#Model.aggregate(pipeline);

        return result.map((document) => {
            return { [document._id]: document.count };
        });
    }

    async insertOne(item) {
        if (!item || typeof item !== "object" || Array.isArray(item)) {
            throw new TypeError("Item must be an object");
        }

        const cleanData = this.#removeId(item);

        try {
            const result = await this.#Model.create(cleanData);

            return this.#normalizeDocument(result.toObject());
        } catch (err) {
            this.#handleError(err);
        }
    }

    async insertMany(items) {
        if (!Array.isArray(items)) {
            throw new TypeError("Items must be an array");
        }

        if (items.length === 0) {
            throw new Error("Items array must not be empty");
        }

        const cleanData = items.map((item) => this.#removeId(item));

        try {
            const result = await this.#Model.insertMany(cleanData);

            return result.map((document) =>
                this.#normalizeDocument(document.toObject()),
            );
        } catch (err) {
            this.#handleError(err);
        }
    }

    async replaceOne(id, item) {
        if (!item || typeof item !== "object" || Array.isArray(item)) {
            throw new TypeError("Item must be an object");
        }

        const cleanData = this.#removeId(item);

        try {
            const result = await this.#Model
                .findOneAndReplace(
                    {
                        _id: id,
                    },
                    cleanData,
                    { returnDocument: "after" },
                )
                .lean();

            return this.#normalizeDocument(result);
        } catch (err) {
            this.#handleError(err);
        }
    }

    async updateOne(id, item) {
        if (!item || typeof item !== "object" || Array.isArray(item)) {
            throw new TypeError("Item must be an object");
        }

        const cleanData = this.#removeId(item);

        try {
            const result = await this.#Model.findByIdAndUpdate(id, cleanData, {
                runValidators: true,
                returnDocument: "after",
            });

            return result !== null ? { id, ...cleanData } : null;
        } catch (err) {
            this.#handleError(err);
        }
    }

    async updateMany(filter, item) {
        if (!filter || typeof filter !== "object" || Array.isArray(filter)) {
            throw new TypeError("Filter must be an object");
        }

        if (!item || typeof item !== "object" || Array.isArray(item)) {
            throw new TypeError("Item must be an object");
        }

        const cleanData = this.#removeId(item);

        try {
            const result = await this.#Model.updateMany(filter, cleanData, {
                runValidators: true,
            });

            return {
                matchedCount: result.matchedCount,
                modifiedCount: result.modifiedCount,
            };
        } catch (err) {
            this.#handleError(err);
        }
    }

    async deleteOne(id) {
        try {
            const result = await this.#Model.findByIdAndDelete(id);

            return Boolean(result);
        } catch (err) {
            this.#handleError(err);
        }
    }

    async deleteMany(filter) {
        if (!filter || typeof filter !== "object" || Array.isArray(filter)) {
            throw new TypeError("Filter must be an object");
        }

        try {
            const result = await this.#Model.deleteMany(filter);

            return Boolean(result.deletedCount);
        } catch (err) {
            this.#handleError(err);
        }
    }

    async _initModel() {
        await this.#Model.init();
    }

    #removeId(item) {
        const { id: _, _id: __, ...cleanData } = item;
        return cleanData;
    }

    #normalizeDocument(document) {
        if (!document) return null;

        const { _id, __v: _, ...data } = document;
        return _id ? { id: _id, ...data } : data;
    }

    #normalizeProjection(projection) {
        if (!projection || Object.keys(projection).length === 0) return {};

        return {
            ...this.#removeId(projection),
            _id: Boolean(projection.id),
        };
    }

    #handleError(error) {
        if (error.code === DUPLICATE_KEY_ERROR) {
            throw new DuplicateKeyError();
        }
        if (error instanceof mongoose.Error.ValidationError) {
            throw new ValidationError();
        }
        if (error instanceof mongoose.Error.CastError && error.path === "_id") {
            throw new InvalidIdError();
        }
        throw error;
    }
}

export class DuplicateKeyError extends Error {
    constructor(message = "Duplicate key") {
        super(message);
        this.name = "DuplicateKeyError";
    }
}

export class ValidationError extends Error {
    constructor(message = "Validation failed") {
        super(message);
        this.name = "ValidationError";
    }
}

export class InvalidIdError extends Error {
    constructor(message = "Invalid Id") {
        super(message);
        this.name = "InvalidIdError";
    }
}
