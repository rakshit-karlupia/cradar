import fs from 'node:fs/promises';
import path from 'node:path';
import type { CradrDatabase } from '@/types/database';
import { INITIAL_SEED_DATA } from './seed-data';

const DATA_DIR = process.env.VERCEL
  ? path.join('/tmp', 'cradr-data')
  : path.join(process.cwd(), '.data');
const DB_PATH = path.join(DATA_DIR, 'cradr-db.json');

let writeLock: Promise<void> = Promise.resolve();

async function ensureDbExists(): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    await fs.access(DB_PATH);
  } catch {
    await fs.writeFile(DB_PATH, JSON.stringify(INITIAL_SEED_DATA, null, 2), 'utf8');
  }
}

export async function readLocalDb(): Promise<CradrDatabase> {
  await ensureDbExists();
  const raw = await fs.readFile(DB_PATH, 'utf8');
  return JSON.parse(raw) as CradrDatabase;
}

export async function mutateLocalDb<T>(
  mutator: (db: CradrDatabase) => T | Promise<T>
): Promise<T> {
  const previousLock = writeLock;
  let release!: () => void;
  writeLock = new Promise<void>((resolve) => {
    release = resolve;
  });

  await previousLock;
  try {
    const db = await readLocalDb();
    const result = await mutator(db);
    const tmpPath = `${DB_PATH}.${Date.now()}.tmp`;
    await fs.writeFile(tmpPath, JSON.stringify(db, null, 2), 'utf8');
    await fs.rename(tmpPath, DB_PATH);
    return result;
  } finally {
    release();
  }
}
