const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');
const http = require('http');
const https = require('https');

const configPath = path.join(__dirname, '..', 'config', 'ai-config.json');

function loadConfig() {
  try {
    const raw = fs.readFileSync(configPath, 'utf-8');
    return JSON.parse(raw);
  } catch (e) {
    return {};
  }
}

function buildMessages(prompt, code, mode) {
  const systemPrompts = {
    generate: '你是一个专业的编程助手。请根据用户需求生成高质量代码，包含必要的注释。只返回代码，不要多余解释，除非用户要求。',
    explain: '你是一个专业的编程助手。请详细解释用户提供的代码，包括功能、逻辑、关键点。使用中文回答。',
    fixbug: '你是一个专业的编程助手。请找出用户代码中的错误并修复，返回修复后的完整代码，并简要说明修复了什么问题。',
    refactor: '你是一个专业的编程助手。请重构用户提供的代码，使其更简洁、更高效、更易读。返回重构后的完整代码，并简要说明优化点。',
    comment: '你是一个专业的编程助手。请为用户代码添加详细的中文注释，解释每一处关键逻辑。返回添加注释后的完整代码。',
    convert: '你是一个专业的编程助手。请将用户代码从一种编程语言转换为另一种编程语言，保持功能一致。返回转换后的完整代码。'
  };

  const messages = [
    { role: 'system', content: systemPrompts[mode] || systemPrompts.generate }
  ];

  if (code) {
    messages.push({ role: 'user', content: `${prompt}\n\n代码如下：\n\`\`\`\n${code}\n\`\`\`` });
  } else {
    messages.push({ role: 'user', content: prompt });
  }

  return messages;
}

