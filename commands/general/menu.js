/**
 * Menu Command - Display all available commands
 */

const config = require('../../config');
const database = require('../../database');
const { loadCommands } = require('../../utils/commandLoader');

module.exports = {
  name: 'menu',
  aliases: ['help', 'commands'],
  category: 'general',
  description: 'Afficher toutes les commandes',
  usage: '.menu',
  
  async execute(sock, msg, args, extra) {
    try {
      const commands = loadCommands();
      const categories = {};
      
      // Group commands by category
      commands.forEach((cmd, name) => {
        if (cmd.name === name) { // Only count main command names, not aliases
          if (!categories[cmd.category]) {
            categories[cmd.category] = [];
          }
          categories[cmd.category].push(cmd);
        }
      });
      
      const ownerNames = Array.isArray(config.ownerName) ? config.ownerName : [config.ownerName];
      const displayOwner = ownerNames[0] || config.ownerName || 'Propriétaire du bot';
      
      let menuText = `╭━━『 *${config.botName}* 』━━╮\n\n`;
      menuText += `👋 Bonjour @${extra.sender.split('@')[0]} !\n\n`;
      menuText += `⚡ Préfixe : ${config.prefix}\n`;
      menuText += `📦 Nombre de commandes : ${commands.size}\n`;
      menuText += `👑 Propriétaire : ${displayOwner}\n\n`;
      
      // General Commands
      if (categories.general) {
        menuText += `┏━━━━━━━━━━━━━━━━━\n`;
        menuText += `┃ 🧭 COMMANDES GÉNÉRALES\n`;
        menuText += `┗━━━━━━━━━━━━━━━━━\n`;
        categories.general.forEach(cmd => {
          menuText += `│ ➜ ${config.prefix}${cmd.name}\n`;
        });
        menuText += `\n`;
      }
      
      // AI Commands
      if (categories.ai) {
        menuText += `┏━━━━━━━━━━━━━━━━━\n`;
        menuText += `┃ 🤖 COMMANDES IA\n`;
        menuText += `┗━━━━━━━━━━━━━━━━━\n`;
        categories.ai.forEach(cmd => {
          menuText += `│ ➜ ${config.prefix}${cmd.name}\n`;
        });
        menuText += `\n`;
      }
      
      // Group Commands
      if (categories.group) {
        menuText += `┏━━━━━━━━━━━━━━━━━\n`;
        menuText += `┃ 🔵 COMMANDES DE GROUPE\n`;
        menuText += `┗━━━━━━━━━━━━━━━━━\n`;
        categories.group.forEach(cmd => {
          menuText += `│ ➜ ${config.prefix}${cmd.name}\n`;
        });
        menuText += `\n`;
      }
      
      // Admin Commands
      if (categories.admin) {
        menuText += `┏━━━━━━━━━━━━━━━━━\n`;
        menuText += `┃ 🛡️ COMMANDES ADMIN\n`;
        menuText += `┗━━━━━━━━━━━━━━━━━\n`;
        categories.admin.forEach(cmd => {
          menuText += `│ ➜ ${config.prefix}${cmd.name}\n`;
        });
        menuText += `\n`;
      }
      
      // Owner Commands
      if (categories.owner) {
        menuText += `┏━━━━━━━━━━━━━━━━━\n`;
        menuText += `┃ 👑 COMMANDES PROPRIÉTAIRE\n`;
        menuText += `┗━━━━━━━━━━━━━━━━━\n`;
        categories.owner.forEach(cmd => {
          menuText += `│ ➜ ${config.prefix}${cmd.name}\n`;
        });
        menuText += `\n`;
      }
      
      // Media Commands
      if (categories.media) {
        menuText += `┏━━━━━━━━━━━━━━━━━\n`;
        menuText += `┃ 🎞️ COMMANDES MÉDIA\n`;
        menuText += `┗━━━━━━━━━━━━━━━━━\n`;
        categories.media.forEach(cmd => {
          menuText += `│ ➜ ${config.prefix}${cmd.name}\n`;
        });
        menuText += `\n`;
      }
      
      // Fun Commands (exclude economy/betting games — those go under GAMES)
      const FUN_HIDE = new Set([
        'bomb', 'horse', 'slots', 'coinflip', 'rps', 'tictactoe',
      ]);
      if (categories.fun) {
        const funCmds = categories.fun.filter((cmd) => !FUN_HIDE.has(cmd.name));
        if (funCmds.length) {
          menuText += `┏━━━━━━━━━━━━━━━━━\n`;
          menuText += `┃ 🎭 COMMANDES AMUSANTES\n`;
          menuText += `┗━━━━━━━━━━━━━━━━━\n`;
          funCmds.forEach(cmd => {
            menuText += `│ ➜ ${config.prefix}${cmd.name}\n`;
          });
          menuText += `\n`;
        }
      }

      // Games — horse, slots, coinflip, rps, tictactoe, etc.
      const GAME_MENU_NAMES = [
        'bomb',
        'bet',
        'horse',
        'slots',
        'coinflip',
        'rps',
        'tictactoe',
        'fish',
        'hunt',
        'chop',
        'forage',
        'rpg',
      ];
      const gameLines = [];
      const gameSeen = new Set();
      for (const name of GAME_MENU_NAMES) {
        if (!commands.has(name) || gameSeen.has(name)) continue;
        gameSeen.add(name);
        gameLines.push(name);
      }
      if (categories.games) {
        for (const cmd of categories.games) {
          if (gameSeen.has(cmd.name)) continue;
          gameSeen.add(cmd.name);
          gameLines.push(cmd.name);
        }
      }
      if (gameLines.length) {
        menuText += `┏━━━━━━━━━━━━━━━━━\n`;
        menuText += `┃ 🎮 COMMANDES DE JEUX\n`;
        menuText += `┗━━━━━━━━━━━━━━━━━\n`;
        gameLines.forEach((name) => {
          menuText += `│ ➜ ${config.prefix}${name}\n`;
        });
        menuText += `\n`;
      }

      // Economy Commands
      if (categories.economy) {
        const economyCmds = categories.economy.filter(
          (cmd) => !cmd.ownerOnly || extra.isOwner
        );
        if (economyCmds.length) {
          menuText += `┏━━━━━━━━━━━━━━━━━\n`;
          menuText += `┃ 💰 COMMANDES ÉCONOMIE\n`;
          menuText += `┗━━━━━━━━━━━━━━━━━\n`;
          economyCmds.forEach(cmd => {
            menuText += `│ ➜ ${config.prefix}${cmd.name}\n`;
          });
          menuText += `\n`;
        }
      }
      
      // Utility Commands
      if (categories.utility) {
        menuText += `┏━━━━━━━━━━━━━━━━━\n`;
        menuText += `┃ 🔧 COMMANDES UTILES\n`;
        menuText += `┗━━━━━━━━━━━━━━━━━\n`;
        categories.utility.forEach(cmd => {
          menuText += `│ ➜ ${config.prefix}${cmd.name}\n`;
        });
        menuText += `\n`;
      }

       // Anime Commands
       if (categories.anime) {
        menuText += `┏━━━━━━━━━━━━━━━━━\n`;
        menuText += `┃ 👾 COMMANDES ANIME\n`;
        menuText += `┗━━━━━━━━━━━━━━━━━\n`;
        categories.anime.forEach(cmd => {
          menuText += `│ ➜ ${config.prefix}${cmd.name}\n`;
        });
        menuText += `\n`;
      }

       // Textmaker Commands
       if (categories.utility) {
        menuText += `┏━━━━━━━━━━━━━━━━━\n`;
        menuText += `┃ 🖋️ COMMANDES TEXTE EN IMAGE\n`;
        menuText += `┗━━━━━━━━━━━━━━━━━\n`;
        categories.textmaker.forEach(cmd => {
          menuText += `│ ➜ ${config.prefix}${cmd.name}\n`;
        });
        menuText += `\n`;
      }
      
      menuText += `╰━━━━━━━━━━━━━━━━━\n\n`;
      menuText += `💡 Écris ${config.prefix}menu pour revoir cette liste\n`;
      menuText += `🌟 Version du bot : 2.0.0\n`;
      
      // Send menu with image
      const fs = require('fs');
      const path = require('path');
      const imagePath = path.join(__dirname, '../../utils/bot_image.jpg');
      
      if (fs.existsSync(imagePath)) {
        // Envoie l'image avec le menu (sans lien de chaîne)
        const imageBuffer = fs.readFileSync(imagePath);
        await sock.sendMessage(extra.from, {
          image: imageBuffer,
          caption: menuText,
          mentions: [extra.sender]
        }, { quoted: msg });
      } else {
        await sock.sendMessage(extra.from, {
          text: menuText,
          mentions: [extra.sender]
        }, { quoted: msg });
      }
      
    } catch (error) {
      await extra.reply(`❌ Erreur : ${error.message}`);
    }
  }
};

