import { articles, link, preview } from '../lib/blog'
export async function GET() {
  const posts = await articles()
  return Response.json(
    posts.map((p) => ({
      title: p.data.title,
      url: link(p),
      category: p.data.category,
      text: [...p.data.tags, preview(p), p.body]
        .join(' ')
        .replace(/<[^>]*>|[\x60#*_>]/g, '')
        .replace(/\s+/g, ' '),
    })),
  )
}
