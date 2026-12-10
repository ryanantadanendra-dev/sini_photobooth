import { MongoClient } from 'mongodb'

const collections = {
    types: 'types',
    blogs: 'blogs',
    portfolios: 'portfolios',
    popup: 'popups',
}

// Koneksi disimpan agar tidak dibuat ulang di setiap request
function getClient() {
    if (!global._mongo) {
        global._mongo = new MongoClient(process.env.MONGODB_URI, {
            serverSelectionTimeoutMS: 5000,
        })
            .connect()
            .catch(error => {
                global._mongo = null
                throw error
            })
    }
    return global._mongo
}

export const getDb = async () =>
    (await getClient()).db(process.env.MONGODB_DB || 'photobooth')

export const isResource = name => Object.hasOwn(collections, name)

export async function getData(resource) {
    const single = resource === 'popup'
    try {
        const db = await getDb()
        const docs = await db
            .collection(collections[resource])
            .find()
            .sort({ created_at: -1 })
            .toArray()
        const data = docs.map(({ _id, ...doc }) =>
            JSON.parse(JSON.stringify({ ...doc, id: _id.toString() })),
        )
        return { data: single ? data[0] || null : data }
    } catch (error) {
        console.error(`[db] ${resource}: ${error.message}`)
        return { data: single ? null : [] }
    }
}
