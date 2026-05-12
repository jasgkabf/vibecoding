const express = require('express');
const router = express.Router();
const { exec } = require('child_process');
const path = require('path');
const fs = require('fs');
const os = require('os');

function runJavaScript(code, timeout = 10000) {
  return new Promise((resolve) => {
    const safeCode = `
      const console = {
        log: (...args) => process.stdout.write(args.map(a => typeof a === 'object' ? JSON.stringify(a, null, 2) : String(a)).join(' ') + '\\n'),
        error: (...args) => process.stderr.write(args.map(a => typeof a === 'object' ? JSON.stringify(a, null, 2) : String(a)).join(' ') + '\\n'),
        warn: (...args) => process.stdout.write('[WARN] ' + args.map(a => typeof a === 'object' ? JSON.stringify(a, null, 2) : String(a)).join(' ') + '\\n'),
        info: (...args) => process.stdout.write('[INFO] ' + args.map(a => typeof a === 'object' ? JSON.stringify(a, null, 2) : String(a)).join(' ') + '\\n')
      };
      try {
        ${code}
      } catch(e) {
        process.stderr.write('Error: ' + e.message + '\\n');
      }
    `;
    const tmpFile = path.join(os.tmpdir(), `webcoding_${Date.now()}.js`);
    fs.writeFileSync(tmpFile, safeCode, 'utf-8');

    exec(`node "${tmpFile}"`, { timeout, maxBuffer: 1024 * 1024 }, (error, stdout, stderr) => {
      try { fs.unlinkSync(tmpFile); } catch (e) {}
      resolve({
        success: !error || !error.killed,
        output: stdout || '',
        error: stderr || (error ? error.message : ''),
        timedOut: error && error.killed
      });
    });
  });
}

function runPython(code, timeout = 10000) {
  return new Promise((resolve) => {
    const tmpFile = path.join(os.tmpdir(), `webcoding_${Date.now()}.py`);
    fs.writeFileSync(tmpFile, code, 'utf-8');

    exec(`python3 "${tmpFile}" 2>&1 || python "${tmpFile}" 2>&1`, { timeout, maxBuffer: 1024 * 1024 }, (error, stdout, stderr) => {
      try { fs.unlinkSync(tmpFile); } catch (e) {}
      const output = stdout || stderr || '';
      resolve({
        success: !error || !error.killed,
        output,
        error: error && !error.killed ? error.message : '',
        timedOut: error && error.killed
      });
    });
  });
}

function runHTML(code) {
  return Promise.resolve({
    success: true,
    output: 'HTML代码已生成预览',
    html: code,
    error: ''
  });
}

router.post('/run', async (req, res) => {
  try {
    const { code, language } = req.body;
    if (!code) return res.status(400).json({ error: '请提供要运行的代码' });

    let result;
    switch ((language || '').toLowerCase()) {
      case 'javascript':
      case 'js':
      case 'jsx':
        result = await runJavaScript(code);
        break;
      case 'python':
      case 'py':
        result = await runPython(code);
        break;
      case 'html':
        result = await runHTML(code);
        break;
      case 'typescript':
      case 'ts':
      case 'tsx':
        result = await runJavaScript(code);
        break;
      default:
        result = {
          success: false,
          output: '',
          error: `暂不支持运行 ${language} 语言，支持的语言：JavaScript、Python、HTML、TypeScript`
        };
    }

    res.json({ success: true, result });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;
