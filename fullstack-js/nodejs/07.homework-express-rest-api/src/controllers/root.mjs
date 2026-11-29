function getRootHandler(req, res) {
    res.status(200).send("Get root route");
}

export { getRootHandler };
