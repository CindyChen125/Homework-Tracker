import type { SupabaseClient } from '@supabase/supabase-js'
import { validateNotice, type WeeklyNotice } from './weekly-notice'

export interface WeeklyNoticeStore {
  read(): Promise<WeeklyNotice | null>
  publish(notice: WeeklyNotice): Promise<WeeklyNotice>
  remove(): Promise<void>
}

function checked<T extends { error: { code?: string } | null }>(result: T, message: string) {
  if (result.error) {
    if (['42P01', 'PGRST205'].includes(result.error.code ?? '')) {
      throw new Error('Weekly Notice needs its Supabase migration.')
    }
    throw new Error(message)
  }
  return result
}

const fields = 'week_number,starts_on,ends_on,body'

export function supabaseWeeklyNoticeStore(sb: SupabaseClient): WeeklyNoticeStore {
  const table = () => sb.from('weekly_notice')
  return {
    async read() {
      return checked(await table().select(fields).eq('id', 1).maybeSingle(), 'Could not load the notice.').data
    },
    async publish(notice) {
      validateNotice(notice)
      return checked(await table().upsert({ id: 1, ...notice }, { onConflict: 'id' }).select(fields).single(),
        'Could not publish the notice.').data!
    },
    async remove() {
      checked(await table().delete().eq('id', 1).select('id').single(), 'Could not remove the notice. Refresh and try again.')
    },
  }
}
