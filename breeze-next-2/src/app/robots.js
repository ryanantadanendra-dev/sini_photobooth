export default function robots() {
    const baseUrl = 'https://sini-photobooth.vercel.app/'

    return {
        rules: [
            {
                userAgent: '*',
                allow: '/',
                disallow: ['/dashboard/', '/login'],
            },
            {
                userAgent: 'Googlebot',
                allow: '/',
                disallow: ['/dashboard/', '/login'],
            },
        ],
        sitemap: `${baseUrl}/sitemap.xml`,
    }
}
