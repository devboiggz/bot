console.log("Starting bot...");

require('dotenv').config();

const {
  Client,
  GatewayIntentBits,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  Events,
  EmbedBuilder
} = require('discord.js');

const TOKEN = process.env.DISCORD_TOKEN;

console.log('Token from env:', TOKEN);  // Optional: check if token loads correctly

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMembers
  ]
});

client.once(Events.ClientReady, async () => {
  console.log(`✅ Logged in as ${client.user.tag}`);

  try {
    const verifyChannel = await client.channels.fetch('1400465671053377639');

    const verifyRow = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId('verify_button')
        .setLabel('✅ Verify')
        .setStyle(ButtonStyle.Success)
    );

    const verifyEmbed = new EmbedBuilder()
      .setColor(0x57F287)
      .setTitle('Verification Required')
      .setDescription('Verify to become a certified member')
      .setFooter({ text: 'Verification System' });

    await verifyChannel.send({
      embeds: [verifyEmbed],
      components: [verifyRow]
    });

    console.log('✅ Verification message sent.');
  } catch (err) {
    console.error('❌ Failed to send verification embed:', err);
  }
});

client.on(Events.InteractionCreate, async interaction => {
  if (!interaction.isButton()) return;

  if (interaction.customId === 'verify_button') {
    await interaction.deferReply({ ephemeral: true });

    const role = interaction.guild.roles.cache.find(r => r.name === 'Verified');
    if (!role) {
      return interaction.editReply({ content: '❌ Verified role not found.' });
    }

    if (interaction.member.roles.cache.has(role.id)) {
      return interaction.editReply({ content: '🔓 You are already verified!' });
    }

    try {
      await interaction.member.roles.add(role);
      await interaction.editReply({ content: '✅ You have been verified!' });
    } catch (err) {
      console.error('❌ Failed to add role:', err);
      await interaction.editReply({ content: '❌ Failed to verify you. Contact an admin.' });
    }
  }
});

client.login(TOKEN);
