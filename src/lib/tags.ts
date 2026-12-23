import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { z } from 'astro/zod'
import type { Post } from './blog'

const clean = (s: string) => s.normalize('NFC').trim().replace(/\s+/g, ' ')
const key = (s: string) => clean(s).toLowerCase()

// 只需登记例外，普通新标签直接采用文章中的写法。
export function normalizeTags(posts: Post[]) {
  const file = resolve(process.env.BLOG_POSTS || './posts', 'tags.json')
  const definitions = z
    .record(z.string().trim().min(1), z.array(z.string().trim().min(1)))
    .parse(existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : {})
  const lookup = new Map<string, string>()
  for (const [name, aliases] of Object.entries(definitions)) {
    for (const value of [name, ...aliases]) {
      const previous = lookup.get(key(value))
      if (previous && previous !== clean(name))
        throw Error('标签别名冲突 ' + value + ' → ' + previous + ' / ' + name)
      lookup.set(key(value), clean(name))
    }
  }
  // 按文章时间从早到晚确定大小写，新增文章不改变已用名称。
  for (const post of [...posts].reverse()) {
    for (const tag of post.data.tags) {
      if (!lookup.has(key(tag))) lookup.set(key(tag), clean(tag))
    }
  }
  return posts.map((post) => ({
    ...post,
    data: { ...post.data, tags: [...new Set(post.data.tags.map((t) => lookup.get(key(t))!))] },
  }))
}
