<template>
  <div class="console-panel">
    <div class="console-header">
      <span>📟 运行输出控制台</span>
      <div style="display:flex;gap:4px">
        <button @click="store.runCode" :disabled="!store.currentCode.trim()" style="font-size:11px;padding:3px 8px">▶️ 运行</button>
        <button @click="store.clearConsole" style="font-size:11px;padding:3px 8px">🔄 清空</button>
        <button @click="store.showConsole = false" style="font-size:11px;padding:3px 8px">✕</button>
      </div>
    </div>
    <div class="console-body" ref="consoleBody">
      <div v-for="(line, i) in store.consoleOutput" :key="i" class="console-line" :class="line.type">
        <span v-if="line.time" style="color:var(--text-muted);margin-right:8px;font-size:11px">{{ line.time }}</span>
        <template v-if="line.type === 'html'">
          <iframe
            :srcdoc="line.text"
            class="html-preview"
            style="width:100%;height:160px;border:none;margin-top:4px"
            sandbox="allow-scripts"
          ></iframe>
        </template>
        <template v-else>{{ line.text }}</template>
      </div>
      <div v-if="!store.consoleOutput.length" style="color:var(--text-muted);font-size:12px;padding:8px 0">
        📟 控制台就绪，点击运行查看输出
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, nextTick } from 'vue'
import { useAppStore } from '../stores'
const store = useAppStore()
const consoleBody = ref(null)

watch(() => store.consoleOutput.length, () => {
  nextTick(() => {
    if (consoleBody.value) {
      consoleBody.value.scrollTop = consoleBody.value.scrollHeight
    }
  })
})
</script>
