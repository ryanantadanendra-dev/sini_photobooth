/** @type {import('next').NextConfig} */

// Domain gambar mengikuti NEXT_PUBLIC_BACKEND_URL, tidak perlu diedit manual
const backend = new URL(
    process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:8000',
)

const nextConfig = {
    images: {
        remotePatterns: [
            {
                protocol: backend.protocol.replace(':', ''),
                hostname: backend.hostname,
                port: backend.port,
                pathname: '/storage/**',
            },
            { protocol: 'https', hostname: 'i.ytimg.com' },
        ],
    },
}

module.exports = nextConfig
