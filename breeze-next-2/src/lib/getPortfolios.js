import { getData } from './db'

export default async function getPortfolios() {
    return { portfolios: await getData('portfolios') }
}
