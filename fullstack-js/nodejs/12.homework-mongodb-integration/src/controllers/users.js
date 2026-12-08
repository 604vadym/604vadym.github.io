import users from "../model/users.js";

async function getUsersHandler(req, res) {
    const acceptHeader = req.headers.accept || "";
    const usersRes = await users.get();

    if (acceptHeader.includes("text/html")) {
        res.render("pug/users", {
            users: usersRes,
        });
    } else {
        res.status(200).json(usersRes);
    }
}

// Temporarily disabled via middleware/migrationMode.js -> migrationReadOnly(): server is currently migrating to a database (read-only mode)
function postUserHandler(req, res) {
    res.status(201).json(users.post(req.body));
}

async function getUserByIdHandler(req, res, next) {
    const acceptHeader = req.headers.accept || "";
    const user = await users.getItem(req.params.userId);

    if (!user) {
        const error = new Error("User not found");
        error.status = 404;
        return next(error);
    }

    if (acceptHeader.includes("text/html")) {
        res.render("pug/user-detail", {
            user,
        });
    } else {
        res.status(200).json(user);
    }
}

// Temporarily disabled via middleware/migrationMode.js -> migrationReadOnly(): server is currently migrating to a database (read-only mode)
function putUserByIdHandler(req, res) {
    const user = users.put(req.params.userId, req.body);
    res.status(200).json(user);
}

// Temporarily disabled via middleware/migrationMode.js -> migrationReadOnly(): server is currently migrating to a database (read-only mode)
function deleteUserByIdHandler(req, res) {
    users.delete(req.params.userId);
    res.status(204).send();
}

async function getUsersHandlerAPI(req, res) {
    res.status(200).json(await users.get());
}

async function getUserByIdHandlerAPI(req, res, next) {
    const user = await users.getItem(req.params.userId);

    if (!user) {
        const error = new Error("User not found");
        error.status = 404;
        return next(error);
    }

    res.status(200).json(user);
}

export {
    getUsersHandler,
    postUserHandler,
    getUserByIdHandler,
    putUserByIdHandler,
    deleteUserByIdHandler,
    getUsersHandlerAPI,
    getUserByIdHandlerAPI,
};
