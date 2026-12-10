import { ObjectId } from 'mongodb'
import sanitize from 'sanitize-html'
import { getDb } from '@/lib/db'
import { Invalid, check, isFile, save, remove } from './files'

const slugify = text =>
    text.toLowerCase().normalize('NFKD').replace(/[^a-z0-9\s-]/g, '')
        .trim().replace(/[\s-]+/g, '-')

const clean = html =>
    sanitize(html, {
        allowedTags: ['p', 'strong', 'em', 'ul', 'ol', 'li', 'a', 'br', 'h2', 'h3'],
        allowedAttributes: { a: ['href'] },
    })

function text(form, key, max = 100000, required = true) {
    const value = String(form.get(key) || '').trim()
    if ((required && !value) || value.length > max)
        throw new Invalid(`Isian "${key}" kosong atau terlalu panjang`)
    return value
}

async function uniqueSlug(col, title, ownId) {
    const slug = slugify(title)
    const found = await col.findOne({ slug })
    if (!slug || (found && !found._id.equals(ownId)))
        throw new Invalid('Judul/nama tidak valid atau sudah dipakai')
    return slug
}

const fields = {
    types: form => ({
        name: text(form, 'name', 50),
        subname: text(form, 'subname', 255),
        description: text(form, 'description'),
        vidLink: text(form, 'vidLink', 500, false),
    }),
    blogs: form => ({
        title: text(form, 'title', 100),
        subtitle: text(form, 'subtitle', 150),
        content: clean(text(form, 'content')),
    }),
}
const imageKeys = { types: ['image', 'setupImage'], blogs: ['image'] }

export async function create(name, form) {
    const col = (await getDb()).collection(name)
    const doc = fields[name](form)
    doc.slug = await uniqueSlug(col, doc.name || doc.title)
    const files = imageKeys[name].filter(key => isFile(form.get(key)))
    files.forEach(key => check(form.get(key)))
    for (const key of files) doc[key] = await save(form.get(key), name)
    await col.insertOne({ ...doc, created_at: new Date(), updated_at: new Date() })
}

// action: "edit", "image", atau "delete"
export async function change(name, slug, action, form) {
    const col = (await getDb()).collection(name)
    const old = await col.findOne({ slug })
    if (!old) return false

    if (action === 'delete') {
        await col.deleteOne({ _id: old._id })
        for (const key of imageKeys[name]) await remove(old[key])
        return true
    }

    const update = { updated_at: new Date() }
    if (action === 'edit') {
        Object.assign(update, fields[name](form))
        update.slug = await uniqueSlug(col, update.name || update.title, old._id)
    } else {
        const key = imageKeys[name].find(k => isFile(form.get(k)))
        if (!key) throw new Invalid('Pilih gambar dulu')
        update[key] = await save(form.get(key), name)
    }
    await col.updateOne({ _id: old._id }, { $set: update })
    for (const key of imageKeys[name]) if (update[key]) await remove(old[key])
    return true
}

export async function addPortfolios(form) {
    const files = form.getAll('images[]')
    if (!files.length) throw new Invalid('Pilih gambar dulu')
    files.forEach(check)
    const col = (await getDb()).collection('portfolios')
    for (const file of files)
        await col.insertOne({ image: await save(file, 'portfolios'), created_at: new Date() })
}

export async function deletePortfolio(id) {
    if (!ObjectId.isValid(id)) return false
    const col = (await getDb()).collection('portfolios')
    const old = await col.findOneAndDelete({ _id: new ObjectId(id) })
    await remove(old?.image)
    return Boolean(old)
}

export async function setPopup(form) {
    const col = (await getDb()).collection('popups')
    const old = await col.findOne()
    const image = await save(form.get('image'), 'popup')
    await col.updateOne(
        { _id: old?._id || new ObjectId() },
        { $set: { image }, $setOnInsert: { created_at: new Date() } },
        { upsert: true },
    )
    await remove(old?.image)
}
