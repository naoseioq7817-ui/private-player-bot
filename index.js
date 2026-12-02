
const {
  Client,
  GatewayIntentBits,
  REST,
  Routes,
  SlashCommandBuilder,
  EmbedBuilder
} = require("discord.js");

const client = new Client({
  intents: [GatewayIntentBits.Guilds]
});

const commands = [
  new SlashCommandBuilder()
    .setName("play")
    .setDescription("Abrir um vídeo no player")
    .addStringOption(option =>
      option.setName("link")
        .setDescription("Link do vídeo")
        .setRequired(true)
    )
].map(command => command.toJSON());

const rest = new REST({ version: "10" })
  .setToken(process.env.DISCORD_TOKEN);

async function start() {
  await rest.put(
    Routes.applicationCommands(process.env.CLIENT_ID),
    { body: commands }
  );

  await client.login(process.env.DISCORD_TOKEN);
}

client.once("ready", () => {
  console.log(`Bot conectado: ${client.user.tag}`);
});

client.on("interactionCreate", async interaction => {
  if (!interaction.isChatInputCommand()) return;
  if (interaction.commandName !== "play") return;

  const link = interaction.options.getString("link");

  try {
    const url = new URL(link);

    if (
      url.protocol !== "https:" ||
      !["pornhub.com", "www.pornhub.com"].includes(url.hostname)
    ) {
      return interaction.reply({
        content: "Link inválido. Envie um link HTTPS do Pornhub.",
        ephemeral: true
      });
    }

    let videoUrl = url.href;

    if (url.pathname.startsWith("/view_video.php")) {
      const id = url.searchParams.get("viewkey");
      if (!id) throw new Error("ID inválido");
      videoUrl = `https://www.pornhub.com/embed/${id}`;
    } else if (!url.pathname.startsWith("/embed/")) {
      throw new Error("Formato não suportado");
    }

    const embed = new EmbedBuilder()
      .setColor(0x292929)
      .setTitle("Seu vídeo está pronto")
      .setDescription(`[Abrir player](${videoUrl})`);

    await interaction.reply({
      embeds: [embed],
      ephemeral: true
    });

  } catch {
    await interaction.reply({
      content: "Não consegui reconhecer esse link.",
      ephemeral: true
    });
  }
});

start().catch(console.error);
