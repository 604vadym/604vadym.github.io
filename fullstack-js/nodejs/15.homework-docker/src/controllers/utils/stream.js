async function getItemsStream(res, storage, projection) {
    async function writeStream(data) {
        const canContinue = res.write(data);

        // Handle client disconnection only while waiting for drain to prevent the Promise from remaining pending.
        // Full stream lifecycle and error handling are outside the scope of this project.
        if (!canContinue) {
            await new Promise((resolve, reject) => {
                const onDrain = () => {
                    resolve();
                    cleanup();
                };

                const onClose = () => {
                    reject(new Error("Connection closed"));
                    cleanup();
                };

                function cleanup() {
                    res.off("drain", onDrain);
                    res.off("close", onClose);
                }

                res.once("drain", onDrain).once("close", onClose);
            });
        }
    }

    let hasPendingDocument = false;
    let document = null;

    try {
        await writeStream("[\n");
        await storage.getAllAndExecuteEach(projection, async (doc) => {
            if (hasPendingDocument) {
                await writeStream(`${JSON.stringify(document)},\n`);
            }
            document = doc;
            hasPendingDocument = true;
        });
        if (hasPendingDocument) {
            await writeStream(`${JSON.stringify(document)}\n`);
        }
        await writeStream("]\n");
        res.end();
    } catch (err) {
        if (res.headersSent) {
            res.destroy(err);
        } else {
            throw err;
        }
    }
}

export { getItemsStream };
