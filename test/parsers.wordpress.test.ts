import {expect} from "chai";
import fs from "node:fs";
import {getApp, WordpressV2Parser} from "../src/index.js";

describe("WordPress parser", function () {
    it('Test 1', function () {
        return getApp().scrape(JSON.parse(fs.readFileSync('./test/sources/wordpress-v2/wordpress1.json', 'utf-8'))).then(result => {
            const articles = result.articles;
            expect(articles.length).to.equal(30);

            for (const article of articles) {
                expect(article.source).to.equal('wp1-source');
            }

            const article = articles[0];
            expect(article.title).to.equal('Αναζήτηση εκπαιδευτικού από τον Όμιλο InTeLab');
            expect(article.content).to.equal("<p>Ο εκπαιδευτικός όμιλος InTeLab αναζητεί καθηγητές/τριες</p>\n<p>Μερικής απασχόλησης για την διδασκαλία εκπαιδευτικής ρομποτικής τόσο στα κέντρα μας αλλά και για μαθήματα σε συνεργαζόμενους χώρους σε όλη την Αττική!</p>\n<p><strong>Απαραίτητα προσόντα υποψηφίου:</strong></p>\n<p>Απόφοιτος/η: </p>\n<ul><li>Παιδαγωγικών σπουδών</li><li>Πληροφορικής/Ψηφιακών Συστημάτων</li><li>Θετικών επιστημών</li></ul>\n<p><strong>Προσφέρουμε:</strong></p>\n<p>Εκπαίδευση και συνεχή καθοδήγηση.</p>\n<p>Στείλε μας το βιογραφικό σου στο&nbsp;<a href=\"mailto:info@intelab.gr\">info@intelab.gr</a>&nbsp;ή επικοινώνησε μαζί μας στο 2109851172-4.</p>");
            expect(article.url).to.equal('https://www.ds.unipi.gr/2022/09/15/intelab_anazitisi_ekpaideytikou_sept_2022/');
            expect(article.categories.length).to.equal(1);
            expect(article.categories[0].name).to.equal('Προοπτικές Εργασίας');
            expect(article.categories[0].links).to.deep.equal([
                'https://www.ds.unipi.gr/wp-json/wp/v2/categories/63',
                'https://www.ds.unipi.gr/wp-json/wp/v2/categories',
                'https://www.ds.unipi.gr/wp-json/wp/v2/taxonomies/category',
                'https://www.ds.unipi.gr/wp-json/wp/v2/posts?categories=63',
                'https://api.w.org/{rel}'
            ]);
            expect(article.publication_date).to.equal('2022-09-15T11:08:05');
            expect(article.attachments.length).to.equal(0);
            expect(article.thumbnail_url).to.be.undefined;
        });
    });

    it('Test 2', function () {
        return getApp().scrape(JSON.parse(fs.readFileSync('./test/sources/wordpress-v2/wordpress2.json', 'utf-8'))).then(result => {
            const articles = result.articles;
            expect(articles.length).to.equal(10);

            for (const article of articles) {
                expect(article.source).to.equal('wp2-source');
            }

            const article = articles[0];
            expect(article.title).to.equal('Απολογισμός της δράσης της απελθούσας Διοίκησης 2021-2022');
            expect(article.content).to.equal('<h1>Απολογισμός της δράσης της απελθούσας Διοίκησης 2021-2022</h1>\n<h3><a href="https://pdfhost.io/v/S2ZXM7PhW_1666978474377">Διαβάστε όλο τον απολογισμό εδώ</a></h3>\n<p>Με το πέρας της θητείας μας ως Διοικητική Ομάδα του Finance Club UniPi, θα ήθελα κατ’ αρχήν να<br />\nευχαριστήσω το Τμήμα Χρηματοοικονομικής και Τραπεζικής Διοικητικής του Πανεπιστημίου Πειραιώς<br />\nγια την εμπιστοσύνη που έδειξε στην ομάδα μας, καθώς και όλα τα μέλη και τους συνεργάτες που μας<br />\nσυντρόφεψαν σε αυτήν την δημιουργική πορεία, συμβάλλοντας έτσι ουσιαστικά στην επίτευξη του<br />\nκοινού μας στόχου για γεφύρωση του ακαδημαϊκού και επαγγελματικού κόσμου, αλλά και την ατομική<br />\nεξέλιξη των μελών μας σε προσωπικό, επιστημονικό και επαγγελματικό επίπεδο.</p>\n<p>Χριστιάνα Τσέλιου &#8211; Απελθούσα Πρόεδρος του<br />\nFinance Club UniPi</p>');
            expect(article.url).to.equal('https://financeclub.unipi.gr/2022/11/03/%ce%b1%cf%80%ce%bf%ce%bb%ce%bf%ce%b3%ce%b9%cf%83%ce%bc%cf%8c%cf%82-%cf%84%ce%b7%cf%82-%ce%b4%cf%81%ce%ac%cf%83%ce%b7%cf%82-%cf%84%ce%b7%cf%82-%ce%b1%cf%80%ce%b5%ce%bb%ce%b8%ce%bf%cf%8d%cf%83%ce%b1/');
            expect(article.categories.length).to.equal(1);
            expect(article.categories[0].name).to.equal('post grid 1');
            expect(article.categories[0].links).to.deep.equal([
                'https://financeclub.unipi.gr/wp-json/wp/v2/categories/84',
                'https://financeclub.unipi.gr/wp-json/wp/v2/categories',
                'https://financeclub.unipi.gr/wp-json/wp/v2/taxonomies/category',
                'https://financeclub.unipi.gr/wp-json/wp/v2/posts?categories=84',
                'https://api.w.org/{rel}'
            ]);
            expect(article.publication_date).to.equal('2022-11-03T21:19:47');
            expect(article.attachments.length).to.equal(1);
            expect(article.attachments[0].text).to.equal('Διαβάστε όλο τον απολογισμό εδώ');
            expect(article.attachments[0].value).to.equal('https://pdfhost.io/v/S2ZXM7PhW_1666978474377');
            expect(article.attachments[0].attribute).to.equal('href');
            expect(article.thumbnail_url).to.be.undefined;
            expect(articles[1].thumbnail_url).to.equal('https://financeclub.unipi.gr/wp-content/uploads/2022/09/cfa-opengraph-share-image-768x401.png');
        });
    });
});

