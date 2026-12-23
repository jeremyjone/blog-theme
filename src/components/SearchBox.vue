<template>
  <dialog ref="dialog" aria-label="文章搜索" @click.self="dialog?.close()">
    <div class="panel">
      <div class="query">
        <input
          ref="field"
          v-model="query"
          type="search"
          placeholder="搜索标题、标签或正文…"
          aria-label="搜索标题、标签或正文"
          @keydown.enter.prevent="jump"
        />
        <button @click="dialog?.close()">关闭</button>
      </div>
      <p aria-live="polite">{{ message }}</p>
      <div class="results">
        <a v-for="item in results.slice(0, limit)" :key="item.url" :href="item.url">
          <strong>{{ item.title }}</strong><small>{{ excerpt(item) }}</small>
        </a>
        <button v-if="results.length > limit" @click="limit += 16">显示更多</button>
      </div>
    </div>
  </dialog>
</template>

<script setup lang="ts">
import { computed, watch, onMounted, onUnmounted, shallowRef, useTemplateRef } from 'vue'

interface Entry {
  title: string
  url: string
  category: string
  text: string; source: string
}

// 搜索索引仅在首次打开时加载。
const dialog = useTemplateRef('dialog')
const field = useTemplateRef('field')
const query = shallowRef('')
const entries = shallowRef<Entry[]>([])
const state = shallowRef<'idle' | 'loading' | 'error' | 'ready'>('idle')

const limit = shallowRef(16)
watch(query, () => { limit.value = 16 })
const words = computed(() => query.value.trim().toLowerCase().split(/\s+/).filter(Boolean))
const results = computed(() =>
  entries.value.filter((e) => {
    const source = e.source
    return words.value.every((w) => source.includes(w))
  }),
)
const message = computed(() => {
  if (state.value === 'loading') return '正在加载文章…'
  if (state.value === 'error') return '未能加载索引，请关闭后重试。'
  if (!results.value.length) return '没有找到相关文章，换个关键词试试。'
  return words.value.length ? '找到 ' + results.value.length + ' 篇文章' : '最近发布'
})

function excerpt(item: Entry) {
  const i = item.text.toLowerCase().indexOf(words.value[0] || '')
  return (
    item.category +
    ' · ' +
    (i > 18 ? '…' : '') +
    item.text.slice(Math.max(i - 18, 0), Math.max(i - 18, 0) + 78)
  )
}

async function open() {
  dialog.value?.showModal()
  field.value?.select()
  if (state.value === 'ready' || state.value === 'loading') return
  state.value = 'loading'
  try {
    const response = await fetch('/search.json')
    if (!response.ok) throw Error()
    entries.value = (await response.json()).map((e: Entry) => ({ ...e, source: [e.title,e.category,e.text].join(' ').toLowerCase() }))
    state.value = 'ready'
  } catch {
    state.value = 'error'
  }
}

function jump(event: KeyboardEvent) {
  if (!event.isComposing && results.value[0]) location.assign(results.value[0].url)
}

function shortcut(e: KeyboardEvent) {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault()
    open()
  }
}

onMounted(() => {
  document.getElementById('search')?.addEventListener('click', open)
  document.addEventListener('keydown', shortcut)
})

onUnmounted(() => {
  document.getElementById('search')?.removeEventListener('click', open)
  document.removeEventListener('keydown', shortcut)
})
</script>

<style scoped>
dialog {
  border: 0;
  border-radius: 3px;
  padding: 0;
  width: min(630px, 92vw);
  background: var(--paper);
  color: var(--ink);
  margin: 12vh auto;
  box-shadow: 0 15px 60px #132e2530;
}
dialog::backdrop {
  background: #15291f78;
}
.panel {
  padding: 22px;
}
.query {
  display: flex;
  gap: 10px;
  border-bottom: 1px solid var(--line);
  padding-bottom: 14px;
}
.query:focus-within {
  border-color: var(--orange);
}
input {
  min-width: 0;
  flex: 1;
  background: none;
  border: none;
  outline: none;
  color: inherit;
  font: inherit;
  font-size: 18px;
}
p,
button,
small {
  color: var(--muted);
  font-size: 13px;
}
.results {
  max-height: 50dvh;
  overflow: auto;
}
a {
  padding: 12px;
  display: block;
  border-bottom: 1px solid var(--line);
}
a:hover,
a:focus-visible {
  background: var(--tint);
}
small {
  display: block;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  margin-top: 6px;
}
</style>
