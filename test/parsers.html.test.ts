import {getApp, HTMLParser} from "../src/index.js";
import {expect} from "chai";
import fs from "node:fs"


describe("HTML parser", function () {
    it('Test 1', function () {
        return getApp().scrape(JSON.parse(fs.readFileSync('./test/sources/html/html1.json', 'utf-8'))).then(result => {
            const articles = result.articles;
            expect(articles.length).to.equal(10);

            for (const article of articles) {
                expect(article.source).to.equal('html1-source');

                const invCat = article.categories?.find(cat => cat.name === 'Γενικές Ανακοινώσεις');
                expect(invCat).to.be.undefined;

                expect(article.extra['__categories']).to.not.be.undefined;
                const cat = article.extra['__categories'].find((cat: any) => cat.name === 'Γενικές Ανακοινώσεις');
                expect(cat).to.not.be.undefined;
                expect(cat.links).to.deep.equal(['http://127.0.0.1:3123/html1']);
            }

            const article = articles[0];
            expect(article.extra.__categories[0].name).to.deep.equal('Γενικές Ανακοινώσεις');
            expect(article.title).to.equal('Εις μνήμην Χρυσούλας Τόμπρου');
            expect(article.content).to.equal('Στις 26 Αυγούστου έφυγε από κοντά μας,\n ύστερα από πολύμηνη ασθένεια, το εξαίρετο μέλος ΕΕΠ και εκλεκτή\n συνάδελφος Χρυσούλα Τόμπρου αφήνοντας ένα μεγάλο και δυσαναπλήρωτο κενό\n τόσο στον τομέα Ξένων Γλωσσών του Πανεπιστημίου μας, το οποίο με ζήλο\n υπηρέτησε για 36 συναπτά έτη, όσο και σε εμάς τις συναδέλφους της. Έφυγε\n αθόρυβα όπως αθόρυβη και διακριτική υπήρξε σε όλη της τη ζωή.\n \n Ως καθηγήτρια υπήρξε πάντοτε συνεπής και\n αφοσιωμένη στο καθήκον της με γνήσιο ενδιαφέρον για την επιστήμη της και\n βαθιά αγάπη για τον άνθρωπο. Ανήσυχο και δημιουργικό πνεύμα, πάντα\n ενημερωμένο γύρω από τις τελευταίες εξελίξεις. Ήταν άριστη παιδαγωγός,\n με υψηλό αίσθημα ευθύνης, δεκτική και ανοιχτή σε όλους με ιδιαίτερη\n ευαισθησία σε φοιτητές με δυσκολίες ή προβλήματα.\n \n Ως συνάδελφος ήταν αληθινή, ανιδιοτελής και\n δοτική. Αναλάμβανε αγόγγυστα μεγάλο φόρτο εργασίας πάντα σκεπτόμενη την\n διευκόλυνση του έργου των άλλων. Θα της είμαστε πάντα ευγνώμονες για την\n καθοδήγηση και ενθάρρυνση όλων μας στα πρώτα μας βήματα στο χώρο της\n τριτοβάθμιας εκπαίδευσης. Την ευχαριστούμε για την κατανόησή της, τις\n πολύτιμες συμβουλές και τη συμπαράστασή της στις δύσκολες στιγμές μας ως\n γνήσια φίλη, συνάδελφος και έμπειρη μητέρα. Υπήρξαμε τυχεροί που\n συνεργαστήκαμε μαζί της για πολλά χρόνια.\n \n Θα έχει πάντα τη θέση της στο Γραφείο Ξένων\n Γλωσσών και στην καρδιά μας. Την αποχαιρετούμε με θλίψη, πόνο και\n συγκίνηση αλλά και με την υπόσχεση ότι θα συνεχίσουμε το έργο της και θα\n αξιοποιήσουμε την ανεκτίμητη κληρονομιά που άφησε σε όλους μας.\n \n Στους οικείους της εκφράζουμε τα ειλικρινή\n μας συλλυπητήρια και τη συμμετοχή μας στο βαρύ πένθος τους. Να τη\n θυμούνται πάντα με αγάπη και υπερηφάνεια.\n \n Μέλη ΕΕΠ Γραφείου Ξένων Γλωσσών\n Όσοι επιθυμούν να προσφέρουν κάτι στη μνήμη της, μπορούν να καταθέσουν\n χρήματα στην Κιβωτό του Κόσμου. Παραθέτουμε τους λογαριασμού της\n Κιβωτού.\n \n EUROBANK: 0026 0178 870100 872073 IBAN : GR3702601780000870100872073\n SWIFT / BIC: ERBKGRAA (ΓΙΑ ΕΞΩΤΕΡΙΚΟ)\n ΤΡΑΠΕΖΑ ΠΕΙΡΑΙΩΣ: 5023 – 032595 - 870 IBAN:GR3801720230005023032595870\n \n ΕΘΝΙΚΗ ΤΡΑΠΕΖΑ: 100/296102-42 IBAN: GR6201101000000010029610242\n ALPHA BANK: 183002002003534 IBAN: GR4801401830183002002003534\n \n \n Σημείωση\n \n : Κατά την κατάθεση, στην αιτιολογία να συμπληρώσετε (υποχρεωτικά) ότι η\n δωρεά γίνεται εις μνήμην της ΧΡΥΣΟΥΛΑΣ ΤΟΜΠΡΟΥ.\n \n Μετά τη δωρεά σας, παρακαλούμε να επικοινωνήσετε με την Κιβωτό\n προκειμένου να κρατήσουμε τα στοιχεία της απόδειξης.\n \n Τηλ. Επικοινωνίας: 210 5141953 - 210 5141935');
            expect(article.url).to.equal('/unipi/el/ανακοινώσεις/item/13591-εις-μνήμην-χρυσούλας-τόμπρου.html');
            expect(article.publication_date).to.equal('Τετάρτη, 14 Σεπτεμβρίου 2022 12:15');
            expect(article.attachments.length).to.equal(0);
            expect(article.thumbnail_url).to.be.undefined;
        });
    });

    it('Test 2', function () {
        return getApp().scrape(JSON.parse(fs.readFileSync('./test/sources/html/html2.json', 'utf-8'))).then(result => {
            const articles = result.articles;
            expect(articles.length).to.equal(10);

            for (const article of articles) {
                expect(article.source).to.equal('html2-source');
                expect(article.categories.length).to.equal(1);
                expect([
                    '\\t\\t\\t\\tΠΡΟΠΤΥΧΙΑΚΕΣ ΣΠΟΥΔΕΣ',
                    '\\t\\t\\t\\tΕΚΔΗΛΩΣΕΙΣ - ΣΗΜΑΝΤΙΚΑ',
                    '\\t\\t\\t\\tΜΕΤΑΠΤΥΧΙΑΚΕΣ ΣΠΟΥΔΕΣ',
                    '\\t\\t\\t\\tΕΚΔΗΛΩΣΕΙΣ - ΣΗΜΑΝΤΙΚΑ',
                    '\\t\\t\\t\\tΠΡΟΠΤΥΧΙΑΚΟ ΤΟΜΕΑ ΔΙΕΘΝΩΝ ΣΠΟΥΔΩΝ',
                    '\\t\\t\\t\\tΠΡΟΚΗΡΥΞΕΙΣ - ΕΞΕΛΙΞΕΙΣ ΜΕΛΩΝ ΔΕΠ',
                    '\\t\\t\\t\\tΔΙΔΑΚΤΟΡΙΚΕΣ ΣΠΟΥΔΕΣ',
                    "\\t\\t\\t\\tΠΡΟΠΤΥΧΙΑΚΟ ΤΟΜΕΑ Β' ΙΔΙΩΤΙΚΟΥ ΔΙΚΑΙΟΥ",
                ].includes(article.categories[0].name)).to.be.true;
                expect(article.categories[0].links.length).to.equal(1);
                expect(article.categories[0].links[0]).to.equal('http://127.0.0.1:3123/html2');
            }

            const article = articles[0];
            expect(article.title).to.equal('\\t\\t\\t\\t\\t\\tΕΚΤΑΚΤΗ ΑΝΑΚΟΙΝΩΣΗ ΓΙΑ ΤΗΝ ΟΡΚΩΜΟΣΙΑ ΠΤΥΧΙΟΥΧΩΝ ΙΟΥΝΙΟΥ -ΙΟΥΛΙΟΥ 2022 (ΚΛΙΜ. Β 18-10-2022) \\t\\t\\t\\t\\t');
            expect(article.content).to.equal('Εν όψει της ορκωμοσίας των πτυχιούχων Ιουνίου - Ιουλίου 2022 σας ενημερώνουμε ότι λόγω έκτακτης υποχρέωσης του Κοσμήτορα της Σχολής η ώρα έναρξης της τελετής της ορκωμοσίας του 2ου Κλιμακίου 18-10-2022 (ΕΠΩΝΥΜΑ: ΚΑΡΑΜΠ. - ΜΠΑΓ.) μεταφέρεται από τις 09.00 π.μ. για τις 09.45 π.μ.');
            expect(article.url).to.equal('/anakoinoseis_kai_ekdiloseis/proboli_anakoinosis/ektakti_anakoinosi_gia_tin_orkomosia_ptychioychon_ioynioy_ioylioy_2022_klim_b_18_10_2022/');
            expect(article.publication_date).to.equal('2022-10-14');
            expect(article.attachments.length).to.equal(0);
            expect(article.thumbnail_url).to.be.undefined;
        });
    });

    it('Test 3', function () {
        return getApp().scrape(JSON.parse(fs.readFileSync('./test/sources/html/html3.json', 'utf-8'))).then(result => {
            const articles = result.articles;
            expect(articles.length).to.equal(20);

            for (const article of articles) {
                expect(article.source).to.equal('html3-source');
                expect(article.extra['__categories'].length).to.equal(1);
                expect(article.extra['__categories'][0].name).to.equal('Νέα');
                expect(article.extra['__categories'][0].links.length).to.equal(1);
                expect(article.extra['__categories'][0].links[0]).to.equal('http://127.0.0.1:3123/html3');
            }

            const article = articles[0];
            expect(article.title).to.equal('Ηλεκτρονικη υποβολη διπλωματικων και ερευνητικων εργασιων στη Βιβλιοθηκη και το Αρχειο του ΤΑΜΠΠ, Οκτωβρίου - Νοεμβρίου 2022' + ' - ' + article.publication_date);
            expect(article.content).to.equal('Η κατάθεση της Διπλωματικής και της Ερευνητικής Εργασίας στη Βιβλιοθήκη και το Αρχείο του Τμήματος Αρχιτ');
            expect(article.url).to.equal('/el/news/news/ilektroniki-ypovoli-diplomatikon-kai-ereynitikon-ergasion-sti-vivliothiki-kai-to-arheio-toy-tampp-6355.html');
            expect(article.publication_date).to.equal('31/10/2022');
            expect(article.attachments.length).to.equal(0);
            expect(article.thumbnail_url).to.be.undefined;
        });
    });

    it('Test 4', function () {
        return getApp().scrape(JSON.parse(fs.readFileSync('./test/sources/html/html4.json', 'utf-8'))).then(result => {
            const articles = result.articles;
            expect(articles.length).to.equal(10);

            for (const article of articles) {
                expect(article.source).to.equal('html4-source');
                expect(article.extra['__categories'].length).to.equal(1);
                expect(article.extra['__categories'][0].name).to.equal('Γενικές Ανακοινώσεις');
                expect(article.extra['__categories'][0].links.length).to.equal(1);
                expect(article.extra['__categories'][0].links[0]).to.equal('http://127.0.0.1:3123/html4');
            }

            const article = articles[0];
            expect(article.title).to.equal('Αναβολή Μαθήματος Υδροδυναμική Σχεδίαση Μικρών Σκαφών');
            expect(article.content).to.equal('Το μάθημα Υδροδυναμική Σχεδίαση Μικρών Σκαφών της Δευτέρας 7 Νοεμβρίου του κου Γρηγορόπουλου\n αναβάλλεται λόγω εκτάκτου γεγονότος.');
            expect(article.url).to.equal('/general_news/1108/anaboli_mathimatos_ydrodynamiki_sxediasi_mikrwn_skafwn');
            expect(article.publication_date).to.equal('Friday, 04 Νοεμβρίου 2022 - Γενικές Ανακοινώσεις');
            expect(article.attachments.length).to.equal(0);
            expect(article.thumbnail_url).to.be.undefined;
        });
    });

    it('Option: html', function () {
        return getApp().scrape(JSON.parse(fs.readFileSync('./test/sources/html/html6.json', 'utf-8'))).then(result => {
            const articles = result.articles;
            expect(articles.length).to.equal(10);

            const article = articles[0];
            // The same field html1 reads as text, asked for as markup.
            expect(article.content).to.contain('<p style="text-align: justify;">');
            expect(article.content).to.contain('Στις 26 Αυγούστου έφυγε από κοντά μας');

            // Every other field is untouched by the option.
            expect(article.title).to.equal('Εις μνήμην Χρυσούλας Τόμπρου');
            expect(article.url).to.equal('/unipi/el/ανακοινώσεις/item/13591-εις-μνήμην-χρυσούλας-τόμπρου.html');
        });
    });

    it('Option: skip', function () {
        return getApp().scrape(JSON.parse(fs.readFileSync('./test/sources/html/html5.json', 'utf-8'))).then(result => {
            const articles = result.articles;
            expect(articles.length).to.equal(5);

            for (const article of articles) {
                expect(article.source).to.equal('html5-source');
                expect(article.categories.length).to.equal(0);

                expect(article.title).to.not.equal('Μουσική, τραγούδι και χορός στην υποδοχή των πρωτοετών στο ΕΜΠ');
                expect(article.title).to.not.equal("Υποδοχή Πρωτοετών ΕΜΠ - με μουσική και χορό - 24/10/2022");
                expect(article.publication_date).to.not.equal("Tuesday, 25 Οκτωβρίου 2022 - Ανακοινώσεις Προπτυχιακών");
                expect(article.title).to.not.equal("Αναπληρώσεις του μαθήματος Μηχανουργικές Κατεργασίες");
                expect(article.title).to.not.equal("ΠΡΟΓΡΑΜΜΑ ΚΛΕΙΣΤΗΣ ΑΙΘΟΥΣΑΣ ΑΘΛΟΠΑΙΔΙΩΝ 2022 - 2023");
            }
        });
    });
});

