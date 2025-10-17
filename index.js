require('dotenv').config();
const { Client, GatewayIntentBits } = require('discord.js');

const TOKEN = process.env.TOKEN; // קורא את ה-token מהסביבה
const GAME_NAME = 'Dead by Daylight';
const ROLE_NAME = 'Playing';

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.GuildPresences,
    ],
});

client.once('ready', () => {
    console.log(`✅ Logged in as ${client.user.tag}`);
});

client.on('presenceUpdate', async (oldPresence, newPresence) => {
    if (!newPresence || !newPresence.member) return;
    const guild = newPresence.guild;
    if (!guild) return;

    // מאתר את הרול הקיים
    const role = guild.roles.cache.find(r => r.name === ROLE_NAME);
    if (!role) {
        console.error(`❌ לא נמצא role בשם "${ROLE_NAME}". ודא שהשם תואם בדיוק!`);
        return;
    }

    const isPlaying = newPresence.activities.some(
        activity => activity.name && activity.name.toLowerCase() === GAME_NAME.toLowerCase()
    );

    try {
        const member = newPresence.member;
        if (isPlaying && !member.roles.cache.has(role.id)) {
            await member.roles.add(role, 'Started playing Dead by Daylight');
            console.log(`🎮 Added role to ${member.user.tag}`);
        } else if (!isPlaying && member.roles.cache.has(role.id)) {
            await member.roles.remove(role, 'Stopped playing Dead by Daylight');
            console.log(`🚫 Removed role from ${member.user.tag}`);
        }
    } catch (err) {
        console.error('Role update failed:', err);
    }
});

client.login(TOKEN).catch(err => {
    console.error('Login failed — check TOKEN and intents:', err);
});
