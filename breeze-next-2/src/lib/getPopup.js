import { getData } from './db'

export default async function getPopup() {
    return { popup: await getData('popup') }
}
