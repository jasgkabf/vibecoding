const BASE = ''

async function request(url, options = {}) {
  try {
    const res = await fetch(BASE + url, {
      headers: { 'Content-Type': 'application/json' },
      ...options
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.error || '请求失败')
    return data
  } catch (e) {
    throw e
  }
}

export const aiApi = {
  generate(prompt, code, provider) {
    return request('/api/ai/generate', {
      method: 'POST',
      body: JSON.stringify({ prompt, code, provider })
    })
  },
  explain(code, provider) {
    return request('/api/ai/explain', {
      method: 'POST',
      body: JSON.stringify({ code, provider })
    })
  },
  fixbug(code, provider, errorMsg) {
    return request('/api/ai/fixbug', {
      method: 'POST',
      body: JSON.stringify({ code, provider, errorMsg })
    })
  },
  refactor(code, provider) {
    return request('/api/ai/refactor', {
      method: 'POST',
      body: JSON.stringify({ code, provider })
    })
  },
  comment(code, provider) {
    return request('/api/ai/comment', {
      method: 'POST',
      body: JSON.stringify({ code, provider })
    })
  },
  convert(code, provider, fromLang, toLang) {
    return request('/api/ai/convert', {
      method: 'POST',
      body: JSON.stringify({ code, provider, fromLang, toLang })
    })
  },
  chat(messages, provider) {
    return request('/api/ai/chat', {
      method: 'POST',
      body: JSON.stringify({ messages, provider })
    })
  },
  getProviders() {
    return request('/api/ai/providers')
  }
}

export const fileApi = {
  list() {
    return request('/api/file/list')
  },
  save(filename, content) {
    return request('/api/file/save', {
      method: 'POST',
      body: JSON.stringify({ filename, content })
    })
  },
  read(filename) {
    return request(`/api/file/read/${encodeURIComponent(filename)}`)
  },
  delete(filename) {
    return request(`/api/file/delete/${encodeURIComponent(filename)}`, {
      method: 'DELETE'
    })
  },
  rename(oldName, newName) {
    return request('/api/file/rename', {
      method: 'POST',
      body: JSON.stringify({ oldName, newName })
    })
  }
}

export const codeApi = {
  run(code, language) {
    return request('/api/code/run', {
      method: 'POST',
      body: JSON.stringify({ code, language })
    })
  }
}
