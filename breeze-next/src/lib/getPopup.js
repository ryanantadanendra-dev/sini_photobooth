import { fetchItem } from './safeFetch'

export default async function getPopup() {
    return { popup: await fetchItem('/api/dashboard/popup') }
}
