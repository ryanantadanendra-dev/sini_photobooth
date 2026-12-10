import { fetchList } from './safeFetch'

export async function getBlogs() {
    return { blogs: await fetchList('/api/dashboard/blogs') }
}
