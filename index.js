const express = require('express');
const pino = require('pino');
const { default: makeWASocket, useMultiFileAuthState, delay, fetchLatestBaileysVersion } = require("@whiskeysockets/baileys");

const app = express();
app.use(express.static('public'));

app.get('/pair', async (req, res) => {
    let phone = req.query.phone;
    if (!phone) return res.json({ error: "නම්බර් එක ගහන්න!" });

    try {
        const { state, saveCreds } = await useMultiFileAuthState('./session');
        const { version } = await fetchLatestBaileysVersion();
        const sock = makeWASocket({
            version,
            auth: state,
            logger: pino({ level: "silent" }),
            browser: ["Ubuntu", "Chrome", "20.0.04"]
        });

        if (!sock.authState.creds.registered) {
            await delay(1500);
            let code = await sock.requestPairingCode(phone);
            res.json({ code: code });
        }
        sock.ev.on('creds.update', saveCreds);
    } catch (err) {
        res.json({ error: "Error එකක් ආවා!" });
    }
});

app.listen(3000, () => console.log("Server is running..."));