function callAI(config, messages, stream) {
  return new Promise((resolve, reject) => {
    const url = new URL(config.baseURL.replace(/\/$/, '') + '/chat/completions');
    const module = url.protocol === 'https:' ? https : http;

    const body = JSON.stringify({
      model: config.model,
      messages,
      stream: !!stream,
      temperature: 0.7,
      max_tokens: 4096
    });

    const options = {
      hostname: url.hostname,
      port: url.port || (url.protocol === 'https:' ? 443 : 80),
      path: url.pathname + url.search,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${config.apiKey}`,
        'Content-Length': Buffer.byteLength(body)
      }
    };

    const req = module.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => {
        try {
          const json = JSON.parse(data);
          if (json.error) {
            reject(new Error(json.error.message || JSON.stringify(json.error)));
            return;
          }
          resolve(json);
        } catch (e) {
          reject(new Error(`AI接口返回解析失败: ${data.substring(0, 200)}`));
        }
      });
    });

    req.on('error', (e) => reject(e));
    req.setTimeout(60000, () => {
      req.destroy();
      reject(new Error('AI接口请求超时'));
    });
    req.write(body);
    req.end();
  });
}

router.post('/generate', async (req, res) => {
  try {
    const { prompt, code, provider } = req.body;
    if (!prompt) return res.status(400).json({ error: '请输入需求描述' });

    const config = loadConfig();
    const aiConfig = config[provider];
    if (!aiConfig || !aiConfig.enabled) return res.status(400).json({ error: `未配置或未启用 ${provider} 模型` });

    const messages = buildMessages(prompt, code, 'generate');
    const result = await callAI(aiConfig, messages);
    const content = result.choices?.[0]?.message?.content || 'AI未返回内容';

    res.json({ success: true, content, provider, model: aiConfig.model });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.post('/explain', async (req, res) => {
  try {
    const { code, provider } = req.body;
    if (!code) return res.status(400).json({ error: '请提供需要解释的代码' });

    const config = loadConfig();
    const aiConfig = config[provider];
    if (!aiConfig || !aiConfig.enabled) return res.status(400).json({ error: `未配置或未启用 ${provider} 模型` });

    const messages = buildMessages('请解释以下代码', code, 'explain');
    const result = await callAI(aiConfig, messages);
    const content = result.choices?.[0]?.message?.content || 'AI未返回内容';

    res.json({ success: true, content, provider, model: aiConfig.model });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.post('/fixbug', async (req, res) => {
  try {
    const { code, provider, errorMsg } = req.body;
    if (!code) return res.status(400).json({ error: '请提供需要修复的代码' });

    const config = loadConfig();
    const aiConfig = config[provider];
    if (!aiConfig || !aiConfig.enabled) return res.status(400).json({ error: `未配置或未启用 ${provider} 模型` });

    const prompt = errorMsg ? `请修复以下代码中的错误，错误信息：${errorMsg}` : '请修复以下代码中的错误';
    const messages = buildMessages(prompt, code, 'fixbug');
    const result = await callAI(aiConfig, messages);
    const content = result.choices?.[0]?.message?.content || 'AI未返回内容';

    res.json({ success: true, content, provider, model: aiConfig.model });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.post('/refactor', async (req, res) => {
  try {
    const { code, provider } = req.body;
    if (!code) return res.status(400).json({ error: '请提供需要重构的代码' });

    const config = loadConfig();
    const aiConfig = config[provider];
    if (!aiConfig || !aiConfig.enabled) return res.status(400).json({ error: `未配置或未启用 ${provider} 模型` });

    const messages = buildMessages('请重构以下代码', code, 'refactor');
    const result = await callAI(aiConfig, messages);
    const content = result.choices?.[0]?.message?.content || 'AI未返回内容';

    res.json({ success: true, content, provider, model: aiConfig.model });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.post('/comment', async (req, res) => {
  try {
    const { code, provider } = req.body;
    if (!code) return res.status(400).json({ error: '请提供需要添加注释的代码' });

    const config = loadConfig();
    const aiConfig = config[provider];
    if (!aiConfig || !aiConfig.enabled) return res.status(400).json({ error: `未配置或未启用 ${provider} 模型` });

    const messages = buildMessages('请为以下代码添加详细注释', code, 'comment');
    const result = await callAI(aiConfig, messages);
    const content = result.choices?.[0]?.message?.content || 'AI未返回内容';

    res.json({ success: true, content, provider, model: aiConfig.model });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.post('/convert', async (req, res) => {
  try {
    const { code, provider, fromLang, toLang } = req.body;
    if (!code) return res.status(400).json({ error: '请提供需要转换的代码' });

    const config = loadConfig();
    const aiConfig = config[provider];
    if (!aiConfig || !aiConfig.enabled) return res.status(400).json({ error: `未配置或未启用 ${provider} 模型` });

    const prompt = `请将以下代码从 ${fromLang || '源语言'} 转换为 ${toLang || '目标语言'}`;
    const messages = buildMessages(prompt, code, 'convert');
    const result = await callAI(aiConfig, messages);
    const content = result.choices?.[0]?.message?.content || 'AI未返回内容';

    res.json({ success: true, content, provider, model: aiConfig.model });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.post('/chat', async (req, res) => {
  try {
    const { messages: chatMessages, provider } = req.body;
    if (!chatMessages || !chatMessages.length) return res.status(400).json({ error: '请提供对话消息' });

    const config = loadConfig();
    const aiConfig = config[provider];
    if (!aiConfig || !aiConfig.enabled) return res.status(400).json({ error: `未配置或未启用 ${provider} 模型` });

    const systemMsg = { role: 'system', content: '你是一个专业的AI编程助手，擅长各种编程语言。请用中文回答问题，提供高质量的代码和建议。' };
    const allMessages = [systemMsg, ...chatMessages];
    const result = await callAI(aiConfig, allMessages);
    const content = result.choices?.[0]?.message?.content || 'AI未返回内容';

    res.json({ success: true, content, provider, model: aiConfig.model });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.get('/providers', (req, res) => {
  const config = loadConfig();
  const providers = {};
  for (const [key, val] of Object.entries(config)) {
    providers[key] = {
      enabled: val.enabled,
      model: val.model,
      configured: val.apiKey && val.apiKey !== 'sk-xxxxxx' && val.apiKey !== 'xxxxxx'
    };
  }
  res.json({ success: true, providers });
});

module.exports = router;
