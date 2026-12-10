'use client'

import useSWR from 'swr'
import axios from '@/lib/axios'
import { fetchList } from '@/lib/safeFetch'
import { useCallback } from 'react'

export const useType = () => {
    const csrf = useCallback(async () => {
        await axios.get('/sanctum/csrf-cookie')
    }, [])

    const { data: types, mutate } = useSWR('/api/dashboard/types', () =>
        fetchList('/api/dashboard/types'),
    )

    const add = async formData => {
        await csrf()

        const data = new FormData()

        data.append('name', formData.name)
        data.append('subname', formData.subname)
        data.append('description', formData.description)
        data.append('vidLink', formData.vidLink)
        data.append('image', formData.image)
        data.append('setupImage', formData.setupImage)

        const response = await axios.post('/api/dashboard/type/add', data, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        })

        if (response.status === 201) mutate()

        return response
    }

    const deleteData = async slug => {
        await csrf()

        const response = await axios.delete(
            `/api/dashboard/type/delete/${slug}`,
        )

        if (response.status === 201) mutate()

        return response
    }

    const edit = async (slug, formData) => {
        await csrf()

        const data = new FormData()

        data.append('name', formData.name)
        data.append('subname', formData.subname)
        data.append('description', formData.description)
        data.append('vidLink', formData.vidLink)
        data.append('_method', 'PUT')

        const response = await axios.post(
            `/api/dashboard/type/edit/${slug}`,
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

    const editImage = async (slug, formData) => {
        await csrf()

        const data = new FormData()

        if (formData.image) {
            data.append('image', formData.image)
        } else if (formData.setupImage) {
            data.append('setupImage', formData.setupImage)
        }
        data.append('_method', 'PUT')

        const response = await axios.post(
            `/api/dashboard/type/edit/image/${slug}`,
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

    const deleteImage = async (slug, index) => {
        await csrf()

        const response = await axios.put(
            `/api/dashboard/type/delete/setupimage/${slug}/${index}`,
        )

        if (response.status === 201) mutate()

        return response
    }

    // Backend menyimpan satu setup image: upload baru menggantikan yang lama
    const addImage = (slug, formData) =>
        editImage(slug, {
            setupImage: formData.setupImage || formData.setupImages?.[0],
        })

    return {
        types,
        add,
        deleteData,
        edit,
        editImage,
        deleteImage,
        addImage,
    }
}