describe("WordPress parser content", function () {
    const parse = (posts: any[], categories: any[] = []) => {
        const parser = new WordpressV2Parser();
        parser.url = 'https://example.com';
        const source: any = {name: 'wp-content', parser: 'wordpress-v2', options: {articles: {amount: 30}}};
        source.instructions = parser.preprocess(undefined as any);
        parser.source = source;
        return parser.parse(source, [{data: JSON.stringify(categories)}, {data: JSON.stringify(posts)}] as any);
    };

    it('Keeps the escaping of the content', async function () {
        const articles = await parse([{
            title: {rendered: 'Post'},
            content: {rendered: '<p>&lt;script&gt;alert(1)&lt;/script&gt; &amp;lt;b&amp;gt;</p>'},
            link: 'https://example.com/post',
            date: '2022-09-15T11:08:05',
            categories: [],
        }]);
        expect(articles[0].content).to.equal('<p>&lt;script&gt;alert(1)&lt;/script&gt; &amp;lt;b&amp;gt;</p>');
    });

    it('Strips the title copied to extra', async function () {
        const parser = new WordpressV2Parser();
        parser.url = 'https://example.com';
        const source: any = {name: 'wp-include', parser: 'wordpress-v2', options: {articles: {amount: 30}}};
        source.instructions = parser.preprocess({articles: {include: ['title']}} as any);
        parser.source = source;
        const post = {title: {rendered: '&lt;img src=x onerror=alert(1)&gt;Post'}, content: {rendered: ''}, link: 'https://example.com/post', date: '2022-09-15T11:08:05', categories: []};
        const articles = await parser.parse(source, [{data: '[]'}, {data: JSON.stringify([post])}] as any);
        expect(articles[0].title).to.equal('Post');
        expect(articles[0].extra.title).to.equal('Post');
    });

    it('Looks categories up by id and keeps 500 of them at most', async function () {
        const categories = Array.from({length: 20000}, (_, i) => ({id: i, name: `c${i}`, description: '', _links: {}}));
        const post = (ids: number[]) => ({
            title: {rendered: 'Post'},
            content: {rendered: ''},
            link: 'https://example.com/post',
            date: '2022-09-15T11:08:05',
            categories: ids,
        });
        const start = Date.now();
        const articles = await parse([post([3, 1, 600]), post(Array.from({length: 20000}, (_, i) => 100000 + i))], categories);
        expect(Date.now() - start).to.be.below(1000);
        expect(articles[0].categories.map(c => c.name)).to.deep.equal(['c3', 'c1']);
        expect(articles[1].categories.length).to.equal(0);
    });
});
