'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import * as z from 'zod'
import { Upload, Loader2, DollarSign, Type, FileText } from 'lucide-react'
import Image from 'next/image'

const MAX_FILE_SIZE = 5000000 // 5MB
const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp"]

const itemSchema = z.object({
    title: z.string().min(3, 'Title must be at least 3 characters'),
    description: z.string().min(10, 'Description must be at least 10 characters'),
    price: z.coerce.number().min(1, 'Price must be at least $1'),
    image: z
        .any()
        .refine((files) => files?.length == 1, "Image is required.")
        .refine((files) => files?.[0]?.size <= MAX_FILE_SIZE, `Max file size is 5MB.`)
        .refine(
            (files) => ACCEPTED_IMAGE_TYPES.includes(files?.[0]?.type),
            "Only .jpg, .jpeg, .png and .webp formats are supported."
        ),
})

type ItemForm = z.infer<typeof itemSchema>

export default function ListItemPage() {
    const [loading, setLoading] = useState(false)
    const [imagePreview, setImagePreview] = useState<string | null>(null)
    const router = useRouter()
    const supabase = createClient()

    const { register, handleSubmit, formState: { errors }, watch } = useForm<ItemForm>({
        resolver: zodResolver(itemSchema) as any
    })

    // Watch for image changes to update preview
    const imageFile = watch('image')
    if (imageFile && imageFile.length > 0 && !imagePreview) {
        const file = imageFile[0]
        const reader = new FileReader()
        reader.onloadend = () => {
            setImagePreview(reader.result as string)
        }
        reader.readAsDataURL(file)
    }

    const onSubmit = async (values: ItemForm) => {
        setLoading(true)

        try {
            // 1. Get current user
            const { data: { user } } = await supabase.auth.getUser()
            if (!user) throw new Error('You must be logged in to list an item')

            // 2. Upload image
            const file = values.image[0]
            const fileExt = file.name.split('.').pop()
            const fileName = `${Math.random()}.${fileExt}`
            const filePath = `${user.id}/${fileName}`

            const { error: uploadError } = await supabase.storage
                .from('item-images')
                .upload(filePath, file)

            if (uploadError) throw uploadError

            // 3. Get public URL
            const { data: { publicUrl } } = supabase.storage
                .from('item-images')
                .getPublicUrl(filePath)

            // 4. Insert item record
            const { error: dbError } = await supabase
                .from('items')
                .insert({
                    owner_id: user.id,
                    title: values.title,
                    description: values.description,
                    price_per_day: values.price,
                    image_url: publicUrl,
                })

            if (dbError) throw dbError

            router.push('/dashboard')
            router.refresh()
        } catch (error) {
            console.error('Error listing item:', error)
            alert('Failed to list item. Please try again.')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
            <div className="space-y-2 text-center mb-10">
                <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">List your item</h1>
                <p className="text-white/60">Share your gear with the community and start earning.</p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-8 rounded-3xl border border-white/10 bg-white/5 p-8 backdrop-blur-xl">

                {/* Image Upload */}
                <div className="space-y-2">
                    <label className="text-sm font-medium text-white/80">Item Photo</label>
                    <div className={`relative flex flex-col items-center justify-center rounded-xl border-2 border-dashed transition-all ${errors.image ? 'border-red-500/50 bg-red-500/5' : 'border-white/10 bg-white/5 hover:bg-white/10'}`}>
                        {imagePreview ? (
                            <div className="relative aspect-video w-full overflow-hidden rounded-xl">
                                <Image
                                    src={imagePreview}
                                    alt="Preview"
                                    fill
                                    className="object-cover"
                                />
                                <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                                    <p className="text-white text-sm font-medium">Click to change</p>
                                </div>
                            </div>
                        ) : (
                            <div className="flex flex-col items-center justify-center py-12 text-center">
                                <Upload className="h-10 w-10 text-white/40 mb-4" />
                                <p className="text-sm text-white/60">Drag & drop or click to upload</p>
                                <p className="mt-1 text-xs text-white/40">PNG, JPG, WEBP up to 5MB</p>
                            </div>
                        )}
                        <input
                            {...register('image')}
                            type="file"
                            accept="image/*"
                            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                            onChange={(e) => {
                                register('image').onChange(e)
                                if (e.target.files?.[0]) {
                                    const reader = new FileReader()
                                    reader.onload = (ev) => {
                                        setImagePreview(ev.target?.result as string)
                                    }
                                    reader.readAsDataURL(e.target.files[0])
                                }
                            }}
                        />
                    </div>
                    {errors.image && <p className="text-xs text-red-400">{errors.image.message as string}</p>}
                </div>

                {/* Title */}
                <div className="space-y-2">
                    <label className="text-sm font-medium text-white/80">Title</label>
                    <div className="relative group">
                        <Type className="absolute left-3 top-3 h-5 w-5 text-white/20 group-focus-within:text-indigo-400 transition-colors" />
                        <input
                            {...register('title')}
                            className="w-full rounded-xl border border-white/10 bg-white/5 py-2.5 pl-10 pr-4 text-white placeholder-white/20 focus:border-indigo-500/50 focus:outline-none focus:ring-4 focus:ring-indigo-500/10 transition-all"
                            placeholder="e.g. Professional DSLR Camera"
                        />
                    </div>
                    {errors.title && <p className="text-xs text-red-400">{errors.title.message}</p>}
                </div>

                {/* Description */}
                <div className="space-y-2">
                    <label className="text-sm font-medium text-white/80">Description</label>
                    <div className="relative group">
                        <FileText className="absolute left-3 top-3 h-5 w-5 text-white/20 group-focus-within:text-indigo-400 transition-colors" />
                        <textarea
                            {...register('description')}
                            rows={4}
                            className="w-full rounded-xl border border-white/10 bg-white/5 py-2.5 pl-10 pr-4 text-white placeholder-white/20 focus:border-indigo-500/50 focus:outline-none focus:ring-4 focus:ring-indigo-500/10 transition-all resize-none"
                            placeholder="Describe the condition, features, and what's included..."
                        />
                    </div>
                    {errors.description && <p className="text-xs text-red-400">{errors.description.message}</p>}
                </div>

                {/* Price */}
                <div className="space-y-2">
                    <label className="text-sm font-medium text-white/80">Price per day</label>
                    <div className="relative group">
                        <DollarSign className="absolute left-3 top-3 h-5 w-5 text-white/20 group-focus-within:text-indigo-400 transition-colors" />
                        <input
                            {...register('price')}
                            type="number"
                            min="1"
                            className="w-full rounded-xl border border-white/10 bg-white/5 py-2.5 pl-10 pr-4 text-white placeholder-white/20 focus:border-indigo-500/50 focus:outline-none focus:ring-4 focus:ring-indigo-500/10 transition-all"
                            placeholder="0.00"
                        />
                    </div>
                    {errors.price && <p className="text-xs text-red-400">{errors.price.message}</p>}
                </div>

                {/* Submit Button */}
                <button
                    type="submit"
                    disabled={loading}
                    className="w-full rounded-xl bg-indigo-600 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20 hover:bg-indigo-500 hover:scale-[1.02] transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                >
                    {loading ? (
                        <>
                            <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                            Listing Item...
                        </>
                    ) : (
                        'List Item'
                    )}
                </button>
            </form>
        </div>
    )
}
