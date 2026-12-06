import users from "../model/users.js";
import { getTheme } from "../utils/helpers.js";

function getUsersHandler(req, res) {
    const acceptHeader = req.headers.accept || "";
    const theme = getTheme(req);
    const usersRes = users.get();

    if (acceptHeader.includes("text/html")) {
        res.render("pug/users", { users: usersRes, theme });
    } else {
        res.status(200).json(usersRes);
    }
}

function postUserHandler(req, res) {
    res.status(201).json(users.post(req.body));
}

function getUserByIdHandler(req, res) {
    const acceptHeader = req.headers.accept || "";
    const theme = getTheme(req);
    const user = users.getItem(req.params.userId);

    if (acceptHeader.includes("text/html")) {
        res.render("pug/user-detail", { user, theme });
    } else {
        res.status(200).json(user);
    }
}

function putUserByIdHandler(req, res) {
    const user = users.put(req.params.userId, req.body);
    res.status(200).json(user);
}

function deleteUserByIdHandler(req, res) {
    users.delete(req.params.userId);
    res.status(204).send();
}

function getUsersHandlerAPI(req, res) {
    res.status(200).json(users.get());
}

function getUserByIdHandlerAPI(req, res) {
    const user = users.getItem(req.params.userId);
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
