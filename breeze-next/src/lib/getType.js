import { fetchList } from './safeFetch'

export default async function getTypes() {
    return { types: await fetchList('/api/dashboard/types') }
}
