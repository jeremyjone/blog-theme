import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { parse } from 'yaml'

export function validate(dir) {
  const ids = new Set()
  const published = []
  for (const path of readdirSync(dir, { recursive: true }).filter(f=>f.endsWith('.md'))) {
    const raw = readFileSync(join(dir,path),'utf8')
    const front = raw.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/)
    assert.ok(front, path)
    const p = parse(front[1])
    assert.ok(Number.isSafeInteger(p.id) && p.id > 0 && !ids.has(p.id),path)
    ids.add(p.id)
    assert.match(p.date,/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\+08:00$/,path)
    assert.equal(path.replaceAll('\\','/'),p.date.slice(0,4)+'/'+p.id+'.md')
    assert.ok(typeof p.draft==='boolean' && Array.isArray(p.tags) && ['码字','折腾','杂谈'].includes(p.category),path)
    if (!p.draft) {
      assert.ok(raw.slice(front[0].length).trim(),path)
      published.push('/posts/'+p.id+'/')
    }
  }
  assert.ok(published.length,'禁止发布空站')
  const next=Number(readFileSync(join(dir,'../next-id.txt'),'utf8'))
  assert.ok(Number.isSafeInteger(next) && next>Math.max(...ids),'请更新 next-id.txt')
  return published.sort()
}
