import { getData } from './db'

export default async function getTypes() {
    return { types: await getData('types') }
}
