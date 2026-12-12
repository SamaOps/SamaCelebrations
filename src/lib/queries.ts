import { queryOptions } from '@tanstack/react-query'
import { supabase } from '@/integrations/supabase/client'
import type { Birthday, CelebrationItem, MemoryNote } from '@/lib/birthdays'

export const birthdaysQuery = queryOptions({
  queryKey: ['birthdays'],
  queryFn: async (): Promise<Birthday[]> => {
    const { data, error } = await supabase
      .from('birthdays')
      .select(
        'id,name,team,birth_month,birth_day,wish_note,photo_url,joined_since',
      )
      .order('birth_day', { ascending: true })
    if (error) throw new Error('Could not load birthdays')
    return data ?? []
  },
})

export const memoryNotesQuery = queryOptions({
  queryKey: ['memory_notes'],
  queryFn: async (): Promise<MemoryNote[]> => {
    const { data, error } = await supabase
      .from('memory_notes')
      .select(
        'id,recipient_name,category,message,photo_url,author_name,is_anonymous,created_at',
      )
      .order('created_at', { ascending: false })
    if (error) throw new Error('Could not load memory notes')
    return data ?? []
  },
})

export const celebrationsQuery = queryOptions({
  queryKey: ['celebrations'],
  queryFn: async (): Promise<CelebrationItem[]> => {
    const { data, error } = await supabase
      .from('celebrations')
      .select(
        'id,celebration_date,title,description,theme_color,image_url,image_urls,created_at',
      )
      .order('created_at', { ascending: false })
    if (error) throw new Error('Could not load celebrations')
    return data ?? []
  },
})

export function themeCardBg(themeColor: string) {
  if (themeColor === 'blush') return 'bg-[#f2dfd8]'
  if (themeColor === 'cream') return 'bg-[#f5ebd9]'
  return 'bg-[#dce7db]'
}
