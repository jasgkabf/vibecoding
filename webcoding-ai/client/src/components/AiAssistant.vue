<template>
  <div class="ai-panel">
    <div class="ai-header">
      <div class="ai-title">
        <span>🤖 AI代码助手</span>
        <select v-model="store.currentProvider" @change="store.setProvider(store.currentProvider)" class="provider-select">
          <option v-for="(info, key) in store.providers" :key="key" :value="key" :disabled="!info.configured">
            {{ key }}{{ info.configured ? '' : '(未配置)' }}
          </option>
        </select>
      </div>
      <button @click="store.clearAiMessages" title="清空对话" style="font-size:12px">🔄</button>
    </div>
    <div class="ai-actions-bar">
      <button @click="store.aiAction('explain')" :disabled="store.aiLoading">🧠 解释</button>
      <button @click="store.aiAction('fixbug')" :disabled="store.aiLoading">🔧 改错</button>
      <button @click="store.aiAction('refactor')" :disabled="store.aiLoading">♻️ 重构</button>
      <button @click="store.aiAction('comment')" :disabled="store.aiLoading">📝 注释</button>
      <button @click="showConvert = true" :disabled="store.aiLoading">🔄 转换</button>
    </div>
    <div class="ai-messages" ref="messagesContainer">
      <div v-if="!store.aiMessages.length" class="empty-state" style="padding:40px 0">
        <span>🤖</span>
        <span>AI助手就绪</span>
        <span style="font-size:12px">输入需求或使用快捷操作</span>
      </div>
      <div v-for="(msg, i) in store.aiMessages" :key="i" class="ai-msg" :class="msg.role">
        <div class="msg-bubble" v-html="renderMarkdown(msg.content)"></div>
      </div>
      <div v-if="store.aiLoading" class="ai-msg assistant">
        <div class="msg-bubble">
          <span class="loading-dots">🤔 思考中</span>
        </div>
      </div>
    </div>
    <div class="ai-input-area">
      <textarea
        v-model="inputText"
        placeholder="💬 输入需求或问题..."
        @keydown.enter.exact.prevent="sendMessage"
        rows="1"
        :disabled="store.aiLoading"
      ></textarea>
      <button class="send-btn" @click="sendMessage" :disabled="store.aiLoading || !inputText.trim()">
        ➡️ 发送
      </button>
    </div>
    <div v-if="showConvert" class="modal-overlay" @click.self="showConvert = false">
      <div class="modal">
        <h3>🔄 代码语言转换</h3>
        <div class="form-group">
          <label>目标语言</label>
          <select v-model="convertTarget">
            <option>JavaScript</option>
            <option>Python</option>
            <option>Java</option>
            <option>TypeScript</option>
            <option>C++</option>
            <option>Go</option>
          </select>
        </div>
        <div class="modal-actions">
          <button @click="showConvert = false">取消</button>
          <button class="primary" @click="doConvert">转换</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, nextTick } from 'vue'
import { useAppStore } from '../stores'
const store = useAppStore()

const inputText = ref('')
const messagesContainer = ref(null)
const showConvert = ref(false)
const convertTarget = ref('Python')

function renderMarkdown(text) {
  if (!text) return ''
  let html = text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
  html = html.replace(/```(\w*)\n([\s\S]*?)```/g, '<pre><code>$2</code></pre>')
  html = html.replace(/`([^`]+)`/g, '<code>$1</code>')
  html = html.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
  html = html.replace(/\n/g, '<br>')
  return html
}

async function sendMessage() {
  const text = inputText.value.trim()
  if (!text || store.aiLoading) return
  inputText.value = ''
  await store.sendAiMessage(text)
  scrollToBottom()
}

function doConvert() {
  showConvert.value = false
  store.aiAction('convert', convertTarget.value)
  scrollToBottom()
}

function scrollToBottom() {
  nextTick(() => {
    if (messagesContainer.value) {
      messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight
    }
  })
}

watch(() => store.aiMessages.length, () => {
  scrollToBottom()
})
</script>
