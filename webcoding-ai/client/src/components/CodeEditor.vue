<template>
  <div class="editor-area">
    <div class="editor-toolbar">
      <div class="toolbar-left">
        <select v-model="store.currentLanguage" style="font-size:12px;padding:3px 6px">
          <option>JavaScript</option>
          <option>TypeScript</option>
          <option>HTML</option>
          <option>CSS</option>
          <option>Python</option>
          <option>Java</option>
          <option>JSON</option>
          <option>Markdown</option>
        </select>
        <span v-if="store.currentFile">📄 {{ store.currentFile.name }}</span>
        <span v-else>📄 未保存文件</span>
      </div>
      <div class="toolbar-right">
        <button @click="formatCode" title="格式化代码">🧹 格式化</button>
        <button @click="saveCurrentFile" title="保存文件">💾 保存</button>
        <button @click="store.showConsole = !store.showConsole" :style="{ opacity: store.showConsole ? 1 : 0.5 }" title="控制台">📟</button>
      </div>
    </div>
    <div class="editor-container" ref="editorContainer"></div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch, nextTick } from 'vue'
import { useAppStore } from '../stores'

const store = useAppStore()
const editorContainer = ref(null)
let editor = null
let saveTimer = null

onMounted(async () => {
  await nextTick()
  initEditor()
})

onUnmounted(() => {
  if (editor) editor.dispose()
  if (saveTimer) clearTimeout(saveTimer)
})

function initEditor() {
  if (!editorContainer.value) return

  const monaco = window.monaco
  if (!monaco) {
    loadMonaco()
    return
  }
  createEditor(monaco)
}

function loadMonaco() {
  const script = document.createElement('script')
  script.src = 'https://cdn.jsdelivr.net/npm/monaco-editor@0.45.0/min/vs/loader.js'
  script.onload = () => {
    window.require.config({
      paths: { vs: 'https://cdn.jsdelivr.net/npm/monaco-editor@0.45.0/min/vs' }
    })
    window.require(['vs/editor/editor.main'], (monaco) => {
      window.monaco = monaco
      defineTheme(monaco)
      createEditor(monaco)
    })
  }
  document.head.appendChild(script)
}

function defineTheme(monaco) {
  monaco.editor.defineTheme('webcoding-dark', {
    base: 'vs-dark',
    inherit: true,
    rules: [],
    colors: {
      'editor.background': '#1a1b26',
      'editor.foreground': '#c0caf5',
      'editorLineNumber.foreground': '#3b4261',
      'editorLineNumber.activeForeground': '#7aa2f7',
      'editor.selectionBackground': '#3b426180',
      'editor.lineHighlightBackground': '#24283b',
      'editorCursor.foreground': '#7aa2f7'
    }
  })
  monaco.editor.defineTheme('webcoding-light', {
    base: 'vs',
    inherit: true,
    rules: [],
    colors: {
      'editor.background': '#ffffff',
      'editor.foreground': '#343b58',
      'editorLineNumber.foreground': '#c0c0c0',
      'editorLineNumber.activeForeground': '#3b5998',
      'editor.selectionBackground': '#add6ff80',
      'editor.lineHighlightBackground': '#f5f5f5',
      'editorCursor.foreground': '#3b5998'
    }
  })
}

function createEditor(monaco) {
  if (editor) editor.dispose()

  const theme = store.theme === 'dark' ? 'webcoding-dark' : 'webcoding-light'

  editor = monaco.editor.create(editorContainer.value, {
    value: store.currentCode,
    language: store.monacoLang,
    theme,
    fontSize: store.fontSize,
    minimap: { enabled: false },
    automaticLayout: true,
    lineNumbers: 'on',
    scrollBeyondLastLine: false,
    wordWrap: 'on',
    tabSize: 2,
    renderWhitespace: 'selection',
    smoothScrolling: true,
    cursorBlinking: 'smooth',
    cursorSmoothCaretAnimation: 'on',
    padding: { top: 10 },
    suggestOnTriggerCharacters: true,
    quickSuggestions: true,
    folding: true,
    bracketPairColorization: { enabled: true }
  })

  editor.onDidChangeModelContent(() => {
    store.currentCode = editor.getValue()
    if (store.autoSave && store.currentFile) {
      if (saveTimer) clearTimeout(saveTimer)
      saveTimer = setTimeout(() => {
        store.saveFile()
      }, 2000)
    }
  })

  editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyS, () => {
    saveCurrentFile()
  })
}

watch(() => store.theme, (val) => {
  const monaco = window.monaco
  if (monaco && editor) {
    monaco.editor.setTheme(val === 'dark' ? 'webcoding-dark' : 'webcoding-light')
  }
})

watch(() => store.fontSize, (val) => {
  if (editor) editor.updateOptions({ fontSize: val })
})

watch(() => store.monacoLang, (val) => {
  const monaco = window.monaco
  if (monaco && editor) {
    const model = editor.getModel()
    if (model) monaco.editor.setModelLanguage(model, val)
  }
})

watch(() => store.currentCode, (val) => {
  if (editor && editor.getValue() !== val) {
    editor.setValue(val || '')
  }
})

function saveCurrentFile() {
  if (!store.currentFile) {
    const name = prompt('请输入文件名：', 'untitled.js')
    if (!name) return
    store.newFile(name)
  }
  store.saveFile()
  store.addConsoleOutput('info', `💾 文件 ${store.currentFile?.name || '未命名'} 已保存`)
}

function formatCode() {
  if (!editor) return
  editor.getAction('editor.action.formatDocument')?.run()
}
</script>
