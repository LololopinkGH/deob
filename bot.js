const { Client, GatewayIntentBits } = require("discord.js");
const fetch = require("node-fetch");
const { execFile } = require("child_process");
const fs = require("fs");

const client = new Client({
    intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent]
});

client.on("messageCreate", async (message) => {
    if (!message.content.startsWith("!deob")) return;

    if (!message.attachments.first()) {
        message.reply("Attach a file.");
        return;
    }

    const url = message.attachments.first().url;
    message.reply("Processing...");

    const inputPath = "./input.lua";
    const outputPath = "./output.lua";

    const res = await fetch(url);
    const code = await res.text();

    fs.writeFileSync(inputPath, code);

    execFile("./MoonsecDeobfuscator.exe", ["-dev", "-i", inputPath, "-o", outputPath], (err) => {
        if (err) {
            message.reply("Failed to deobfuscate file.");
            return;
        }

        if (!fs.existsSync(outputPath)) {
            message.reply("Output file not generated.");
            return;
        }

        const out = fs.readFileSync(outputPath, "utf8");
        message.reply("Done!");
        message.channel.send({
            files: [
                {
                    attachment: outputPath,
                    name: "deob.lua"
                }
            ]
        });
    });
});

client.login(process.env.TOKEN);
