import { Client } from 'ssh2';
import fs from 'fs';
import path from 'path';

const conn = new Client();
const remotePath = '/root/.openclaw/workspace/trontec-propostas/proposals.sqlite';
const localPath = path.resolve('../proposta-comercial-trontec/proposals.sqlite'); // Overwrite local to re-migrate

console.log('⏳ Conectando à VPS para baixar banco de dados do trontec-propostas...');

conn.on('ready', () => {
  console.log('✅ Conectado! Iniciando download...');
  
  conn.sftp((err, sftp) => {
    if (err) throw err;

    // Backup local DB before overwrite if exists
    if (fs.existsSync(localPath)) {
        fs.copyFileSync(localPath, localPath + `.bak_${Date.now()}`);
        console.log('📦 Backup do banco local antigo realizado.');
    }

    sftp.fastGet(remotePath, localPath, (err) => {
        if (err) {
            console.warn(`⚠️ Erro ao baixar ${remotePath}:`, err);
        } else {
            console.log(`⬇️ Banco de dados baixado com sucesso para: ${localPath}`);
            console.log('Agora você pode rodar o script de migração novamente!');
        }
        conn.end();
    });
  });
}).on('keyboard-interactive', (name, instructions, instructionsLang, prompts, finish) => {
  finish(['SERVER@guide1066']);
}).connect({
  host: '187.77.239.33',
  port: 22,
  username: 'root',
  password: 'SERVER@guide1066',
  tryKeyboard: true
});
