import Storage from "./storage.js";

const credentials = new Storage("Credentials");
await credentials.makeUnique("email");

export default credentials;
