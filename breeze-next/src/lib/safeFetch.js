import axios from './axios'

// Selalu mengembalikan { data: [...] }, walaupun backend mati
// atau membalas HTML (bukan JSON).
export async function fetchList(url) {
    try {
        const res = await axios.get(url, { timeout: 8000 })
        if (Array.isArray(res.data?.data)) return res.data
        console.error(`[api] ${url}: respons bukan JSON yang diharapkan`)
    } catch (error) {
        console.error(`[api] ${url}: ${error.message}`)
    }
    return { data: [] }
}

// Untuk data tunggal (popup): { data: {...} } atau { data: null }
export async function fetchItem(url) {
    try {
        const res = await axios.get(url, { timeout: 8000 })
        if (res.data?.data) return res.data
        console.error(`[api] ${url}: data kosong atau bukan JSON`)
    } catch (error) {
        console.error(`[api] ${url}: ${error.message}`)
    }
    return { data: null }
}
