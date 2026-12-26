import { readFileSync, existsSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import assert from 'node:assert/strict'

const read = (path) => readFileSync(join('dist', path), 'utf8')
const posts = JSON.parse(read('search.json'))
assert.equal(new Set(posts.map((p) => p.url)).size, posts.length)
for (const post of posts) {
  assert.match(post.url, /^\/posts\/[1-9][0-9]*\/$/)
  const html = read(post.url + 'index.html')
  assert.ok(html.includes('class="prose"'))
  assert.ok(html.includes(`id="artalk" data-key="${post.url}"`), post.url)
  assert.ok(!html.includes('class="giscus"'), post.url)
}
for (const path of [
  'index.html',
  '404.html',
  'archives/index.html',
  'tags/index.html',
  'categories/index.html',
  'feed.xml',
  'sitemap-index.xml',
])
  assert.ok(read(path).length)
for (const path of readdirSync('dist', { recursive: true }).filter((p) => p.endsWith('.html'))) {
  const html = read(path)
  for (const match of html.matchAll(/(?:href|src)="(\/(?!\/)[^"#?]*)/g)) {
    const url = decodeURIComponent(match[1])
    const file = join('dist', url, url.endsWith('/') ? 'index.html' : '')
    assert.ok(existsSync(file), path + ' → ' + url)
  }
}
console.log('Verified ' + posts.length + ' posts and root-relative links.')

if (process.env.BLOG_POSTS) {
  const { validate } = await import('./validate.mjs')
  const expected = validate(process.env.BLOG_POSTS)
  assert.deepEqual(posts.map(p=>p.url).sort(), expected)
  assert.deepEqual(readdirSync('dist/posts').map(id=>'/posts/'+id+'/').sort(), expected)
  assert.equal(read('feed.xml').match(/<item>/g)?.length,expected.length)
  const tags=JSON.parse(read('tags.json'))
  assert.equal(tags.reduce((n,t)=>n+t.primary.length,0) <= expected.length,true)
  console.log('Verified content manifest, RSS and '+tags.length+' tags.')
}
