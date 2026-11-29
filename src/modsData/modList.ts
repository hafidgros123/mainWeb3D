// The recommended mods list (page: /mods). Add, remove or edit entries here, nothing else needs to change.
//
// source  'mine'       = a mod you made
//         'gamebanana' = a mod on GameBanana
//         'nexusmods'  = a mod on Nexus Mods
// url     where the row takes people (opens in a new tab)
// preview a picture shown when someone hovers the mod, for example '/modImages/my-mod-1.webp'
//         (put the file in public/modImages/). Leave '' and a placeholder picture is shown.
//
// Everything below is PLACEHOLDER text and placeholder links: replace it with your real mods.

export type ModSource = 'mine' | 'gamebanana' | 'nexusmods'

export const MOD_SOURCES: Record<ModSource, { label: string }> = {
  mine: { label: 'My mod' },
  gamebanana: { label: 'GameBanana' },
  nexusmods: { label: 'Nexus Mods' },
}

export interface Mod {
  id: string // anything unique
  title: string
  game: string
  source: ModSource
  url: string
  description: string // one short line: why it is worth installing
  preview: string // '' = placeholder picture
}

export const MODS: Mod[] = [
  { id: 'my-mod-1', title: 'My mod one', game: 'Game name', source: 'mine', url: 'https://huggingface.co/puckiest', description: 'Placeholder: what this mod does and why you should install it.', preview: '' },
  { id: 'my-mod-2', title: 'My mod two', game: 'Game name', source: 'mine', url: 'https://huggingface.co/puckiest', description: 'Placeholder: what this mod does and why you should install it.', preview: '' },
  { id: 'gb-mod-1', title: 'GameBanana mod one', game: 'Game name', source: 'gamebanana', url: 'https://gamebanana.com/', description: 'Placeholder: why I recommend this one.', preview: '' },
  { id: 'gb-mod-2', title: 'GameBanana mod two', game: 'Game name', source: 'gamebanana', url: 'https://gamebanana.com/', description: 'Placeholder: why I recommend this one.', preview: '' },
  { id: 'nx-mod-1', title: 'Nexus mod one', game: 'Game name', source: 'nexusmods', url: 'https://www.nexusmods.com/', description: 'Placeholder: why I recommend this one.', preview: '' },
  { id: 'nx-mod-2', title: 'Nexus mod two', game: 'Game name', source: 'nexusmods', url: 'https://www.nexusmods.com/', description: 'Placeholder: why I recommend this one.', preview: '' },
]
