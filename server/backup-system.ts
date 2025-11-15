import { storage } from './storage';
import { writeFile, mkdir } from 'fs/promises';
import { existsSync } from 'fs';
import path from 'path';

const BACKUP_DIR = './backups';
const BACKUP_INTERVAL_MS = 24 * 60 * 60 * 1000; // 24 ore in millisecondi

export class BackupSystem {
  private intervalId: NodeJS.Timeout | null = null;

  async start() {
    // Crea la cartella backup se non esiste
    if (!existsSync(BACKUP_DIR)) {
      await mkdir(BACKUP_DIR, { recursive: true });
      console.log(`📁 Cartella backup creata: ${BACKUP_DIR}`);
    }

    // Esegui il primo backup immediatamente
    await this.createBackup();

    // Programma backup automatici ogni 24 ore
    this.intervalId = setInterval(async () => {
      await this.createBackup();
    }, BACKUP_INTERVAL_MS);

    console.log('💾 Sistema di backup automatico avviato (1 backup ogni 24 ore)');
  }

  async createBackup(): Promise<string> {
    try {
      // Recupera tutti i dati delle verifiche
      const verifications = await storage.getAllVerifications();
      
      // Crea timestamp per il nome file
      const timestamp = new Date().toISOString().replace(/:/g, '-').split('.')[0];
      const filename = `vagos-backup-${timestamp}.json`;
      const filepath = path.join(BACKUP_DIR, filename);

      // Prepara i dati del backup
      const backupData = {
        backupDate: new Date().toISOString(),
        totalVerifications: verifications.length,
        verifications: verifications.map(v => ({
          id: v.id,
          discordUserId: v.discordUserId,
          discordUsername: v.discordUsername,
          verifiedAt: v.verifiedAt?.toISOString(),
          messageContent: v.messageContent,
          messageUrl: v.messageUrl,
        })),
      };

      // Salva il backup in formato JSON
      await writeFile(filepath, JSON.stringify(backupData, null, 2), 'utf-8');
      
      console.log(`✅ Backup creato: ${filename} (${verifications.length} verifiche)`);
      return filepath;
    } catch (error) {
      console.error('❌ Errore nella creazione del backup:', error);
      throw error;
    }
  }

  stop() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
      console.log('🛑 Sistema di backup automatico fermato');
    }
  }
}
