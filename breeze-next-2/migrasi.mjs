// Pindahkan data MySQL (Laravel) + gambar ke MongoDB Atlas.
// Aman dijalankan ulang: data diperbarui, tidak digandakan.
import { readdir, readFile } from 'node:fs/promises'
import path from 'node:path'
import mysql from 'mysql2/promise'
import { MongoClient } from 'mongodb'

const env = process.env
const folder = env.STORAGE_DIR || '../api/storage/app/public'
const mime = {
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.png': 'image/png',
    '.webp': 'image/webp',
}

const sql = await mysql.createConnection({
    host: env.MYSQL_HOST || '127.0.0.1',
    port: Number(env.MYSQL_PORT || 3306),
    user: env.MYSQL_USER || 'root',
    password: env.MYSQL_PASSWORD || '',
    database: env.MYSQL_DATABASE,
})
const mongo = await new MongoClient(env.MONGODB_URI).connect()
const db = mongo.db(env.MONGODB_DB || 'photobooth')

for (const table of ['types', 'blogs', 'portfolios', 'popups']) {
    const [rows] = await sql.query('SELECT * FROM ??', [table])
    for (const { id, ...row } of rows) {
        await db
            .collection(table)
            .updateOne({ mysqlId: id }, { $set: row }, { upsert: true })
    }
    console.log(`${table}: ${rows.length} data`)
}

let total = 0
for (const name of await readdir(folder, { recursive: true })) {
    const type = mime[path.extname(name).toLowerCase()]
    if (!type) continue
    const data = await readFile(path.join(folder, name))
    await db
        .collection('files')
        .updateOne(
            { _id: name.replaceAll('\\', '/') },
            { $set: { type, data } },
            { upsert: true },
        )
    total++
}
console.log(`gambar: ${total} file`)

await sql.end()
await mongo.close()
