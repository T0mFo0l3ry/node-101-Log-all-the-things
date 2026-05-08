const express = require('express');
const fs = require('fs');
const app = express();
const port = 3000;

const fileName = 'log.csv';

const headers = 'Agent,Time,Method,Resource,Version,Status\n';
if (!fs.existsSync(fileName)) {
    fs.writeFileSync(fileName, headers);
}

app.use((req, res, next) => {

    const agent = req.headers['user-agent'].replace(/,/g, '');
    const time = new Date().toISOString();
    const method = req.method;
    const resource = req.url;
    const version = `HTTP/${req.httpVersion}`;
    const status = 200; 

    const logLine = `${agent},${time},${method},${resource},${version},${status}\n`;

    console.log(logLine.trim());

    fs.appendFile(fileName, logLine, (err) => {
        if (err) {
            console.error('Failed to write to log file:', err);
        }
        next();
    });
});

app.get('/', (req, res) => {
    res.status(200).send('ok');
});

app.get('/logs', (req, res) => {
    fs.readFile(fileName, 'utf8', (err, data) => {
        if (err) {
            return res.status(500).send('Error reading logs');
        }

        const lines = data.trim().split('\n');
        const headersArr = lines[0].split(',');

        const jsonLogs = lines.slice(1).map(line => {
            const values = line.split(',');
            return headersArr.reduce((obj, header, index) => {
                obj[header] = values[index];
                return obj;
            }, {});
        });

        res.status(200).json(jsonLogs);
    });
});

app.listen(port, () => {
    console.log(`Server is running at http://localhost:${port}`);
});

module.exports = app;