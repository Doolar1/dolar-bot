const { Client, GatewayIntentBits, Partials } = require("discord.js");
const config = require("./config.json");

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMembers
  ],
  partials: [Partials.Channel]
});

// ===== READY =====
client.once("ready", () => {
  console.log("ᴅᴏʟᴀʀ ʙᴏᴛ jest online!");
});

// ===== SECURITY: only owner can add bot to other servers =====
client.on("guildCreate", async (guild) => {
  try {
    if (guild.id === config.mainServer) return;
    const logs = await guild.fetchAuditLogs({ type: 28, limit: 1 });
    const entry = logs.entries.first();
    if (!entry) return;
    if (entry.executor.id !== config.ownerID) {
      console.log("Nieautoryzowane dodanie bota – wychodzę z serwera.");
      guild.leave();
    }
  } catch (err) {
    console.log("Błąd zabezpieczenia:", err);
  }
});

// ===== ANTI INVITE =====
const inviteRegex = /(discord\.gg\/|discord\.com\/invite\/)/i;

client.on("messageCreate", async (message) => {
  if (message.author.bot) return;

  if (config.antyInviteChannels.includes(message.channel.id)) {
    if (inviteRegex.test(message.content)) {
      try {
        await message.delete();
        message.channel.send("❌ Zaproszenia Discord są tutaj zabronione.");
      } catch {}
    }
  }
});

// ===== SIMPLE ECONOMY =====
let money = {};

client.on("messageCreate", (message) => {
  if (message.author.bot) return;

  if (message.content === "!konto") {
    if (!money[message.author.id]) money[message.author.id] = 0;
    message.reply("Masz 💰 " + money[message.author.id] + " monet.");
  }

  if (message.content === "!daily") {
    if (!money[message.author.id]) money[message.author.id] = 0;
    money[message.author.id] += 100;
    message.reply("Dostałeś 100 monet!");
  }

  if (message.content === "!pracuj") {
    if (!money[message.author.id]) money[message.author.id] = 0;
    const earn = Math.floor(Math.random() * 200) + 50;
    money[message.author.id] += earn;
    message.reply("Zarobiłeś 💰 " + earn + " monet.");
  }
});

// ===== WELCOME MESSAGE =====
client.on("guildMemberAdd", member => {
  const channel = member.guild.channels.cache.find(c => c.name === "powitania");
  if (!channel) return;
  channel.send("👋 Witaj " + member + " na serwerze!");
});

client.login(config.token);