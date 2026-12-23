import { articles, groups, groupLink } from '../lib/blog'

export async function GET() {
  const posts = await articles()
  return Response.json(
    groups(posts, 'tags').map(([name, items]) => ({
      name,
      url: groupLink('tags', name),
      count: items.length,
      primary: items.filter((p) => p.data.tags[0] === name).map((p) => p.data.id),
      posts: items.map((p) => p.data.id),
      categories: [...new Set(items.map((p) => p.data.category))],
    })),
  )
}
