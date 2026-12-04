import type { SupabaseClient } from '@supabase/supabase-js'
import type { ResourceInput, StudyResource } from '../study/types'
import { fetchAllPages } from './pagination'

export interface StudyStore {
  list(): Promise<StudyResource[]>
  save(input: ResourceInput, id?: string): Promise<string>
  remove(id: string): Promise<void>
}

function checked<T extends { error: { code?: string; message: string } | null }>(result: T) {
  if (result.error) {
    if (['42P01', 'PGRST205'].includes(result.error.code ?? '')) {
      throw new Error('Shared resources need the Study Hub database migration.')
    }
    throw new Error(result.error.message)
  }
  return result
}

export function supabaseStudyStore(sb: SupabaseClient): StudyStore {
  const table = () => sb.from('study_resources')
  return {
    async list() {
      return fetchAllPages<StudyResource>(async (from, to) =>
        checked(await table().select('id,author_id,subject_id,unit_id,topic_id,class_group,title,body,practice')
          .order('created_at', { ascending: false }).order('id').range(from, to)).data ?? [])
    },
    async save(input, id) {
      const row = { ...input, title: input.title.trim(), body: input.body.trim() }
      const request = id ? table().update(row).eq('id', id) : table().insert(row)
      return checked(await request.select('id').single()).data!.id as string
    },
    async remove(id) {
      checked(await table().delete().eq('id', id).select('id').single())
    },
  }
}
