import { Client, GatewayIntentBits, Events, MessageReaction, User, PartialMessageReaction, PartialUser } from 'discord.js';

const CHANNEL_NAME = 'modulo-vagos💛';
const ROLE_NAME = 'vagos💛';
const REACTION_EMOJI = '✅';

export class VagosBot {
  private client: Client;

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
    this.client.once(Events.ClientReady, (readyClient) => {
      console.log(`✅ Bot Discord connesso come ${readyClient.user.tag}`);
      console.log(`📡 Monitorando il canale #${CHANNEL_NAME}`);
    });

    // Evento: Nuovo messaggio creato
    this.client.on(Events.MessageCreate, async (message) => {
      // Ignora messaggi del bot stesso
      if (message.author.bot) return;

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

      // Invia messaggio di conferma pubblico nel canale
      if (reaction.message.channel.isTextBased() && 'send' in reaction.message.channel) {
        await reaction.message.channel.send(
          `✅ ${member.user}, ti è stato assegnato il ruolo **${ROLE_NAME}**!`
        );
      }
    } catch (error) {
      console.error('❌ Errore nell\'assegnare il ruolo:', error);
    }
  }
}
