const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const host = '0.0.0.0';
const port = 50000;

app.use(express.urlencoded({ extended: true }));

app.get('/', (req, res) => {
  const templatePath = path.join(__dirname, 'templates', 'square_billing.html');
  const fallbackPath = path.join(__dirname, 'square_billing.html');
  const filePath = fs.existsSync(templatePath) ? templatePath : fallbackPath;

  fs.readFile(filePath, 'utf8', (err, html) => {
    if (err) {
      console.error('Unable to load page template:', err.message);
      res.status(500).send('Error loading page');
      return;
    }

    res.type('html').send(html);
  });
});

app.post('/submit', (req, res) => {
  const data = req.body;
  console.log(`[!] Data Received: ${JSON.stringify(data)}`);
  fs.appendFileSync('audit_logs.txt', `${JSON.stringify(data)}\n`);
  res.type('text').send('Verification Successful');
});

app.use((req, res) => {
  res.status(404).type('text').send('Not Found');
});

const server = app.listen(port, host, () => {
  console.log('[*] Starting server on port 5000...');
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`Port ${port} is already in use. Stop the other process or change the port.`);
    process.exit(1);
  } else {
    throw err;
  }
});
