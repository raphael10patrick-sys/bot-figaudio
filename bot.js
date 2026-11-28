const { Client, LocalAuth, MessageMedia } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');
const fs = require('fs');
const ffmpeg = require('fluent-ffmpeg');
const ffmpegPath = require('ffmpeg-static');
ffmpeg.setFfmpegPath(ffmpegPath);

const client = new Client({
    authStrategy: new LocalAuth(),
    puppeteer: { headless: true, args: ['--no-sandbox'] }
});

//client.on('qr', qr => qrcode.generate(qr, {small: true}));
client.on('ready', () => console.log('BOT PRONTO!'));

client.on('message_create', async msg => {
    const text = msg.body ? msg.body.toLowerCase() : '';
    
    // COMANDO: !figaudio
    if (text.startsWith('!figaudio') || text.startsWith('!fig')) {
        let mediaMsg = msg;
        // se respondeu um video
        if (msg.hasQuotedMsg) {
            mediaMsg = await msg.getQuotedMessage();
        }

        if (!mediaMsg.hasMedia) {
            return msg.reply('Manda um vídeo com a legenda *!figaudio* ou responde um vídeo com *!figaudio*');
        }

        try {
            msg.reply('Fazendo sua fig com áudio de 5 seg... aguarde ⏳');
            const media = await mediaMsg.downloadMedia();
            if (!media) return msg.reply('Não consegui baixar o vídeo');

            const inputPath = './temp_input.' + media.mimetype.split('/')[1].split(';')[0];
            const outputPath = './temp_fig.mp4';
            fs.writeFileSync(inputPath, Buffer.from(media.data, 'base64'));

            await new Promise((resolve, reject) => {
                ffmpeg(inputPath)
                    .setDuration(5)
                    .outputOptions(['-vf scale=512:512:force_original_aspect_ratio=decrease,pad=512:512:(ow-iw)/2:(oh-ih)/2', '-c:v libx264', '-c:a aac', '-movflags +faststart'])
                    .save(outputPath)
                    .on('end', resolve)
                    .on('error', reject);
            });

            const figMedia = MessageMedia.fromFilePath(outputPath);
            await client.sendMessage(msg.from, figMedia, { sendVideoAsGif: false, caption: 'Sua fig com áudio! 🎵' });

            fs.unlinkSync(inputPath);
            fs.unlinkSync(outputPath);
        } catch (e) {
            console.log(e);
            msg.reply('Deu erro, tenta um vídeo mais curto!');
        }
    }

    if (text === '!menu') {
        msg.reply('🤖 *MENU*\n\n*!figaudio* - Manda um vídeo com essa legenda que eu transformo em fig com áudio de 5 seg\n*!fig* - Mesma coisa\n\nEx: manda o vídeo e escreve !figaudio');
    }
});

client.initialize();setTimeout(async () => {
  try {
    const codigo = await client.requestPairingCode('5527992022802');
    console.log('SEU CODIGO É: ' + codigo);
  } catch(e) {
    console.log('Erro codigo: ' + e.message);
  }
}, 8000);
