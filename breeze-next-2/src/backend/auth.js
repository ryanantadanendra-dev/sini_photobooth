import { createHmac, createHash, timingSafeEqual } from 'crypto'
import { cookies } from 'next/headers'

const NAME = 'admin_session'
const MAX_AGE = 60 * 60 * 8

const sign = value =>
    createHmac('sha256', process.env.AUTH_SECRET).update(value).digest('hex')
const same = (a, b) =>
    timingSafeEqual(
        createHash('sha256').update(String(a)).digest(),
        createHash('sha256').update(String(b)).digest(),
    )
const configured = () =>
    process.env.AUTH_SECRET &&
    process.env.ADMIN_EMAIL &&
    process.env.ADMIN_PASSWORD

export function login(email, password) {
    if (!configured()) return false
    const ok =
        same(email, process.env.ADMIN_EMAIL) &
        same(password, process.env.ADMIN_PASSWORD)
    if (!ok) return false
    const expires = String(Date.now() + MAX_AGE * 1000)
    cookies().set(NAME, `${expires}.${sign(expires)}`, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
        maxAge: MAX_AGE,
    })
    return true
}

export const logout = () => cookies().delete(NAME)

export function currentUser() {
    const [expires, mac] = (cookies().get(NAME)?.value || '').split('.')
    if (!configured() || !mac || !same(mac, sign(expires))) return null
    if (Number(expires) < Date.now()) return null
    return {
        name: 'Admin',
        email: process.env.ADMIN_EMAIL,
        email_verified_at: new Date(0),
    }
}
