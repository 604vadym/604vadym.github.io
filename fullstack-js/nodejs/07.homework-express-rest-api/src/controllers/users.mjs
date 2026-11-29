import users from "../model/users.mjs";

function getUsersHandler(req, res) {
    res.status(200).json(users.get());
}

function postUserHandler(req, res) {
    const user = req.body;

    if (!users.isValid(user)) {
        res.status(400).send("Bad Request");
        return;
    }

    res.status(201).json(users.post(users.normalize(user)));
}

function getUserByIdHandler(req, res) {
    const id = req.params.userId;
    const user = users.getItem(id);

    if (!user) {
        res.status(404).send("Not Found");
        return;
    }

    res.status(200).json(user);
}

function putUserByIdHandler(req, res) {
    const id = req.params.userId;
    const user = req.body;

    if (!users.isValid(user)) {
        res.status(400).send("Bad Request");
        return;
    }

    const result = users.put(id, users.normalize(user));
    if (!result) {
        res.status(404).send("Not Found");
        return;
    }

    res.status(200).json(result);
}

function deleteUserByIdHandler(req, res) {
    const id = req.params.userId;

    const isDeleted = users.delete(id);
    if (!isDeleted) {
        res.status(404).send("Not Found");
        return;
    }

    res.status(204).send();
}

export {
    getUsersHandler,
    postUserHandler,
    getUserByIdHandler,
    putUserByIdHandler,
    deleteUserByIdHandler,
};
