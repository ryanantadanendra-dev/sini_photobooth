/** @type {import('next').NextConfig} */
const nextConfig = {
    // API dan gambar berada di domain yang sama
    env: { NEXT_PUBLIC_BACKEND_URL: '' },
    images: {
        remotePatterns: [{ protocol: 'https', hostname: 'i.ytimg.com' }],
    },
}

module.exports = nextConfig
