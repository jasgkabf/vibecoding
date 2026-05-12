const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');

const dataDir = path.join(__dirname, '..', 'data');

function ensureDataDir() {
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
}

function getFileMeta(filePath) {
  try {
    const stat = fs.statSync(filePath);
    const ext = path.extname(filePath).toLowerCase();
    const langMap = {
      '.html': 'HTML', '.css': 'CSS', '.js': 'JavaScript',
      '.ts': 'TypeScript', '.py': 'Python', '.java': 'Java',
      '.json': 'JSON', '.md': 'Markdown', '.txt': 'Text',
      '.jsx': 'JSX', '.tsx': 'TSX', '.vue': 'Vue',
      '.c': 'C', '.cpp': 'C++', '.go': 'Go', '.rs': 'Rust',
      '.sql': 'SQL', '.sh': 'Shell', '.rb': 'Ruby', '.php': 'PHP'
    };
    return {
      name: path.basename(filePath),
      language: langMap[ext] || 'Text',
      ext,
      size: stat.size,
      modified: stat.mtime.toISOString()
    };
  } catch (e) {
    return null;
  }
}

router.get('/list', (req, res) => {
  try {
    ensureDataDir();
    const files = fs.readdirSync(dataDir).filter(f => {
      const fp = path.join(dataDir, f);
      return fs.statSync(fp).isFile();
    });
    const fileList = files.map(f => getFileMeta(path.join(dataDir, f))).filter(Boolean);
    res.json({ success: true, files: fileList });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.post('/save', (req, res) => {
  try {
    ensureDataDir();
    const { filename, content } = req.body;
    if (!filename) return res.status(400).json({ error: '请提供文件名' });

    const safeName = path.basename(filename);
    const filePath = path.join(dataDir, safeName);
    fs.writeFileSync(filePath, content || '', 'utf-8');
    const meta = getFileMeta(filePath);
    res.json({ success: true, file: meta, message: `文件 ${safeName} 保存成功` });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.get('/read/:filename', (req, res) => {
  try {
    const safeName = path.basename(req.params.filename);
    const filePath = path.join(dataDir, safeName);
    if (!fs.existsSync(filePath)) return res.status(404).json({ error: `文件 ${safeName} 不存在` });

    const content = fs.readFileSync(filePath, 'utf-8');
    const meta = getFileMeta(filePath);
    res.json({ success: true, content, file: meta });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.delete('/delete/:filename', (req, res) => {
  try {
    const safeName = path.basename(req.params.filename);
    const filePath = path.join(dataDir, safeName);
    if (!fs.existsSync(filePath)) return res.status(404).json({ error: `文件 ${safeName} 不存在` });

    fs.unlinkSync(filePath);
    res.json({ success: true, message: `文件 ${safeName} 已删除` });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.post('/rename', (req, res) => {
  try {
    const { oldName, newName } = req.body;
    if (!oldName || !newName) return res.status(400).json({ error: '请提供原文件名和新文件名' });

    const safeOld = path.basename(oldName);
    const safeNew = path.basename(newName);
    const oldPath = path.join(dataDir, safeOld);
    const newPath = path.join(dataDir, safeNew);

    if (!fs.existsSync(oldPath)) return res.status(404).json({ error: `文件 ${safeOld} 不存在` });
    if (fs.existsSync(newPath)) return res.status(400).json({ error: `文件 ${safeNew} 已存在` });

    fs.renameSync(oldPath, newPath);
    const meta = getFileMeta(newPath);
    res.json({ success: true, file: meta, message: `文件 ${safeOld} 已重命名为 ${safeNew}` });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;
