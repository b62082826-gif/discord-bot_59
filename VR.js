const { DefaultWebSocketManagerOptions } = require("@discordjs/ws");

DefaultWebSocketManagerOptions.identifyProperties.browser = "Discord VR";

const { Client, GatewayIntentBits } = require("discord.js");

const TOKEN = process.env.TOKEN || "TOKEN BOT";

const client = new Client({
  intents: [GatewayIntentBits.Guilds],
  presence: { status: "online" },
});

client.once("ready", () => {
  console.log(`[BOT] ออนไลน์แล้ว: ${client.user.tag}`);
});

client.on("error", (e) => console.error("[BOT ERROR]", e));

client.login(TOKEN).catch((e) => {
  console.error("[BOT] Login failed:", e);
  process.exit(1);
});
