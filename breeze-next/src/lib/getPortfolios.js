import { fetchList } from './safeFetch'

export default async function getPortfolios() {
    return { portfolios: await fetchList('/api/dashboard/portfolios') }
}
