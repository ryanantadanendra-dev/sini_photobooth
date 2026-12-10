// Pindahkan tabel users. Hash password Laravel (bcrypt) disalin apa adanya.
import mysql from 'mysql2/promise'
import { MongoClient } from 'mongodb'

const env = process.env
const sql = await mysql.createConnection({
    host: env.MYSQL_HOST || '127.0.0.1',
    port: Number(env.MYSQL_PORT || 3306),
    user: env.MYSQL_USER || 'root',
    password: env.MYSQL_PASSWORD || '',
    database: env.MYSQL_DATABASE,
})
const mongo = await new MongoClient(env.MONGODB_URI).connect()
const users = mongo.db(env.MONGODB_DB || 'photobooth').collection('users')

const [rows] = await sql.query('SELECT name, email, password FROM users')
for (const row of rows) {
    await users.updateOne({ email: row.email }, { $set: row }, { upsert: true })
    console.log(`dipindahkan: ${row.email}`)
}

await sql.end()
await mongo.close()
