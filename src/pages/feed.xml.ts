import rss from '@astrojs/rss'
import { articles, link, preview } from '../lib/blog'
import type { APIContext } from 'astro'
export async function GET({ site }: APIContext) {
  return rss({
    title: '代码手记 · Jeremy Jone',
    description: 'Jeremy Jone 的技术手记',
    site: site!,
    items: (await articles()).map((p) => ({
      title: p.data.title,
      pubDate: p.data.date,
      link: link(p),
      description: preview(p),
      categories: [p.data.category, ...p.data.tags],
    })),
  })
}
