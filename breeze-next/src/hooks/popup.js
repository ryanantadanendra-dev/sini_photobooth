import useSWR from 'swr'
import axios from '@/lib/axios'
import { fetchItem } from '@/lib/safeFetch'

export const usePopup = () => {
    const csrf = () => axios.get('/sanctum/csrf-cookie')

    const { data: popup, mutate } = useSWR('api/dashboard/popup', () =>
        fetchItem('/api/dashboard/popup'),
    )

    const edit = async (id, formData) => {
        await csrf()

        const data = new FormData()
        data.append('image', formData?.image)

        const response = await axios.post(
            `/api/dashboard/popup/edit/${id}`,
            data,
            {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            },
        )

        if (response.status === 201) mutate()

        return response
    }

    return {
        popup,
        edit,
    }
}
