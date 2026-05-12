<template>
  <div class="app-layout" :data-theme="store.theme">
    <TopNav />
    <div class="main-content">
      <FilePanel v-if="store.showFilePanel" />
      <div class="editor-area">
        <CodeEditor />
        <ConsolePanel v-if="store.showConsole" />
      </div>
      <AiAssistant v-if="store.showAiPanel" />
    </div>
    <SettingsModal v-if="store.showSettings" />
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import { useAppStore } from './stores'
import TopNav from './components/TopNav.vue'
import FilePanel from './components/FilePanel.vue'
import CodeEditor from './components/CodeEditor.vue'
import AiAssistant from './components/AiAssistant.vue'
import ConsolePanel from './components/ConsolePanel.vue'
import SettingsModal from './components/SettingsModal.vue'

const store = useAppStore()

onMounted(async () => {
  await store.loadProviders()
  await store.loadFiles()
  if (store.files.length > 0 && !store.currentFile) {
    const welcomeFile = store.files.find(f => f.name === 'welcome.js')
    if (welcomeFile) {
      await store.openFile('welcome.js')
    } else {
      await store.openFile(store.files[0].name)
    }
  }
  store.addConsoleOutput('info', '🚀 WebCoding AI 在线编程工具已就绪')
  store.addConsoleOutput('info', '💡 左侧管理文件 | 右侧AI助手 | 底部运行输出')
})
</script>
