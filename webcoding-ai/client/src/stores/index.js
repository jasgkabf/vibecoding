import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { fileApi, aiApi } from '../utils/api'

export const useAppStore = defineStore('app', () => {
  const theme = ref(localStorage.getItem('wc-theme') || 'dark')
  const fontSize = ref(parseInt(localStorage.getItem('wc-fontSize')) || 16)
  const autoSave = ref(localStorage.getItem('wc-autoSave') !== 'false')
  const currentProvider = ref(localStorage.getItem('wc-provider') || 'deepseek')
  const providers = ref({})

  const files = ref([])
  const currentFile = ref(null)
  const currentCode = ref('')
  const currentLanguage = ref('JavaScript')
  const consoleOutput = ref([])
  const aiMessages = ref([])
  const aiLoading = ref(false)
  const showSettings = ref(false)
  const showFilePanel = ref(true)
  const showAiPanel = ref(true)
  const showConsole = ref(true)

  const languageMap = {
    '.html': 'HTML', '.css': 'CSS', '.js': 'JavaScript',
    '.ts': 'TypeScript', '.py': 'Python', '.java': 'Java',
    '.json': 'JSON', '.md': 'Markdown', '.txt': 'Text',
    '.jsx': 'JavaScript', '.tsx': 'TypeScript', '.vue': 'Vue'
  }

  const monacoLanguageMap = {
    'HTML': 'html', 'CSS': 'css', 'JavaScript': 'javascript',
    'TypeScript': 'typescript', 'Python': 'python', 'Java': 'java',
    'JSON': 'json', 'Markdown': 'markdown', 'Text': 'plaintext',
    'Vue': 'html', 'JSX': 'javascript', 'TSX': 'typescript'
  }

  const monacoLang = computed(() => monacoLanguageMap[currentLanguage.value] || 'plaintext')

  function toggleTheme() {
    theme.value = theme.value === 'dark' ? 'light' : 'dark'
    localStorage.setItem('wc-theme', theme.value)
  }

  function setFontSize(size) {
    fontSize.value = size
    localStorage.setItem('wc-fontSize', size)
  }

  function setAutoSave(val) {
    autoSave.value = val
    localStorage.setItem('wc-autoSave', val)
  }

  function setProvider(p) {
    currentProvider.value = p
    localStorage.setItem('wc-provider', p)
  }

  async function loadProviders() {
    try {
      const res = await aiApi.getProviders()
      providers.value = res.providers || {}
    } catch (e) {
      console.error('加载AI模型列表失败', e)
    }
  }

  async function loadFiles() {
    try {
      const res = await fileApi.list()
      files.value = res.files || []
    } catch (e) {
      console.error('加载文件列表失败', e)
    }
  }

  async function openFile(filename) {
    try {
      const res = await fileApi.read(filename)
      currentFile.value = res.file
      currentCode.value = res.content
      currentLanguage.value = res.file.language || 'Text'
    } catch (e) {
      console.error('打开文件失败', e)
    }
  }

  async function saveFile(filename, content) {
    const name = filename || currentFile.value?.name
    if (!name) return
    try {
      const res = await fileApi.save(name, content || currentCode.value)
      if (!currentFile.value) {
        currentFile.value = res.file
      }
      await loadFiles()
      return res
    } catch (e) {
      console.error('保存文件失败', e)
    }
  }

  async function deleteFile(filename) {
    try {
      await fileApi.delete(filename)
      if (currentFile.value?.name === filename) {
        currentFile.value = null
        currentCode.value = ''
        currentLanguage.value = 'JavaScript'
      }
      await loadFiles()
    } catch (e) {
      console.error('删除文件失败', e)
    }
  }

  async function renameFile(oldName, newName) {
    try {
      await fileApi.rename(oldName, newName)
      if (currentFile.value?.name === oldName) {
        currentFile.value = { ...currentFile.value, name: newName }
      }
      await loadFiles()
    } catch (e) {
      console.error('重命名文件失败', e)
    }
  }

  function newFile(filename) {
    const ext = filename.includes('.') ? '' : '.js'
    const fullName = filename + ext
    currentFile.value = { name: fullName, language: languageMap[ext] || 'Text', ext, size: 0 }
    currentCode.value = ''
    currentLanguage.value = languageMap[ext] || 'Text'
  }

  function addConsoleOutput(type, text) {
    consoleOutput.value.push({
      type,
      text,
      time: new Date().toLocaleTimeString()
    })
  }

  function clearConsole() {
    consoleOutput.value = []
  }

  async function runCode() {
    const code = currentCode.value
    const lang = currentLanguage.value
    if (!code.trim()) {
      addConsoleOutput('warn', '没有可运行的代码')
      return
    }
    addConsoleOutput('info', `▶ 正在运行 ${lang} 代码...`)
    try {
      const res = await codeApi.run(code, lang)
      const result = res.result
      if (result.success) {
        if (result.output) addConsoleOutput('log', result.output)
        if (result.html) addConsoleOutput('html', result.html)
        addConsoleOutput('success', '✅ 代码运行成功')
      } else {
        if (result.error) addConsoleOutput('error', result.error)
        if (result.output) addConsoleOutput('log', result.output)
        addConsoleOutput('error', '❌ 代码运行出错')
      }
    } catch (e) {
      addConsoleOutput('error', `❌ 运行失败: ${e.message}`)
    }
  }

  async function sendAiMessage(content) {
    if (!content.trim()) return
    aiMessages.value.push({ role: 'user', content })
    aiLoading.value = true
    try {
      const msgs = aiMessages.value.map(m => ({ role: m.role, content: m.content }))
      const res = await aiApi.chat(msgs, currentProvider.value)
      aiMessages.value.push({ role: 'assistant', content: res.content })
    } catch (e) {
      aiMessages.value.push({ role: 'assistant', content: `❌ AI请求失败: ${e.message}` })
    }
    aiLoading.value = false
  }

  async function aiAction(action, extra) {
    const code = currentCode.value
    if (!code.trim()) return
    aiLoading.value = true
    try {
      let res
      switch (action) {
        case 'explain':
          aiMessages.value.push({ role: 'user', content: '🧠 请解释当前代码' })
          res = await aiApi.explain(code, currentProvider.value)
          break
        case 'fixbug':
          aiMessages.value.push({ role: 'user', content: '🔧 请修复当前代码的错误' })
          res = await aiApi.fixbug(code, currentProvider.value, extra)
          break
        case 'refactor':
          aiMessages.value.push({ role: 'user', content: '♻️ 请重构当前代码' })
          res = await aiApi.refactor(code, currentProvider.value)
          break
        case 'comment':
          aiMessages.value.push({ role: 'user', content: '📝 请为当前代码添加注释' })
          res = await aiApi.comment(code, currentProvider.value)
          break
        case 'convert':
          aiMessages.value.push({ role: 'user', content: `🔄 请将当前代码转换为 ${extra}` })
          res = await aiApi.convert(code, currentProvider.value, currentLanguage.value, extra)
          break
        default:
          aiMessages.value.push({ role: 'user', content: extra || action })
          res = await aiApi.generate(extra || action, code, currentProvider.value)
      }
      aiMessages.value.push({ role: 'assistant', content: res.content })
    } catch (e) {
      aiMessages.value.push({ role: 'assistant', content: `❌ AI请求失败: ${e.message}` })
    }
    aiLoading.value = false
  }

  function clearAiMessages() {
    aiMessages.value = []
  }

  return {
    theme, fontSize, autoSave, currentProvider, providers,
    files, currentFile, currentCode, currentLanguage, consoleOutput,
    aiMessages, aiLoading, showSettings, showFilePanel, showAiPanel, showConsole,
    monacoLang, languageMap,
    toggleTheme, setFontSize, setAutoSave, setProvider,
    loadProviders, loadFiles, openFile, saveFile, deleteFile, renameFile, newFile,
    addConsoleOutput, clearConsole, runCode,
    sendAiMessage, aiAction, clearAiMessages
  }
})
