import express from "express";
import * as path from "node:path";
import zlib from "node:zlib";

const app = express();

app.get('/wp1/wp-json/wp/v2/categories/', function (req, res) {
    res.status(200).sendFile('./webfiles/wp1-categories.json', {
        root: path.join(process.cwd(), 'test')
    });
});
app.get('/wp1/wp-json/wp/v2/posts', function (req, res) {
    res.status(200).sendFile('./webfiles/wp1-posts.json', {
        root: path.join(process.cwd(), 'test')
    });
});

app.get('/wp2/wp-json/wp/v2/categories/', function (req, res) {
    res.status(200).sendFile('./webfiles/wp2-categories.json', {
        root: path.join(process.cwd(), 'test')
    });
});
app.get('/wp2/wp-json/wp/v2/articles', function (req, res) {
    res.status(200).sendFile('./webfiles/wp2-posts.json', {
        root: path.join(process.cwd(), 'test')
    });
});

app.get('/rss1', function (req, res) {
    res.status(200).sendFile('./webfiles/rss1.xml', {
        root: path.join(process.cwd(), 'test')
    });
});
app.get('/rss2', function (req, res) {
    res.status(200).sendFile('./webfiles/rss2.xml', {
        root: path.join(process.cwd(), 'test')
    });
});
app.get('/rss3', function (req, res) {
    res.status(200).sendFile('./webfiles/rss3.xml', {
        root: path.join(process.cwd(), 'test')
    });
});

app.get('/unsafe-links', function (req, res) {
    res.status(200).send(`<div class="item">
        <a class="t" href="javascript:alert(1)">One</a>
        <img class="i" src="data:image/png;base64,AA">
        <p class="c"><a href="java&#9;script:alert(1)">x</a><a href="/ok">ok</a><a href="https://example.com/a">a</a><a href="mailto:a@example.com">m</a></p>
    </div>`);
});

app.get('/dates', function (req, res) {
    res.status(200).send(`<div class="item"><span class="d">&lt;img src=x onerror=alert(1)&gt;<b>12/03/2024</b></span></div>`);
});

app.get('/html1', function (req, res) {
    res.status(200).sendFile('./webfiles/html1.html', {
        root: path.join(process.cwd(), 'test')
    });
});
app.get('/html2', function (req, res) {
    res.status(200).sendFile('./webfiles/html2.html', {
        root: path.join(process.cwd(), 'test')
    });
});
app.get('/html3', function (req, res) {
    res.status(200).sendFile('./webfiles/html3.html', {
        root: path.join(process.cwd(), 'test')
    });
});
app.get('/html4', function (req, res) {
    res.status(200).sendFile('./webfiles/html4.html', {
        root: path.join(process.cwd(), 'test')
    });
});

const compressed = zlib.gzipSync(Buffer.alloc(11 * 1024 * 1024, 'a'));
app.get('/gzip-11mb', function (req, res) {
    res.status(200).set({'Content-Encoding': 'gzip', 'Content-Type': 'text/plain'}).send(compressed);
});

app.get('/trickle', function (req, res) {
    res.status(200).set('Content-Type', 'text/plain');
    const timer = setInterval(() => res.write('a'), 50);
    req.on('close', () => clearInterval(timer));
});

app.get('/redirect', function (req, res) {
    res.redirect(302, 'http://127.0.0.1:3123/rss1');
});

app.listen(3123, () => {
    console.log('Web server started at port 3123');
});

process.on('unhandledRejection', function onUncaught(err) {
    console.log(err);
    process.exit(1);
});
