import nodemailer from 'nodemailer'
import { Invalid } from './files'

export async function sendEmail(body) {
    const lines = ['name', 'email', 'event', 'type'].map(key => {
        const value = String(body[key] || '').trim()
        if (!value || value.length > 255)
            throw new Invalid(`Isian "${key}" wajib diisi`)
        return `${key}: ${value}`
    })
    const { SMTP_USER, SMTP_PASS, CONTACT_TO } = process.env
    if (!SMTP_USER || !SMTP_PASS) throw new Invalid('Email belum dikonfigurasi')

    const mail = nodemailer.createTransport({
        service: 'gmail',
        auth: { user: SMTP_USER, pass: SMTP_PASS },
    })
    await mail.sendMail({
        from: SMTP_USER,
        to: CONTACT_TO || SMTP_USER,
        subject: 'Permintaan booking baru',
        text: lines.join('\n'),
    })
}
