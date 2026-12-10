import { getData, isResource } from '@/lib/db'
import { login, logout, currentUser } from '@/backend/auth'
import { sendEmail } from '@/backend/email'
import * as content from '@/backend/content'
import { Invalid } from '@/backend/files'

export const dynamic = 'force-dynamic'

const json = (body, status = 200) => Response.json(body, { status })
const empty = () => new Response(null, { status: 204 })
const done = (found = true) =>
    found === false
        ? json({ success: false, message: 'Data tidak ditemukan' }, 404)
        : json({ success: true, message: 'Berhasil' }, 201)

async function handle(request, { params }) {
    const path = params.path.join('/')
    const { method } = request

    if (method === 'GET') {
        if (path === 'sanctum/csrf-cookie') return empty()
        if (path === 'api/user') {
            const user = currentUser()
            return user ? json(user) : json({ message: 'Unauthenticated' }, 401)
        }
        const resource = path.replace('api/dashboard/', '')
        if (isResource(resource)) return json(await getData(resource))
        return json({ message: 'Not found' }, 404)
    }

    if (path === 'login') {
        const { email, password } = await request.json()
        if (login(email, password)) return empty()
        return json({ errors: { email: ['Email atau password salah'] } }, 422)
    }
    if (path === 'logout') {
        logout()
        return empty()
    }

    if (path === 'api/send-email') {
        await sendEmail(await request.json())
        return json({ message: 'Email sent!' })
    }

    // Semua perubahan data wajib login
    if (!currentUser()) return json({ message: 'Unauthenticated' }, 401)

    const [, , group, action, ...rest] = path.split('/')
    const form = method === 'DELETE' ? null : await request.formData()
    const name = { type: 'types', blogs: 'blogs' }[group]

    if (name) {
        if (action === 'add' && !rest.length) {
            await content.create(name, form)
            return done()
        }
        if (action === 'delete' && rest.length === 1)
            return done(await content.change(name, rest[0], 'delete'))
        if (action === 'edit') {
            const isImage = rest[0] === 'image'
            const slug = rest[isImage ? 1 : 0]
            return done(await content.change(name, slug, isImage ? 'image' : 'edit', form))
        }
    }
    if (group === 'portfolio' && action === 'add') {
        await content.addPortfolios(form)
        return done()
    }
    if (group === 'portfolio' && action === 'delete')
        return done(await content.deletePortfolio(rest[0]))
    if (group === 'popup') {
        await content.setPopup(form)
        return done()
    }
    return json({ message: 'Not found' }, 404)
}

async function safe(request, context) {
    try {
        return await handle(request, context)
    } catch (error) {
        if (error instanceof Invalid) return json({ message: error.message }, 422)
        console.error(error)
        return json({ message: 'Server error' }, 500)
    }
}

export { safe as GET, safe as POST, safe as PUT, safe as DELETE }
