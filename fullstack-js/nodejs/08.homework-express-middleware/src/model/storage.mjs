export default class Storage {
    #map;

    constructor(map = new Map()) {
        if (!(map instanceof Map)) {
            throw new TypeError("Expected an instance of Map");
        }
        this.#map = map;
    }

    get() {
        const list = Array.from(this.#map.entries()).map(([id, item]) => ({
            id,
            ...item,
        }));
        return structuredClone(list);
    }

    post(item = {}) {
        const id = Date.now().toString();
        const { id: _, ...cleanData } = item;
        this.#map.set(id, structuredClone(cleanData));
        return this.#getClone(id);
    }

    getItem(id) {
        if (!this.#map.has(id)) return null;
        return this.#getClone(id);
    }

    put(id, item = {}) {
        if (!this.#map.has(id)) return null;
        const { id: _, ...cleanData } = item;
        this.#map.set(id, structuredClone(cleanData));
        return this.#getClone(id);
    }

    delete(id) {
        return this.#map.delete(id);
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
