/*
@Developer: peachdxddy 🍑
Name: Multi-Account Message Spammer
Version: V1.1.2
Description: Multi-account message spammer bot for Poketwo or any other message based bot.
*/

const Module = require('module');
const originalRequire = Module.prototype.require;

Module.prototype.require = function(id) {
    const module = originalRequire.apply(this, arguments);
    
    if (id && typeof id === 'string' && id.includes('ClientUserSettingManager')) {
        if (module.prototype && module.prototype._patch) {
            const original_patch = module.prototype._patch;
            module.prototype._patch = function(data) {
                try {
                    if (!data || !data.guild_folders || data.guild_folders === null) {
                        return;
                    }
                    return original_patch.call(this, data);
                } catch (e) {
                    console.log('Skipped user settings patch due to null data');
                }
            };
        }
    }
    
    return module;
};

const Discord = require("discord.js-selfbot-v13");
const express = require('express');

const config = require('./config.json');

//------------------------- KEEP-ALIVE--------------------------------//

const app = express();
if (Number(process.version.slice(1).split(".")[0]) < 8) throw new Error("Node 8.0.0 or higher is required. Update Node on your system.");
app.get("/", (req, res) => {
    res.status(200).send({
        success: "true"
    });
});
app.listen(process.env.PORT || 3000);


//-------------------------Anti-Crash-------------------------//

process.on("unhandledRejection", (reason, p) => {
    console.log(" [antiCrash] :: Unhandled Rejection/Catch");
    console.log(reason, p);
});
process.on("uncaughtException", (err, origin) => {
    console.log(" [antiCrash] :: Uncaught Exception/Catch");
    console.log(err, origin);
});
process.on("uncaughtExceptionMonitor", (err, origin) => {
    console.log(" [antiCrash] :: Uncaught Exception/Catch (MONITOR)");
    console.log(err, origin);
});
process.on("multipleResolves", (type, promise, reason) => {
    console.log(" [antiCrash] :: Multiple Resolves");
    console.log(type, promise, reason);
});


//-------------------------MULTI-CLIENT SETUP-----------------------//

function createClient(accountConfig, index) {
    const client = new Discord.Client({
        checkUpdate: false
    });

    client.on('ready', () => {
        console.log(`[Account ${index + 1}] ${client.user.username} is ONLINE`);

        const channel = client.channels.cache.get(accountConfig.channelID);

        if (!channel) {
            console.log(`[Account ${index + 1}] Error: Could not find channel with ID ${accountConfig.channelID}`);
            return;
        }

        console.log(`[Account ${index + 1}] Spamming in channel: ${channel.name}`);

        function getRandomInterval(min, max) {
            return Math.floor(Math.random() * (max - min + 1)) + min;
        }

        function spam() {
            const result = Math.random().toString(36).substring(2, 15);
            channel.send(result + " (made by peachdxddy 🍑) ")
                .catch(err => console.log(`[Account ${index + 1}] Send error:`, err.message));
            
            const randomInterval = getRandomInterval(1500, 5000); // Random interval for spam between 1.5 and 5 seconds
            setTimeout(spam, randomInterval);
        }

        // Start spamming after a small delay to stagger the accounts
        setTimeout(() => {
            spam();
        }, index * 1000); // Each account starts 1 second apart
    });

    client.login(accountConfig.token).catch(err => {
        console.log(`[Account ${index + 1}] Login failed:`, err.message);
    });
}

//------------------------------------------------------------//

console.log("made by peachdxddy 🍑");
console.log(`Starting ${config.accounts.length} account(s)...`);

// Login all accounts
config.accounts.forEach((account, index) => {
    createClient(account, index);
});