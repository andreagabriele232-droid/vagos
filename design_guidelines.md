# Discord Bot Project - No Visual Design Required

## Project Type: Backend Discord Bot
This project is a **Discord bot with no user interface**. It operates entirely within Discord's existing platform and does not require any visual design guidelines.

## Why No Design Guidelines Are Needed

The bot functionality occurs entirely through Discord's native interface:
- **Message Detection**: Monitors the #modulo-vagos💛 channel (Discord's UI)
- **Reaction Addition**: Uses Discord's built-in reaction system (✅ emoji)
- **Role Assignment**: Leverages Discord's role management system
- **Confirmation Message**: Sends text via Discord's message system

## What the Bot Does

1. Listens for messages in a specific Discord channel
2. Automatically adds ✅ reaction to every message
3. Detects when users click the reaction
4. Assigns the "vagos💛" role to users
5. Sends confirmation message: "Ti è stato assegnato il ruolo vagos💛"

## No Frontend Required

Unlike web applications, this Discord bot:
- Has no landing page
- Has no custom UI components
- Has no layout or typography decisions
- Has no color schemes to define
- Operates purely through Discord's existing interface

## Implementation Focus

The engineer should focus on:
- Discord.js library integration
- Event listeners for messages and reactions
- Role assignment logic
- Error handling and validation
- 24/7 uptime configuration on Replit

**Conclusion**: Traditional design guidelines (typography, colors, layouts, components) do not apply to this Discord bot project. The bot's "interface" is Discord itself.