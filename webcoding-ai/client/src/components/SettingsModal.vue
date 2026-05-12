<template>
  <div class="modal-overlay" @click.self="store.showSettings = false">
    <div class="modal">
      <h3>⚙️ 工具设置</h3>
      <div class="form-group">
        <label>🎨 编辑器字体大小</label>
        <select :value="store.fontSize" @change="store.setFontSize(parseInt($event.target.value))">
          <option :value="12">12px</option>
          <option :value="14">14px</option>
          <option :value="16">16px</option>
          <option :value="18">18px</option>
          <option :value="20">20px</option>
          <option :value="22">22px</option>
        </select>
      </div>
      <div class="form-group">
        <label>🎭 主题</label>
        <select :value="store.theme" @change="store.theme = $event.target.value; localStorage.setItem('wc-theme', $event.target.value)">
          <option value="dark">🌙 暗黑</option>
          <option value="light">☀️ 明亮</option>
        </select>
      </div>
      <div class="form-group">
        <label>🤖 默认AI模型</label>
        <select :value="store.currentProvider" @change="store.setProvider($event.target.value)">
          <option v-for="(info, key) in store.providers" :key="key" :value="key" :disabled="!info.configured">
            {{ key }}{{ info.configured ? ` (${info.model})` : ' (未配置)' }}
          </option>
        </select>
      </div>
      <div class="form-group">
        <label>💾 自动保存</label>
        <select :value="store.autoSave" @change="store.setAutoSave($event.target.value === 'true')">
          <option value="true">开启</option>
          <option value="false">关闭</option>
        </select>
      </div>
      <div class="form-group">
        <label>📟 控制台</label>
        <select :value="store.showConsole" @change="store.showConsole = $event.target.value === 'true'">
          <option value="true">显示</option>
          <option value="false">隐藏</option>
        </select>
      </div>
      <div class="modal-actions">
        <button @click="store.showSettings = false">✅ 完成</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useAppStore } from '../stores'
const store = useAppStore()
</script>
