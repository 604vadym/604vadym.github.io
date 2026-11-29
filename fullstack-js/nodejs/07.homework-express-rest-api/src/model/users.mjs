import users from "../data/users.mjs";
import Storage from "./storage.mjs";

class UserStorage extends Storage {
    isValid(user) {
        return (
            typeof user?.name === "string" &&
            user.name.trim().length > 0 &&
            Object.keys(user).length === 1
        );
    }

    normalize(user) {
        return { ...user, name: user.name.trim() };
    }
}

export default new UserStorage(users);
