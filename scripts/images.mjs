import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const map = join(process.env.BLOG_POSTS || 'posts', 'media.json')
const sizes = existsSync(map) ? JSON.parse(readFileSync(map,'utf8')) : {}
if (existsSync('dist/posts')) for (const id of readdirSync('dist/posts')) {
  const file = join('dist/posts',id,'index.html')
  const html = readFileSync(file,'utf8')
  writeFileSync(file,html.replace(/<img\b[^>]*\bsrc="([^"]+)"[^>]*>/g,(tag,src)=>{
    const prefix='https://res.jeremyjone.com/blog/'
    const size=src.startsWith(prefix) && sizes[decodeURIComponent(src.slice(prefix.length).split(/[?#]/)[0])]
    let attrs = tag.includes(' loading=') ? '' : ' loading="lazy"'
    if (!tag.includes(' decoding=')) attrs += ' decoding="async"'
    if (size && size.length===2 && size.every(Number.isSafeInteger) && !/ (width|height)=/.test(tag))
      attrs += ' width="'+size[0]+'" height="'+size[1]+'"'
    return '<img'+attrs+tag.slice(4)
  }))
}
