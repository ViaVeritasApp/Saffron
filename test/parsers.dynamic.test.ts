import {getApp, initializeApp, Parser} from "../src/index.js";
import {expect} from "chai";
import {Dynamic1} from "./abc_dynamics.js";

initializeApp({sources: {allow_private_hosts: true}})

describe("Dynamic parser", function () {
    it('Test 1', function () {
        return getApp().scrape({
            url: 'http://127.0.0.1:3123/rss1',
            name: 'dynamic1-source',
            parser: 'dynamic',
            options: {
                dynamic_sources: [new Dynamic1()],
                ignore_certificates: true
            },
            instructions: {
                implementation: 'dynamic-1'
            }
        }).then(result => {
            const articles = result.articles;

            expect(articles.length).to.equal(7);
            for (const article of articles) {
                expect(article.source).to.equal('dynamic1-source');
            }

            const article = articles[0];
            expect(article.title).to.equal('ΣΧΕΤΙΚΑ ΜΕ ΤΗΝ ΕΠΑΝΑΛΗΠΤΙΚΗ ΕΞΕΤΑΣΗ ΠΕΡΙΟΔΟΥ ΣΕΠΤΕΜΒΡΙΟΥ 2022');
            expect(article.content).to.equal("<p>ΣΤΑ ΕΓΓΡΑΦΑ ΑΝΑΡΤΗΘΗΚΑΝ ΤΑ ΘΕΜΑΤΑ ΤΗΣ ΕΞΕΤΑΣΗΣ-ΕΡΓΑΣΙΑΣ ΠΕΡΙΟΔΟΥ ΣΕΠΤΕΜΒΡΙΟΥ 2022. ΝΑ\n ΤΑ ΕΧΕΤΕ ΤΥΠΩΜΕΝΑ ΜΑΖΙ ΣΑΣ ΔΙΟΤΙ ΔΕΝ ΘΑ ΔΙΑΝΕΜΗΘΟΥΝ ΦΩΤΟΤΥΠΙΕΣ. ΟΣΟΙ/ΕΣ ΧΡΕΙΑΖΟΝΤΑΙ ΒΕΒΑΙΩΣΗ ΣΥΜΜΕΤΟΧΗΣ\n ΣΤΗΝ ΕΞΕΤΑΣΗ ΚΑΤΕΒΑΖΟΥΝ ΚΑΙ ΣΥΜΠΛΗΡΩΝΟΥΝ ΤΟ ΣΧΕΤΙΚΟ ΑΡΧΕΙΟ ΠΟΥ ΥΠΑΡΧΕΙ ΣΤΑ ΕΓΓΡΑΦΑ.</p>\n <p>ΚΑΛΟ ΚΑΛΟΚΑΙΡΙ ΚΑΙ ΚΑΛΟ ΔΙΑΒΑΣΜΑ!</p>");
            expect(article.url).to.equal('https://eclass.uoa.gr/modules/announcements/index.php?an_id=416759&course=AEROSPACE119');
            expect(article.publication_date).to.equal('Sun, 31 Jul 2022 23:59:39 +0300');
            expect(article.categories.length).to.equal(0);
            expect(article.attachments.length).to.equal(0);
            expect(article.thumbnail_url).to.be.undefined;
        });
    });
});

class Echo extends Parser<any> {
    get name(): string {
        return 'echo';
    }

    validate(): void {
    }

    async request(): Promise<any> {
        await new Promise(resolve => setTimeout(resolve, 50));
        return this.url;
    }

    async parse(source: any, url: any): Promise<any[]> {
        return [{title: `${source.name} ${url} ${this.url}`, categories: [], attachments: [], extra: {}}];
    }
}

describe("Dynamic parser state", function () {
    it('Keeps the source and URL of each scrape apart', async function () {
        const echo = new Echo();
        const scrape = (name: string) => getApp().scrape({
            url: `http://127.0.0.1:3123/${name}`,
            name,
            parser: 'dynamic',
            options: {dynamic_sources: [echo]},
            instructions: {implementation: 'echo'},
        });
        const [a, b] = await Promise.all([scrape('a'), scrape('b')]);
        expect(a.articles[0].title).to.equal('a http://127.0.0.1:3123/a http://127.0.0.1:3123/a');
        expect(b.articles[0].title).to.equal('b http://127.0.0.1:3123/b http://127.0.0.1:3123/b');
    });
});
