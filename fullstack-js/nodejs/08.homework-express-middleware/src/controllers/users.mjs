import users from "../model/users.mjs";

function getUsersHandler(req, res) {
    res.status(200).json(users.get());
}

function postUserHandler(req, res) {
    res.status(201).json(users.post(req.body));
}

function getUserByIdHandler(req, res) {
    const user = users.getItem(req.params.userId);
    res.status(200).json(user);
}

function putUserByIdHandler(req, res) {
    const user = users.put(req.params.userId, req.body);
    res.status(200).json(user);
}

function deleteUserByIdHandler(req, res) {
    users.delete(req.params.userId);
    res.status(204).send();
}

export {
    getUsersHandler,
    postUserHandler,
    getUserByIdHandler,
    putUserByIdHandler,
    deleteUserByIdHandler,
};
