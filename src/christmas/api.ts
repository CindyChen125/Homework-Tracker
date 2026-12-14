import type { SupabaseClient } from '@supabase/supabase-js'

export const UNLOCK_AT = '2026-12-25T00:00:00+08:00'
export const designs = {
  holly: 'Holly Ribbon',
  star: 'Golden Star',
  snow: 'Snow Silk',
  sugarplum: 'Sugarplum Hatbox',
  candy: 'Candy Cane Parcel',
  midnight: 'Midnight Velvet',
} as const
export type Design = keyof typeof designs
export type Recipient = { id: string; display_name: string; slot: number; is_self: boolean }
export type Ornament = Pick<Recipient, 'slot' | 'display_name' | 'is_self'>
export type OrnamentLink = { slot: number; display_name: string; account_id: string | null }
export type Package = { id: string; design: Design; opened: boolean; reported: boolean }
export type Wish = { sender_name: string; wish: string }
export type Report = Wish & { id: string; recipient_name: string; reason: string; sender_id: string | null; recipient_id: string }

export interface EventState {
  server_now: string
  unlock_at: string
  unlocked: boolean
  participant: { display_name: string; active: boolean } | null
  directory: Recipient[]
  ornaments?: Ornament[]
  star_message?: string | null
  inbox: Package[]
  sent: { id: string; design: Design; recipient_name: string; wish: string }[]
}

export function christmasStore(client: SupabaseClient) {
  async function call<T>(name: string, args?: Record<string, unknown>): Promise<T> {
    const { data, error } = await client.rpc('christmas_2026_' + name, args)
    if (error?.code === 'PGRST202' || error?.code === '42883') throw new Error('Gift exchange setup is pending.')
    if (error) throw new Error(error.code === 'P0001' ? error.message : 'The gift exchange could not complete this request. Try again.')
    return data as T
  }
  return {
    state: () => call<EventState>('state'),
    roster: () => call<OrnamentLink[]>('roster'),
    linkOrnament: (slot: number, account: string | null) =>
      call<void>('link_ornament', { p_slot: slot, p_account: account }),
    send: (recipient: string, design: Design, wish: string) =>
      call<void>('send', { p_recipient: recipient, p_design: design, p_wish: wish }),
    editSent: (id: string, design: Design, wish: string) =>
      call<void>('edit_sent', { p_gift: id, p_design: design, p_wish: wish }),
    removeSent: (id: string) => call<void>('remove_sent', { p_gift: id }),
    open: (id: string) => call<Wish>('open', { p_gift: id }),
    report: (id: string, reason: string) => call<void>('report', { p_gift: id, p_reason: reason }),
    moderation: () => call<Report[]>('moderation'),
  }
}

export type ChristmasStore = ReturnType<typeof christmasStore>