function parseHTML(page: string, article: any, extra: any = {}, amount: number = 30) {
    const parser = new HTMLParser();
    parser.url = 'https://example.com/news';
    const source: any = {
        name: 'html-unit',
        parser: 'html',
        options: {articles: {amount, extract_attachments_from_content: true}},
        instructions: {container: '.item', article, ...extra},
    };
    parser.validate(source.instructions);
    parser.source = source;
    return parser.parse(source, {data: page} as any);
}

describe("HTML parser text", function () {
    const page = `<div class="item"><p class="body">&lt;script&gt;alert(1)&lt;/script&gt; &amp;lt;b&amp;gt; text</p><span class="x">&lt;b&gt;hi&lt;/b&gt;</span></div>`;

    it('Returns text read from the page as text', async function () {
        const articles = await parseHTML(page, {content: {class: '.body'}, x: {class: '.x'}});
        expect(articles[0].content).to.equal('alert(1) &lt;b&gt; text');
        expect(articles[0].extra.x).to.equal('hi');
    });

    it('Keeps the escaping of markup read with html', async function () {
        const articles = await parseHTML(page, {content: {class: '.body', html: true}});
        expect(articles[0].content).to.equal('&lt;script&gt;alert(1)&lt;/script&gt; &amp;lt;b&amp;gt; text');
    });

    it('Returns attachment text with no tags', async function () {
        const articles = await parseHTML('<div class="item"><a class="f" href="https://example.com/f.pdf">&lt;img src=x onerror=alert(1)&gt;File</a></div>', {
            attachments: {class: '.f', attributes: ['href']},
        });
        expect(articles[0].attachments.map(a => a.text)).to.deep.equal(['File']);
    });

    it('Escapes text joined into a field read with html', async function () {
        const articles = await parseHTML(page, {
            content: {class: '.body', html: true},
            x: {class: '.x', parent: 'content'},
        });
        expect(articles[0].content).to.equal('&lt;script&gt;alert(1)&lt;/script&gt; &amp;lt;b&amp;gt; text&lt;b&gt;hi&lt;/b&gt;');
    });
});

