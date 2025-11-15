import { Client, GatewayIntentBits, Events, MessageReaction, User, PartialMessageReaction, PartialUser, EmbedBuilder, TextChannel, REST, Routes, SlashCommandBuilder, PermissionFlagsBits, ChatInputCommandInteraction } from 'discord.js';
import { storage } from './storage';

const CHANNEL_NAME = 'modulo-vagos💛';
const ROLE_NAME = 'vagos💛';
const REACTION_EMOJI = '✅';
const ADMIN_LOG_CHANNEL = 'vagos-admin-log';

export class VagosBot {
  private client: Client;
  private botPaused: boolean = false;

  constructor() {
    this.client = new Client({
      intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.GuildMessageReactions,
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.GuildMembers,
      ],
    });
  }

  async start() {
    const token = process.env.DISCORD_BOT_TOKEN;
    
    if (!token) {
      console.error('❌ DISCORD_BOT_TOKEN non trovato nelle variabili d\'ambiente');
      return;
    }

    // Evento: Bot pronto
    this.client.once(Events.ClientReady, async (readyClient) => {
      console.log(`✅ Bot Discord connesso come ${readyClient.user.tag}`);
      console.log(`📡 Monitorando il canale #${CHANNEL_NAME}`);
      
      // Registra i comandi slash
      await this.registerCommands(readyClient.user.id);
    });

    // Evento: Comando slash
    this.client.on(Events.InteractionCreate, async (interaction) => {
      if (!interaction.isChatInputCommand()) return;
      await this.handleCommand(interaction);
    });

    // Evento: Nuovo messaggio creato
    this.client.on(Events.MessageCreate, async (message) => {
      // Ignora messaggi del bot stesso
      if (message.author.bot) return;

      // Controlla se il bot è in pausa
      if (this.botPaused) return;

      // Controlla se il messaggio è nel canale corretto
      if (message.channel.isTextBased() && 'name' in message.channel) {
        if (message.channel.name === CHANNEL_NAME) {
          try {
            // Aggiungi la reazione ✅ automaticamente
            await message.react(REACTION_EMOJI);
            console.log(`✅ Reazione aggiunta al messaggio di ${message.author.tag} nel canale #${CHANNEL_NAME}`);
          } catch (error) {
            console.error('❌ Errore nell\'aggiungere la reazione:', error);
          }
        }
      }
    });

    // Evento: Reazione aggiunta
    this.client.on(Events.MessageReactionAdd, async (reaction, user) => {
      await this.handleReaction(reaction, user);
    });

    // Login del bot
    try {
      await this.client.login(token);
    } catch (error) {
      console.error('❌ Errore nel login del bot Discord:', error);
    }
  }

  private async handleReaction(
    reaction: MessageReaction | PartialMessageReaction,
    user: User | PartialUser
  ) {
    // Ignora reazioni del bot stesso
    if (user.bot) return;

    // Controlla se il bot è in pausa
    if (this.botPaused) return;

    // Se la reazione è parziale, recupera i dati completi
    if (reaction.partial) {
      try {
        await reaction.fetch();
      } catch (error) {
        console.error('❌ Errore nel recuperare la reazione:', error);
        return;
      }
    }

    // Controlla se è nel canale corretto
    if (!('name' in reaction.message.channel)) return;
    if (reaction.message.channel.name !== CHANNEL_NAME) return;

    // Controlla se è la reazione corretta
    if (reaction.emoji.name !== REACTION_EMOJI) return;

    try {
      // Recupera il membro del server
      const guild = reaction.message.guild;
      if (!guild) return;

      const member = await guild.members.fetch(user.id);
      if (!member) return;

      // Cerca il ruolo
      const role = guild.roles.cache.find(r => r.name === ROLE_NAME);
      if (!role) {
        console.error(`❌ Ruolo "${ROLE_NAME}" non trovato nel server`);
        return;
      }

      // Controlla se l'utente ha già il ruolo
      if (member.roles.cache.has(role.id)) {
        console.log(`ℹ️ ${member.user.tag} ha già il ruolo ${ROLE_NAME}`);
        return;
      }

      // Assegna il ruolo
      await member.roles.add(role);
      console.log(`✅ Ruolo ${ROLE_NAME} assegnato a ${member.user.tag}`);

      // Salva nel database
      try {
        await storage.createVerification({
          discordUserId: member.user.id,
          discordUsername: member.user.tag,
          messageContent: reaction.message.content || null,
          messageUrl: reaction.message.url,
        });
        console.log(`💾 Verifica salvata nel database per ${member.user.tag}`);
      } catch (dbError) {
        console.error('❌ Errore nel salvare verifica nel database:', dbError);
      }

      // Invia messaggio di conferma pubblico nel canale
      if (reaction.message.channel.isTextBased() && 'send' in reaction.message.channel) {
        await reaction.message.channel.send(
          `✅ ${member.user}, ti è stato assegnato il ruolo **${ROLE_NAME}**!`
        );
      }

      // Log admin dettagliato
      await this.logRoleAssignment(guild, member, reaction.message);

    } catch (error) {
      console.error('❌ Errore nell\'assegnare il ruolo:', error);
    }
  }

  private async logRoleAssignment(guild: any, member: any, message: any) {
    try {
      // Cerca il canale admin
      const adminChannel = guild.channels.cache.find(
        (ch: any) => ch.name === ADMIN_LOG_CHANNEL && ch.isTextBased()
      ) as TextChannel;

      if (!adminChannel) {
        console.log(`ℹ️ Canale admin #${ADMIN_LOG_CHANNEL} non trovato - log admin disabilitato`);
        return;
      }

      // Crea embed dettagliato
      const embed = new EmbedBuilder()
        .setColor(0xFFD700) // Giallo oro
        .setTitle('✅ Nuovo Ruolo Vagos Assegnato')
        .setDescription(`Il ruolo **${ROLE_NAME}** è stato assegnato con successo`)
        .addFields(
          { name: '👤 Utente', value: `${member.user.tag} (${member.user.id})`, inline: true },
          { name: '📅 Data/Ora', value: `<t:${Math.floor(Date.now() / 1000)}:F>`, inline: true },
          { name: '📝 Messaggio Originale', value: message.content || '*[Nessun testo - possibile allegato]*' },
          { name: '🔗 Link Messaggio', value: `[Vai al messaggio](${message.url})` }
        )
        .setThumbnail(member.user.displayAvatarURL())
        .setTimestamp()
        .setFooter({ text: `ID Utente: ${member.user.id}` });

      await adminChannel.send({ embeds: [embed] });
      console.log(`📊 Log admin inviato per ${member.user.tag}`);
    } catch (error) {
      console.error('❌ Errore nell\'inviare log admin:', error);
    }
  }

  private async registerCommands(clientId: string) {
    const commands = [
      new SlashCommandBuilder()
        .setName('rimuovi-vagos')
        .setDescription('Rimuove il ruolo vagos💛 da un utente')
        .addUserOption(option =>
          option.setName('utente')
            .setDescription('L\'utente a cui rimuovere il ruolo')
            .setRequired(true))
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),
      
      new SlashCommandBuilder()
        .setName('stats-vagos')
        .setDescription('Mostra le statistiche degli utenti verificati'),
      
      new SlashCommandBuilder()
        .setName('pausa-bot')
        .setDescription('Mette in pausa il monitoraggio del canale vagos')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),
      
      new SlashCommandBuilder()
        .setName('riavvia-bot')
        .setDescription('Riavvia il monitoraggio del canale vagos')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),
    ].map(command => command.toJSON());

    const rest = new REST().setToken(process.env.DISCORD_BOT_TOKEN!);

    try {
      console.log('📝 Registrazione comandi slash...');
      await rest.put(
        Routes.applicationCommands(clientId),
        { body: commands },
      );
      console.log('✅ Comandi slash registrati con successo');
    } catch (error) {
      console.error('❌ Errore nella registrazione comandi:', error);
    }
  }

  private async handleCommand(interaction: ChatInputCommandInteraction) {
    const { commandName } = interaction;

    try {
      switch (commandName) {
        case 'rimuovi-vagos':
          await this.handleRemoveRole(interaction);
          break;
        case 'stats-vagos':
          await this.handleStats(interaction);
          break;
        case 'pausa-bot':
          await this.handlePause(interaction);
          break;
        case 'riavvia-bot':
          await this.handleResume(interaction);
          break;
      }
    } catch (error) {
      console.error(`❌ Errore nell'eseguire comando ${commandName}:`, error);
      if (!interaction.replied && !interaction.deferred) {
        await interaction.reply({ content: '❌ Si è verificato un errore nell\'eseguire il comando.', ephemeral: true });
      }
    }
  }

  private async handleRemoveRole(interaction: ChatInputCommandInteraction) {
    await interaction.deferReply({ ephemeral: true });

    const targetUser = interaction.options.getUser('utente', true);
    const guild = interaction.guild;

    if (!guild) {
      await interaction.editReply('❌ Questo comando può essere usato solo in un server.');
      return;
    }

    try {
      const member = await guild.members.fetch(targetUser.id);
      const role = guild.roles.cache.find(r => r.name === ROLE_NAME);

      if (!role) {
        await interaction.editReply(`❌ Ruolo "${ROLE_NAME}" non trovato.`);
        return;
      }

      if (!member.roles.cache.has(role.id)) {
        await interaction.editReply(`ℹ️ ${targetUser.tag} non ha il ruolo ${ROLE_NAME}.`);
        return;
      }

      await member.roles.remove(role);
      await interaction.editReply(`✅ Ruolo ${ROLE_NAME} rimosso da ${targetUser.tag}`);
      console.log(`🗑️ Ruolo ${ROLE_NAME} rimosso da ${targetUser.tag} da ${interaction.user.tag}`);
    } catch (error) {
      console.error('❌ Errore nella rimozione ruolo:', error);
      await interaction.editReply('❌ Errore nella rimozione del ruolo.');
    }
  }

  private async handleStats(interaction: ChatInputCommandInteraction) {
    await interaction.deferReply();

    try {
      const total = await storage.getTotalVerifications();
      
      // Statistiche oggi
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const todayVerifications = await storage.getVerificationsSince(today);
      
      // Statistiche settimana
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      const weekVerifications = await storage.getVerificationsSince(weekAgo);
      
      // Statistiche mese
      const monthAgo = new Date();
      monthAgo.setDate(monthAgo.getDate() - 30);
      const monthVerifications = await storage.getVerificationsSince(monthAgo);

      const embed = new EmbedBuilder()
        .setColor(0xFFD700)
        .setTitle('📊 Statistiche Verifiche Vagos')
        .setDescription('Riepilogo degli utenti verificati')
        .addFields(
          { name: '📈 Totale Verifiche', value: `**${total}** utenti`, inline: true },
          { name: '📅 Oggi', value: `**${todayVerifications.length}** utenti`, inline: true },
          { name: '📆 Ultimi 7 giorni', value: `**${weekVerifications.length}** utenti`, inline: true },
          { name: '📆 Ultimi 30 giorni', value: `**${monthVerifications.length}** utenti`, inline: true }
        )
        .setTimestamp()
        .setFooter({ text: 'Bot Vagos Statistics' });

      await interaction.editReply({ embeds: [embed] });
    } catch (error) {
      console.error('❌ Errore nel recupero statistiche:', error);
      await interaction.editReply('❌ Errore nel recupero delle statistiche.');
    }
  }

  private async handlePause(interaction: ChatInputCommandInteraction) {
    if (this.botPaused) {
      await interaction.reply({ content: 'ℹ️ Il bot è già in pausa.', ephemeral: true });
      return;
    }

    this.botPaused = true;
    await interaction.reply({ content: '⏸️ Bot messo in pausa. Il monitoraggio è disattivato.', ephemeral: true });
    console.log(`⏸️ Bot messo in pausa da ${interaction.user.tag}`);
  }

  private async handleResume(interaction: ChatInputCommandInteraction) {
    if (!this.botPaused) {
      await interaction.reply({ content: 'ℹ️ Il bot è già attivo.', ephemeral: true });
      return;
    }

    this.botPaused = false;
    await interaction.reply({ content: '▶️ Bot riavviato. Il monitoraggio è attivo.', ephemeral: true });
    console.log(`▶️ Bot riavviato da ${interaction.user.tag}`);
  }
}
