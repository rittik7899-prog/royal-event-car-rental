/**
 * utils/storage.js
 * Thread-safe JSON file storage.
 * On Vercel (read-only filesystem), writable files like enquiries.json use /tmp.
 */

const fs = require('fs').promises;
const path = require('path');

const DATA_DIR = path.join(__dirname, '..', 'data');
const IS_VERCEL = Boolean(process.env.VERCEL);
const WRITABLE_FILES = new Set(['enquiries.json']);
const writeQueues = new Map();

function resolveReadPath(filename) {
  if (IS_VERCEL && WRITABLE_FILES.has(filename)) {
    return path.join('/tmp', filename);
  }
  return path.join(DATA_DIR, filename);
}

function resolveWritePath(filename) {
  if (IS_VERCEL) {
    return path.join('/tmp', filename);
  }
  return path.join(DATA_DIR, filename);
}

/**
 * Reads and parses a JSON file. Falls back to bundled /data on Vercel /tmp miss.
 * @param {string} filename
 * @param {any} fallback
 * @returns {Promise<any>}
 */
async function readJson(filename, fallback = []) {
  const filePath = resolveReadPath(filename);
  try {
    const raw = await fs.readFile(filePath, 'utf8');
    if (!raw.trim()) return fallback;
    return JSON.parse(raw);
  } catch (err) {
    if (err.code === 'ENOENT') {
      if (IS_VERCEL && WRITABLE_FILES.has(filename)) {
        try {
          const seedRaw = await fs.readFile(path.join(DATA_DIR, filename), 'utf8');
          const parsed = seedRaw.trim() ? JSON.parse(seedRaw) : fallback;
          await writeJson(filename, parsed);
          return parsed;
        } catch {
          await writeJson(filename, fallback);
          return fallback;
        }
      }
      await writeJson(filename, fallback);
      return fallback;
    }
    throw err;
  }
}

/**
 * Atomically writes data to a JSON file using a per-file sequential queue.
 * @param {string} filename
 * @param {any} data
 * @returns {Promise<void>}
 */
function writeJson(filename, data) {
  const filePath = resolveWritePath(filename);
  const tempPath = `${filePath}.tmp`;

  const previous = writeQueues.get(filename) || Promise.resolve();
  const next = previous.then(async () => {
    await fs.mkdir(path.dirname(filePath), { recursive: true });
    const serialized = JSON.stringify(data, null, 2);
    await fs.writeFile(tempPath, serialized, 'utf8');
    await fs.rename(tempPath, filePath);
  });

  writeQueues.set(
    filename,
    next.catch(() => {})
  );

  return next;
}

module.exports = {
  readJson,
  writeJson
};
