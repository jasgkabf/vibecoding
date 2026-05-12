<template>
  <div class="file-panel">
    <div class="file-panel-header">
      <span>📁 我的代码仓库</span>
      <button @click="showNewFile = !showNewFile" title="新建文件">➕</button>
    </div>
    <div v-if="showNewFile" class="new-file-input">
      <input
        v-model="newFileName"
        placeholder="文件名"
        @keyup.enter="createFile"
        ref="newFileInput"
      />
      <select v-model="newFileExt">
        <option value=".js">JS</option>
        <option value=".html">HTML</option>
        <option value=".css">CSS</option>
        <option value=".ts">TS</option>
        <option value=".py">Python</option>
        <option value=".java">Java</option>
        <option value=".json">JSON</option>
      </select>
      <button @click="createFile" class="primary" style="padding:4px 8px;font-size:12px">✓</button>
    </div>
    <div class="file-list">
      <div
        v-for="file in store.files"
        :key="file.name"
        class="file-item"
        :class="{ active: store.currentFile?.name === file.name }"
        @click="openFile(file.name)"
      >
        <div class="file-name">
          <span>{{ getFileEmoji(file.ext) }}</span>
          <template v-if="renaming === file.name">
            <input
              class="rename-input"
              v-model="renameValue"
              @keyup.enter="doRename(file.name)"
              @blur="doRename(file.name)"
              @keyup.escape="renaming = ''"
              ref="renameInput"
            />
          </template>
          <template v-else>
            <span class="file-label">{{ file.name }}</span>
            <span class="file-lang">{{ file.language }}</span>
          </template>
        </div>
        <div class="file-actions">
          <button @click.stop="startRename(file.name)" title="重命名">✏️</button>
          <button @click.stop="confirmDelete(file.name)" title="删除">🗑️</button>
        </div>
      </div>
      <div v-if="!store.files.length" class="empty-state" style="padding:30px 0">
        <span>📂</span>
        <span>暂无文件</span>
        <span style="font-size:12px">点击 ➕ 新建</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, nextTick } from 'vue'
import { useAppStore } from '../stores'
const store = useAppStore()

const showNewFile = ref(false)
const newFileName = ref('')
const newFileExt = ref('.js')
const newFileInput = ref(null)
const renaming = ref('')
const renameValue = ref('')
const renameInput = ref(null)

function getFileEmoji(ext) {
  const map = {
    '.html': '🌐', '.css': '🎨', '.js': '📜', '.ts': '📘',
    '.py': '🐍', '.java': '☕', '.json': '📋', '.md': '📝',
    '.txt': '📄', '.jsx': '⚛️', '.tsx': '⚛️', '.vue': '💚'
  }
  return map[ext] || '📄'
}

async function openFile(name) {
  await store.openFile(name)
}

async function createFile() {
  const name = newFileName.value.trim()
  if (!name) return
  const fullName = name.includes('.') ? name : name + newFileExt.value
  await store.saveFile(fullName, '')
  await store.openFile(fullName)
  newFileName.value = ''
  showNewFile.value = false
}

function startRename(name) {
  renaming.value = name
  renameValue.value = name
  nextTick(() => {
    if (renameInput.value) renameInput.value[0]?.focus()
  })
}

async function doRename(oldName) {
  const newName = renameValue.value.trim()
  if (newName && newName !== oldName) {
    await store.renameFile(oldName, newName)
  }
  renaming.value = ''
}

async function confirmDelete(name) {
  if (confirm(`确定删除文件 ${name} 吗？`)) {
    await store.deleteFile(name)
  }
}
</script>
