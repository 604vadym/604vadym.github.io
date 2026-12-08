// Lightweight in-memory storage simulating a user database
// for simplicity in this educational project.
export default class StorageCredentials {
    #map;

    constructor(map = new Map()) {
        if (!(map instanceof Map)) {
            throw new TypeError("Expected an instance of Map");
        }
        this.#map = map;
    }

    add(credentials) {
        const id = crypto.randomUUID();
        const { id: _, ...cleanData } = credentials;
        this.#map.set(id, structuredClone(cleanData));
        return this.#getClone(id);
    }

    get(id) {
        if (!this.isExists(id)) return null;
        return this.#getClone(id);
    }

    getByEmail(email) {
        for (const [id, data] of this.#map.entries()) {
            if (data.email === email) {
                return this.#getClone(id);
            }
        }
        return null;
    }

    isExists(id) {
        return this.#map.has(id);
    }

    #getClone(id) {
        return {
            id,
            ...structuredClone(this.#map.get(id)),
        };
    }
}
