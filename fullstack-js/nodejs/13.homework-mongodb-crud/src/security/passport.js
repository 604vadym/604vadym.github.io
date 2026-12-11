import credentials from "../model/credentials.js";
import { verifyPassword } from "./password.js";

async function verifyCredentials(email, password, done) {
    try {
        const normalizedEmail = email.trim().toLowerCase();
        const user = await credentials.getOneByProperty(
            "email",
            normalizedEmail,
        );

        if (
            !user ||
            !(await verifyPassword(password, user.salt, user.passwordHash))
        ) {
            return done(null, false, {
                message: "Invalid login credentials",
            });
        }

        done(null, { id: user._id, email: user.email });
    } catch (err) {
        done(err);
    }
}

function serializeUser(user, done) {
    done(null, user.id);
}

async function deserializeUser(id, done) {
    try {
        const user = await credentials.getOneById(id);

        if (user) {
            done(null, { id: user._id, email: user.email });
        } else {
            done(null, false);
        }
    } catch (err) {
        done(err);
    }
}

export { verifyCredentials, serializeUser, deserializeUser };