describe("HTML parser limits", function () {
    it('Refuses a page whose markup would make too many elements', async function () {
        const page = '<p>' + Array.from({length: 2000}, (_, i) => `<b class="c${i}">`).join('') + '<div class="item"><p class="body">x</p></div>'.repeat(5000);
        const start = Date.now();
        let error: any;
        try {
            await parseHTML(page, {content: {class: '.body'}});
        } catch (e) {
            error = e;
        }
        expect(error?.message).to.contain('tags');
        expect(Date.now() - start).to.be.below(500);
    });

    it('Reads the fields of a container with many children in linear time', async function () {
        const page = `<div class="item">${'<br>'.repeat(30000)}<p class="title">Title</p><p class="body">Body</p></div>`;
        const start = Date.now();
        const articles = await parseHTML(page, {title: {class: '.title'}, content: {class: '.body'}});
        expect(Date.now() - start).to.be.below(1000);
        expect(articles[0].title).to.equal('Title');
        expect(articles[0].content).to.equal('Body');
    });
});

describe("HTML parser nested matches", function () {
    const nested = `<div class="item">${'<div class="t" data-a="1" data-b="2">x'.repeat(3000)}${'</div>'.repeat(3001)}`;

    it('Reads the text of nested matches once', async function () {
        const start = Date.now();
        const articles = await parseHTML(nested, {
            content: {class: '.t'},
            list: {class: '.t', multiple: true},
            attrs: {class: '.t', attributes: ['data-a', 'data-b']},
        });
        expect(Date.now() - start).to.be.below(1000);
        expect(articles[0].content).to.equal('x'.repeat(3000));
        expect(articles[0].extra.list).to.deep.equal(['x'.repeat(3000)]);
        expect(articles[0].extra.attrs.map((a: any) => a.text)).to.deep.equal(['x'.repeat(3000), 'x'.repeat(3000)]);
    });

    it('Keeps 500 matches of a field at most', async function () {
        const page = `<div class="item">${'<span class="s">y</span>'.repeat(800)}</div>`;
        const articles = await parseHTML(page, {list: {class: '.s', multiple: true}});
        expect(articles[0].extra.list.length).to.equal(500);
    });
});

