import { normalizeTags } from './tags'
import { getCollection, type CollectionEntry } from 'astro:content'
export type Post = CollectionEntry<'posts'>
export type Group = 'categories' | 'tags'
export const sections = { categories: '分类', tags: '标签' }
export const link = (p: Post) => '/posts/' + p.data.id + '/'
export const date = (d: Date) => new Date(d.getTime() + 8 * 3600000).toISOString().slice(0, 10)
export const minutes = (p: Post) => Math.max(1, Math.ceil((p.body?.length ?? 0) / 450))
export const groupLink = (kind: Group, name: string) =>
  '/' + kind + '/' + encodeURIComponent(slug(name)) + '/'
export function slug(name: string) {
  return (
    name
      .trim()
      .toLowerCase()
      .replace(/#/g, '-sharp')
      .replace(/\+/g, '-plus')
      .replace(/[^\p{L}\p{N}]+/gu, '-')
      .replace(/^-|-$/g, '') || 'term'
  )
}
export async function articles() {
  const posts = await getCollection('posts', ({ data }) => !data.draft)
  const ids = new Set<number>()
  for (const { data } of posts) {
    if (ids.has(data.id)) throw Error('重复的文章 ID ' + data.id)
    ids.add(data.id)
  }
  posts.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf() || b.data.id - a.data.id)
  return normalizeTags(posts)
}
export function groups(posts: Post[], kind: Group) {
  const map = new Map<string, Post[]>()
  const paths = new Map<string, string>()
  for (const post of posts) {
    const names = kind === 'tags' ? post.data.tags : [post.data.category]
    for (const name of new Set(names)) {
      const path = slug(name)
      if (paths.has(path) && paths.get(path) !== name)
        throw Error('分类或标签路径冲突 ' + name + ' / ' + paths.get(path))
      paths.set(path, name)
      if (!map.has(name)) map.set(name, [])
      map.get(name)!.push(post)
    }
  }
  return [...map].sort((a, b) => b[1].length - a[1].length)
}
export function preview(p: Post) {
  return (
    p.data.description ||
    p.body
      ?.replace(/<[^>]+>|[\x60#*_>]/g, '')
      .trim()
      .slice(0, 100) ||
    ''
  )
}
