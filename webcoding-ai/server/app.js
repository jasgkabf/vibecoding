const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const aiRoutes = require('./routes/ai');
const fileRoutes = require('./routes/file');
const codeRoutes = require('./routes/code');

const app = express();
const PORT = process.env.PORT || 3008;

app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

app.use('/api/ai', aiRoutes);
app.use('/api/file', fileRoutes);
app.use('/api/code', codeRoutes);

const dataDir = path.join(__dirname, 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const welcomeFile = path.join(dataDir, 'welcome.js');
if (!fs.existsSync(welcomeFile)) {
  fs.writeFileSync(welcomeFile, `// 🧩 WebCoding AI 在线编程工具 - 欢迎文件
// 在这里编写你的代码，点击 ▶️ 运行 查看结果

function greet(name) {
  return \`Hello, \${name}! Welcome to WebCoding AI 🚀\`;
}

console.log(greet("开发者"));
console.log("💡 提示：");
console.log("  1. 左侧 📁 文件管理器 - 新建/打开/管理代码文件");
console.log("  2. 右侧 🤖 AI助手 - 输入需求生成代码、解释代码、修复错误");
console.log("  3. 底部 📟 控制台 - 查看代码运行结果");
console.log("  4. ⚙️ 设置 - 切换主题、字体大小、AI模型");
`, 'utf-8');
}

const welcomeHtml = path.join(dataDir, 'demo.html');
if (!fs.existsSync(welcomeHtml)) {
  fs.writeFileSync(welcomeHtml, `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <title>WebCoding AI Demo</title>
  <style>
    body { font-family: sans-serif; display: flex; justify-content: center; align-items: center; min-height: 100vh; margin: 0; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; }
    .card { background: rgba(255,255,255,0.15); backdrop-filter: blur(10px); padding: 40px; border-radius: 16px; text-align: center; }
    h1 { font-size: 2em; margin-bottom: 10px; }
    p { opacity: 0.9; }
  </style>
</head>
<body>
  <div class="card">
    <h1>🧩 WebCoding AI</h1>
    <p>在线编程工具 - HTML预览示例</p>
  </div>
</body>
</html>
`, 'utf-8');
}

const publicDir = path.join(__dirname, 'public');
if (fs.existsSync(publicDir)) {
  app.use(express.static(publicDir));
}

app.get('*', (req, res) => {
  const indexPath = path.join(publicDir, 'index.html');
  if (fs.existsSync(indexPath)) {
    res.sendFile(indexPath);
  } else {
    res.status(404).json({ error: '前端页面未构建，请先构建前端项目' });
  }
});

app.listen(PORT, '0.0.0.0', () => {
  console.log('');
  console.log('🚀 WebCoding AI 在线编程工具已启动！');
  console.log(`📡 服务地址: http://localhost:${PORT}`);
  console.log(`📁 代码存储: ${dataDir}`);
  console.log(`🔑 AI密钥配置: ${path.join(__dirname, 'config', 'ai-config.json')}`);
  console.log('');
});
