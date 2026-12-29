/**
 * Automated MongoDB Backup Script for AthleteEd (Atlas M0 / Self-Hosted Safe)
 *
 * Exports every collection in the database referenced by MONGODB_URI into a
 * timestamped snapshot folder under server/backups/backup-<timestamp>/ with
 * a manifest.json containing collection counts and creation metadata.
 *
 * Usage:
 *   npm run backup
 *
 * Security:
 *   - Reads MONGODB_URI strictly from environment / server/.env.
 *   - Never prints the connection string or credentials.
 *   - server/backups/ is gitignored so user/student data is never committed.
 */

const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

async function runBackup() {
  const mongoURI = process.env.MONGODB_URI;
  if (!mongoURI) {
    console.error('[Backup Error] MONGODB_URI is not set.');
    process.exit(1);
  }

  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const backupRoot = process.env.BACKUP_DIR || path.resolve(__dirname, '../backups');
  const targetDir = path.join(backupRoot, `backup-${timestamp}`);
  fs.mkdirSync(targetDir, { recursive: true });

  try {
    await mongoose.connect(mongoURI, {
      serverSelectionTimeoutMS: Number(process.env.MONGODB_CONNECT_TIMEOUT_MS) || 10000,
      maxPoolSize: 4
    });

    const db = mongoose.connection.db;
    const collections = await db.listCollections().toArray();
    const manifest = {
      createdAt: new Date().toISOString(),
      database: db.databaseName,
      totalCollections: 0,
      totalDocuments: 0,
      collections: {}
    };

    for (const info of collections) {
      const name = info.name;
      if (name.startsWith('system.')) continue;

      const docs = await db.collection(name).find({}).toArray();
      const outPath = path.join(targetDir, `${name}.json`);
      fs.writeFileSync(outPath, JSON.stringify(docs, null, 2), 'utf-8');

      manifest.collections[name] = docs.length;
      manifest.totalCollections += 1;
      manifest.totalDocuments += docs.length;
    }

    fs.writeFileSync(path.join(targetDir, 'manifest.json'), JSON.stringify(manifest, null, 2), 'utf-8');
    console.log(
      `[Backup Complete] Saved ${manifest.totalDocuments} documents across ${manifest.totalCollections} collections to ${targetDir}`
    );
  } catch (err) {
    console.error('[Backup Error]', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect().catch(() => {});
  }
}

runBackup();
