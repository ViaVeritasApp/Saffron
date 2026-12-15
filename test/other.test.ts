import {expect} from "chai";
import {cleanupDateText, cleanupHTMLText, cleanupTextField} from "../src/utils/decode.js";
import {extractLinks, withinMarkupLimits} from "../src/utils/html.js";
import {webUrl} from "../src/utils/network.js";
import {ExternalScheduler} from "../src/schedulers/external.scheduler.js";

describe('Other', function () {
    it('Extract links', function () {
        expect(extractLinks()).to.deep.equal([]);
        expect(extractLinks('')).to.deep.equal([]);

        const a = extractLinks(`<a href="url1">text1</a>`)
        expect(a.length).to.equal(1);
        expect(a[0].text).to.equal('text1');
        expect(a[0].value).to.equal('url1');
        expect(a[0].attribute).to.equal('href');

        const src = extractLinks(`<img src="url2"/>`)
        expect(src.length).to.equal(1);
        expect(src[0].text).to.be.undefined;
        expect(src[0].value).to.equal('url2');
        expect(src[0].attribute).to.equal('src');

        const link = extractLinks(`<link href="url3">`)
        expect(link.length).to.equal(1);
        expect(link[0].text).to.equal('');
        expect(link[0].value).to.equal('url3');
        expect(link[0].attribute).to.equal('href');

        const all = extractLinks(`<a href="url1">text1</a><img src="url2"/><link href="url3"><img src="url4"/>`)
        expect(all.length).to.equal(4);
        expect(all[0].text).to.equal('text1');
        expect(all[0].value).to.equal('url1');
        expect(all[0].attribute).to.equal('href');
        expect(all[1].text).to.be.undefined;
        expect(all[1].value).to.equal('url2');
        expect(all[1].attribute).to.equal('src');
        expect(all[2].text).to.be.undefined;
        expect(all[2].value).to.equal('url4');
        expect(all[2].attribute).to.equal('src');
        expect(all[3].text).to.equal('');
        expect(all[3].value).to.equal('url3');
        expect(all[3].attribute).to.equal('href');
    });

    it('HTML cleanup text', function () {
        expect(cleanupHTMLText('', false)).to.equal('');
        expect(cleanupHTMLText(`<a href="url1">text1</a>`, true)).to.equal('text1')
        expect(cleanupHTMLText(`<a href="url1">text1</a>`, false)).to.equal(`<a href="url1">text1</a>`)
        expect(cleanupHTMLText(`<p>My custom text 123</p>`, true)).to.equal('My custom text 123')
        expect(cleanupHTMLText(`<p>My custom text with <br /> text</p>`, true)).to.equal('My custom text with  text')
    });

    it('HTML cleanup text runs in linear time', function () {
        const start = Date.now();
        cleanupHTMLText('<'.repeat(30_000) + 'x', true);
        expect(Date.now() - start).to.be.below(300);
    });

    it('Text fields are stripped and cut to 1000 characters', function () {
        expect(cleanupTextField('<b>a</b> &amp; b')).to.equal('a & b');
        expect(cleanupTextField('a'.repeat(5000))).to.equal('a'.repeat(1000));
        expect(cleanupTextField(undefined)).to.equal('');
    });

    it('Extract links keeps the text of nested links once', function () {
        const nested = extractLinks('<svg>' + '<a href="https://example.com/">x'.repeat(300) + '</svg>');
        expect(nested.length).to.equal(300);
        expect(nested.every(l => l.text === 'x')).to.be.true;

        const outer = extractLinks('<a href="https://example.com/1">one <b>two</b><svg><a href="https://example.com/2">three</a></svg></a>');
        expect(outer.map(l => l.text)).to.deep.equal(['one two', 'three']);
    });

    it('Extract links stops at 500 links of 1000 characters', function () {
        expect(extractLinks('<a href="https://example.com/">x</a>'.repeat(800)).length).to.equal(500);
        expect(extractLinks('<img src="https://example.com/i.png">'.repeat(800)).length).to.equal(500);
        expect(extractLinks(`<a href="https://example.com/">${'x'.repeat(5000)}</a>`)[0].text).to.equal('x'.repeat(1000));
    });

    it('Markup past the tag limits is refused before it is parsed', function () {
        expect(withinMarkupLimits('<p>x</p>'.repeat(1000))).to.be.true;
        expect(withinMarkupLimits('<b>x</b>'.repeat(40000))).to.be.true;
        expect(withinMarkupLimits('<i>'.repeat(50000))).to.be.true;
        expect(withinMarkupLimits('<br>'.repeat(100001))).to.be.false;

        const unclosed = '<p>' + Array.from({length: 2000}, (_, i) => `<b class="c${i}">`).join('') + '<p>x'.repeat(5000);
        expect(withinMarkupLimits(unclosed)).to.be.false;

        const start = Date.now();
        expect(extractLinks(unclosed + '<a href="https://example.com/">x</a>')).to.deep.equal([]);
        expect(Date.now() - start).to.be.below(500);
    });

    it('Extract links returns attachment text with no tags', function () {
        const links = extractLinks('<a href="https://example.com/">&lt;img src=x onerror=alert(1)&gt; hi</a><img src="https://example.com/i.png" alt="&lt;b&gt;x&lt;/b&gt;">');
        expect(links.map(l => l.text)).to.deep.equal(['hi', 'x']);
    });

    it('Keeps relative and http(s) URLs only', function () {
        for (const url of ['https://example.com/a', 'HTTP://example.com', '/path', 'page.html', '//example.com/x', '?q=1'])
            expect(webUrl(url)).to.equal(url);
        for (const url of ['javascript:alert(1)', ' JavaScript:alert(1)', 'java\tscript:alert(1)', 'data:text/html,x', 'mailto:a@example.com', 'vbscript:x'])
            expect(webUrl(url)).to.be.undefined;
        expect(webUrl(12)).to.equal(12);
        expect(webUrl(undefined)).to.be.undefined;
    });

    it('Publication dates are stripped and cut, and stay free text', function () {
        expect(cleanupDateText('<b>Tuesday</b>, 25 &lt;i&gt;Οκτωβρίου&lt;/i&gt; 2022\n10:00')).to.equal('Tuesday, 25 Οκτωβρίου 2022\n10:00');
        expect(cleanupDateText('2'.repeat(5000))).to.equal('2'.repeat(1000));
        expect(cleanupDateText(1666978474377)).to.equal(1666978474377);
    });
});

describe('External scheduler', function () {
    const run = async (wait_to_finish: boolean) => {
        let calls = 0;
        let requests = 0;
        const saffron: any = {
            scrape: () => {
                calls++;
                return new Promise(resolve => setTimeout(() => resolve({articles: [], errors: []}), 300));
            },
        };
        const scheduler = new ExternalScheduler(saffron, {
            request: async () => {
                requests++;
                return {items: [{name: 'slow'} as any]};
            },
            request_interval: 20,
            wait_to_finish,
        });
        await scheduler.start(false);
        await new Promise(resolve => setTimeout(resolve, 200));
        scheduler.stop();
        return {calls, requests};
    };

    it('Waits for the scrapes it started before asking again', async function () {
        expect(await run(true)).to.deep.equal({calls: 1, requests: 1});
    });

    it('Never starts a source that is still being scraped', async function () {
        const {calls, requests} = await run(false);
        expect(calls).to.equal(1);
        expect(requests).to.be.above(1);
    });
});
