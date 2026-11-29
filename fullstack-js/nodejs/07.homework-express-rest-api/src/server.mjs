import express from "express";
import router from "./routes/index.mjs";
// Реалізація EXPRESS сервера відповідно до завдання, описаного у файлі ASSIGNMENT.md

const PORT = 3000;

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(router);

app.use((req, res) => {
    res.status(404).send("Not Found");
});

app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).send("Internal Server Error");
});

const server = app.listen(PORT, () =>
    console.log(`Server is running on port ${PORT}`),
);

export { server, app };
