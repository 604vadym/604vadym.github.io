import users from "../model/users.js";

async function getUsersHandler(req, res) {
    const acceptHeader = req.headers.accept || "";
    const usersRes = await users.getAll(req.projection);

    if (acceptHeader.includes("text/html")) {
        res.render("pug/users", {
            users: usersRes,
        });
    } else {
        res.status(200).json(usersRes);
    }
}

async function getUserByIdHandler(req, res, next) {
    const acceptHeader = req.headers.accept || "";
    const user = await users.getOneById(req.params.userId);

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

async function postUserHandler(req, res) {
    res.status(201).json(
        Array.isArray(req.body)
            ? await users.insertMany(req.body)
            : await users.insertOne(req.body),
    );
}

async function putUserByIdHandler(req, res, next) {
    const user = await users.replaceOne(req.params.userId, req.body);

    if (!user) {
        const error = new Error("User not found");
        error.status = 404;
        return next(error);
    }

    res.status(200).json(user);
}

async function patchUserByIdHandler(req, res, next) {
    const user = await users.updateOne(req.params.userId, req.body);

    if (!user) {
        const error = new Error("User not found");
        error.status = 404;
        return next(error);
    }

    res.status(200).json(user);
}

async function patchUsersByPropertyHandler(req, res, next) {
    const result = await users.updateMany(req.filter, req.body);

    res.status(200).json(result);
}

async function deleteUserByIdHandler(req, res, next) {
    const isDeleted = await users.deleteOne(req.params.userId);

    if (!isDeleted) {
        const error = new Error("User not found");
        error.status = 404;
        return next(error);
    }

    res.status(204).send();
}

async function deleteUsersByPropertyHandler(req, res, next) {
    const isDeleted = await users.deleteMany(req.filter);

    if (!isDeleted) {
        const error = new Error("No users found matching the filter");
        error.status = 404;
        return next(error);
    }

    res.status(204).send();
}

async function getUsersHandlerAPI(req, res) {
    res.status(200).json(await users.getAll(req.projection));
}

async function getUserByIdHandlerAPI(req, res, next) {
    const user = await users.getOneById(req.params.userId);

    if (!user) {
        const error = new Error("User not found");
        error.status = 404;
        return next(error);
    }

    res.status(200).json(user);
}

export {
    getUsersHandler,
    getUserByIdHandler,
    postUserHandler,
    putUserByIdHandler,
    patchUserByIdHandler,
    patchUsersByPropertyHandler,
    deleteUserByIdHandler,
    deleteUsersByPropertyHandler,
    getUsersHandlerAPI,
    getUserByIdHandlerAPI,
};
