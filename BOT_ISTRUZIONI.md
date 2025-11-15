# 🤖 Bot Discord Vagos - Istruzioni

## ✅ Il bot è ATTIVO e funzionante!

Il tuo bot Discord è già connesso e sta monitorando il server 24/7.

---

## 📋 Come funziona

### 1️⃣ Utente compila il modulo
Un utente invia un messaggio nel canale **#modulo-vagos💛** con:
- Nome personaggio: [nome]
- ID Discord: [id]
- In cosa sei capace: [abilità]
- Telefono WhatsApp: [numero]
- [Foto personaggio allegata] (opzionale)

### 2️⃣ Bot aggiunge la reazione ✅
Il bot rileva **automaticamente** il messaggio e aggiunge la reazione ✅

### 3️⃣ Utente clicca sulla ✅
L'utente clicca sulla reazione ✅ per confermare

### 4️⃣ Bot assegna il ruolo
Il bot:
- Assegna il ruolo **vagos💛** all'utente
- Verifica che l'utente non abbia già il ruolo (evita duplicati)
- Invia un messaggio pubblico: **"✅ @utente, ti è stato assegnato il ruolo vagos💛!"**

---

## 🔧 Setup richiesto sul server Discord

### Prima di usare il bot, assicurati di:

1. **Invitare il bot al tuo server Discord**
   - Vai su https://discord.com/developers/applications
   - Seleziona la tua applicazione bot
   - Vai su "OAuth2" → "URL Generator"
   - Seleziona gli scope:
     - ✅ `bot`
   - Seleziona i permessi:
     - ✅ `Manage Roles` (Gestisci ruoli)
     - ✅ `Add Reactions` (Aggiungi reazioni)
     - ✅ `Send Messages` (Invia messaggi)
     - ✅ `Read Messages/View Channels` (Leggi messaggi)
     - ✅ `Read Message History` (Leggi cronologia messaggi)
   - Copia l'URL generato e aprilo nel browser per invitare il bot

2. **Creare il canale #modulo-vagos💛**
   - Crea un canale di testo chiamato esattamente: `modulo-vagos💛`
   - Include l'emoji giallo 💛 nel nome

3. **Creare il ruolo vagos💛**
   - Vai nelle impostazioni del server → Ruoli
   - Crea un nuovo ruolo chiamato esattamente: `vagos💛`
   - Include l'emoji giallo 💛 nel nome
   - **IMPORTANTE**: Posiziona il ruolo del bot **SOPRA** il ruolo `vagos💛` nella gerarchia
     (Il bot può assegnare solo ruoli che sono sotto di lui nella lista)

---

## 🎯 Caratteristiche

✅ **Aggiunge automaticamente** la reazione ✅ a OGNI messaggio nel canale #modulo-vagos💛  
🎭 **Assegna il ruolo** "vagos💛" quando l'utente clicca sulla ✅  
🔒 **Controlla duplicati** - verifica che l'utente non abbia già il ruolo  
📝 **Funziona con tutto** - testo, foto allegata, qualsiasi tipo di contenuto  
📢 **Messaggio pubblico** - conferma visibile a tutti nel canale  
⚡ **Sempre attivo** - funziona 24/7 gratuitamente su Replit

---

## 🚀 Il bot è già online!

Non serve fare altro - il bot è già connesso e funzionante!

Guarda i log dell'applicazione per verificare lo stato:
```
✅ Bot Discord connesso come [nome bot]
📡 Monitorando il canale #modulo-vagos💛
```

---

## 🛠️ Risoluzione problemi

### Il bot non aggiunge la reazione
- Verifica che il canale si chiami esattamente `modulo-vagos💛` (con emoji)
- Controlla che il bot abbia il permesso "Add Reactions"

### Il bot non assegna il ruolo
- Verifica che il ruolo si chiami esattamente `vagos💛` (con emoji)
- Assicurati che il ruolo del bot sia **SOPRA** il ruolo `vagos💛` nella gerarchia
- Controlla che il bot abbia il permesso "Manage Roles"

### Il bot non invia il messaggio di conferma
- Verifica che il bot abbia il permesso "Send Messages" nel canale

---

## 📊 Monitoraggio

Per vedere l'attività del bot in tempo reale, controlla i log dell'applicazione Replit.

Vedrai messaggi come:
- `✅ Reazione aggiunta al messaggio di [utente]`
- `✅ Ruolo vagos💛 assegnato a [utente]`
- `ℹ️ [utente] ha già il ruolo vagos💛`

---

**🎉 Buon divertimento con il tuo bot automatico!**
