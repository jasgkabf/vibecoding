<template>
  <div class="top-nav">
    <div class="logo">
      <span>🧩</span>
      <span>WebCoding AI</span>
    </div>
    <div class="nav-actions">
      <button @click="store.showFilePanel = !store.showFilePanel" :style="{ opacity: store.showFilePanel ? 1 : 0.5 }">
        📁 文件
      </button>
      <button @click="store.showAiPanel = !store.showAiPanel" :style="{ opacity: store.showAiPanel ? 1 : 0.5 }">
        🤖 AI助手
      </button>
      <button class="primary" @click="store.runCode" :disabled="!store.currentCode.trim()">
        ▶️ 运行
      </button>
      <button @click="store.showSettings = true">
        ⚙️ 设置
      </button>
      <button @click="store.toggleTheme" :title="store.theme === 'dark' ? '切换明亮模式' : '切换暗黑模式'">
        {{ store.theme === 'dark' ? '🌓' : '🌙' }}
      </button>
    </div>
  </div>
</template>

<script setup>
import { useAppStore } from '../stores'
const store = useAppStore()
</script>
