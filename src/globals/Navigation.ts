import type { ArrayField, GlobalConfig } from 'payload'

import { anyone, isEditor } from '@/access/roles'
import { revalidateGlobal } from '@/hooks/revalidate'

const links = (name: string, maxRows: number, description?: string): ArrayField => ({
  name,
  type: 'array',
  maxRows,
  admin: { description },
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'label', type: 'text', required: true },
        {
          name: 'href',
          type: 'text',
          required: true,
          admin: { description: 'A site path like /events, or a full https:// link.' },
        },
      ],
    },
  ],
})

export const Navigation: GlobalConfig = {
  slug: 'navigation',
  admin: { group: 'Pages' },
  access: { read: anyone, update: isEditor },
  hooks: { afterChange: [revalidateGlobal] },
  fields: [
    links('headerLinks', 5, 'Shown in the header on screens 1024 px and wider (laptops and desktops). Phones and tablets use the menu.'),
    links('menuLinks', 8, 'The large links in the full-screen menu.'),
    {
      name: 'footerColumns',
      type: 'array',
      maxRows: 4,
      fields: [{ name: 'title', type: 'text', required: true }, links('links', 6)],
    },
  ],
}
