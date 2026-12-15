import {expect} from "chai";
import {getApp, XMLParser} from "../src/index.js";
import fs from "node:fs";

describe("XML parser", function () {
    it('Test 1', function () {
        return getApp().scrape(JSON.parse(fs.readFileSync('./test/sources/xml/xml1.json', 'utf-8'))).then(result => {
            const articles = result.articles;
            expect(articles.length).to.equal(5);

            for (const article of articles) {
                expect(article.source).to.equal('xml1-source');
            }

            const article = articles[0];
            expect(article.title).to.equal('ΣΧΕΤΙΚΑ ΜΕ ΤΗΝ ΕΠΑΝΑΛΗΠΤΙΚΗ ΕΞΕΤΑΣΗ ΠΕΡΙΟΔΟΥ ΣΕΠΤΕΜΒΡΙΟΥ 2022');
            expect(article.content).to.equal('<p>ΣΤΑ ΕΓΓΡΑΦΑ ΑΝΑΡΤΗΘΗΚΑΝ ΤΑ ΘΕΜΑΤΑ ΤΗΣ ΕΞΕΤΑΣΗΣ-ΕΡΓΑΣΙΑΣ ΠΕΡΙΟΔΟΥ ΣΕΠΤΕΜΒΡΙΟΥ 2022. ΝΑ\n                ΤΑ ΕΧΕΤΕ ΤΥΠΩΜΕΝΑ ΜΑΖΙ ΣΑΣ ΔΙΟΤΙ ΔΕΝ ΘΑ ΔΙΑΝΕΜΗΘΟΥΝ ΦΩΤΟΤΥΠΙΕΣ. ΟΣΟΙ/ΕΣ ΧΡΕΙΑΖΟΝΤΑΙ ΒΕΒΑΙΩΣΗ ΣΥΜΜΕΤΟΧΗΣ\n                ΣΤΗΝ ΕΞΕΤΑΣΗ ΚΑΤΕΒΑΖΟΥΝ ΚΑΙ ΣΥΜΠΛΗΡΩΝΟΥΝ ΤΟ ΣΧΕΤΙΚΟ ΑΡΧΕΙΟ ΠΟΥ ΥΠΑΡΧΕΙ ΣΤΑ ΕΓΓΡΑΦΑ.</p>\n                <p>ΚΑΛΟ ΚΑΛΟΚΑΙΡΙ ΚΑΙ ΚΑΛΟ ΔΙΑΒΑΣΜΑ!</p>');
            expect(article.url).to.equal('https://eclass.uoa.gr/modules/announcements/index.php?an_id=416759&course=AEROSPACE119');
            expect(article.categories.length).to.equal(0);
            expect(article.publication_date).to.equal('Sun, 31 Jul 2022 23:59:39 +0300');
            expect(article.attachments.length).to.equal(0);
            expect(article.thumbnail_url).to.be.undefined;
            expect(article.extra.guid).to.equal('Sun, 31 Jul 2022 23:59:39 +0300416759');
            expect(article.extra['guid-permalink']).to.equal('false');
        });
    });
});

describe("XML parser limits", function () {
    const parse = (xml: string) => {
        const parser = new XMLParser();
        parser.url = 'https://example.com/feed';
        const source: any = {
            name: 'xml-limits',
            parser: 'xml',
            options: {articles: {amount: 30}},
            instructions: {
                container: ['rss', 'channel', 'item'],
                article: {
                    title: {find: ['title']},
                    content: {find: ['description']},
                },
            },
        };
        parser.source = source;
        return parser.parse(source, {data: xml});
    };

    it('Keeps numeric text as text', async function () {
        const articles = await parse('<rss><channel><item><title>12345</title><description>0x1F</description></item><item><title>x</title></item></channel></rss>');
        expect(articles[0].title).to.equal('12345');
        expect(articles[0].content).to.equal('0x1F');
    });

    it('Parses a long line of text in linear time', async function () {
        const line = '1' + 'a'.repeat(20_000);
        const start = Date.now();
        const articles = await parse(`<rss><channel><item><title>t</title><description>${line}</description></item><item><title>x</title></item></channel></rss>`);
        expect(Date.now() - start).to.be.below(500);
        expect(articles[0].content).to.equal(line);
    });

    it('Refuses DOCTYPE entities and keeps the standard ones', async function () {
        const articles = await parse('<rss><channel><item><title>A &amp; B</title><description>&lt;p&gt;x&lt;/p&gt;</description></item><item><title>x</title></item></channel></rss>');
        expect(articles[0].title).to.equal('A & B');
        expect(articles[0].content).to.equal('<p>x</p>');

        let declared: any;
        await parse('<!DOCTYPE rss [<!ENTITY e "hello">]><rss><channel><item><title>&e;</title></item><item><title>x</title></item></channel></rss>').catch(e => declared = e);
        expect(declared).to.be.instanceOf(Error);

        const entity = 'x'.repeat(5000);
        const bomb = `<!DOCTYPE rss [<!ENTITY e "${entity}">]><rss><channel><item><title>t</title><description>${'&e;'.repeat(2000)}</description></item><item><title>x</title></item></channel></rss>`;
        let error: any;
        await parse(bomb).catch(e => error = e);
        expect(error).to.be.instanceOf(Error);
    });

    it('Strips tags from the title and the categories', async function () {
        const articles = await parse('<rss><channel><item><title>&lt;b&gt;Bold&lt;/b&gt; title</title></item><item><title>x</title></item></channel></rss>');
        expect(articles[0].title).to.equal('Bold title');
    });
});