describe("HTML parser skip", function () {
    it('Counts skipped containers toward the amount', async function () {
        const page = '<div class="item"><p class="t">ad</p></div>' + '<div class="item"><p class="t">news</p></div>'.repeat(5);
        const articles = await parseHTML(page, {title: {class: '.t'}}, {skip: [{selector: '.t', text: 'ad'}]}, 3);
        expect(articles.map(a => a.title)).to.deep.equal(['news', 'news']);
    });

    it('Compares the text of nested matches once, and no text past 10000 characters', async function () {
        const page = `<div class="item"><h2>first</h2><p class="t">a<span class="t">d</span></p></div><div class="item"><h2>second</h2><p class="t">${' '.repeat(20000)}ad</p></div>`;
        const articles = await parseHTML(page, {title: {class: 'h2'}}, {skip: [{selector: '.t', text: 'ad'}]});
        expect(articles.map(a => a.title)).to.deep.equal(['second']);
    });
});

describe("Article URLs", function () {
    it('Drops URLs whose scheme is not http or https and keeps relative ones', async function () {
        const {articles} = await getApp().scrape({
            name: 'unsafe-links',
            url: 'http://127.0.0.1:3123/unsafe-links',
            parser: 'html',
            options: {},
            instructions: {
                container: '.item',
                article: {
                    url: {class: '.t', attributes: ['href']},
                    thumbnail_url: {class: '.i', attributes: ['src']},
                    content: {class: '.c', html: true},
                },
            },
        } as any);
        expect(articles[0].url).to.be.undefined;
        expect(articles[0].thumbnail_url).to.be.undefined;
        expect(articles[0].attachments.map(a => a.value)).to.deep.equal(['/ok', 'https://example.com/a']);
    });
});

describe("Publication dates", function () {
    it('Come back with no tags', async function () {
        const {articles} = await getApp().scrape({
            name: 'dates',
            url: 'http://127.0.0.1:3123/dates',
            parser: 'html',
            options: {},
            instructions: {container: '.item', article: {publication_date: {class: '.d'}}},
        } as any);
        expect(articles[0].publication_date).to.equal('12/03/2024');
    });
});
