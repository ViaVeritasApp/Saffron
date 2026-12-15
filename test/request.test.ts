import axios from "axios";
import {expect} from "chai";
import {RssParser} from "../src/index.js";
import {isPrivateAddress} from "../src/utils/network.js";
import type {Source} from "../src/index.js";

function parserFor(options: Source<any>['options'] = {}) {
    const parser = new RssParser();
    parser.source = {name: 'request', url: '', parser: 'rss', instructions: {}, options: {allow_private_hosts: true, ...options}};
    return parser;
}

describe("Requests", function () {
    it('Refuses a response past 10 MiB once decompressed', async function () {
        let error: any;
        await parserFor().get('http://127.0.0.1:3123/gzip-11mb').catch(e => error = e);
        expect(error?.message).to.contain('maxContentLength');
    });

    it('Lets a source raise the response limit', async function () {
        const response = await parserFor({axios: {maxContentLength: 12 * 1024 * 1024}}).get('http://127.0.0.1:3123/gzip-11mb');
        expect(response.data.length).to.equal(11 * 1024 * 1024);
    });

    it('Times out after 30 seconds by default', async function () {
        const request = axios.request;
        let config: any;
        axios.request = (async (c: any) => {
            config = c;
            return {data: new ArrayBuffer(0)};
        }) as any;

        try {
            await parserFor().get('http://127.0.0.1:3123/rss1');
        } finally {
            axios.request = request;
        }

        expect(config.timeout).to.equal(30000);
        expect(config.signal).to.not.be.undefined;
    });

    it('Ends a response that never finishes at the deadline', async function () {
        const start = Date.now();
        let error: any;
        await parserFor({axios: {timeout: 300}}).get('http://127.0.0.1:3123/trickle').catch(e => error = e);
        expect(error).to.not.be.undefined;
        expect(Date.now() - start).to.be.below(2000);
    });

    it('Tells private addresses apart', function () {
        for (const address of ['0.0.0.0', '10.1.2.3', '100.64.0.1', '127.0.0.1', '169.254.169.254', '172.16.0.1', '172.31.255.255',
            '192.168.1.1', '224.0.0.1', '255.255.255.255', '::', '::1', '::ffff:127.0.0.1', '::ffff:7f00:1', '::127.0.0.1',
            '64:ff9b::a9fe:a9fe', 'fc00::1', 'fd12:3456::1', 'fe80::1', 'fe80::1%en0', 'fec0::1', 'ff02::1'])
            expect(isPrivateAddress(address), address).to.be.true;

        for (const address of ['8.8.8.8', '100.128.0.1', '172.32.0.1', '192.169.0.1', '2606:4700::1111', '::ffff:8.8.8.8', 'example.com'])
            expect(isPrivateAddress(address), address).to.be.false;
    });

    it('Refuses private addresses unless the source allows them', async function () {
        let error: any;
        await parserFor({allow_private_hosts: false}).get('http://127.0.0.1:3123/rss1').catch(e => error = e);
        expect(error?.message).to.contain('private');

        error = undefined;
        await parserFor({allow_private_hosts: false}).get('http://localhost:3123/rss1').catch(e => error = e);
        expect(error?.message).to.contain('private');

        const response = await parserFor({allow_private_hosts: ['127.0.0.1']}).get('http://127.0.0.1:3123/rss1');
        expect(response.status).to.equal(200);
    });

    it('Refuses a redirect to a private address', async function () {
        const response = await parserFor({allow_private_hosts: true}).get('http://localhost:3123/redirect');
        expect(response.status).to.equal(200);

        let error: any;
        await parserFor({allow_private_hosts: ['localhost']}).get('http://localhost:3123/redirect').catch(e => error = e);
        expect(error?.message).to.contain('private');
    });

    it('Follows 5 redirects at most by default', async function () {
        const request = axios.request;
        let config: any;
        axios.request = (async (c: any) => {
            config = c;
            return {data: new ArrayBuffer(0)};
        }) as any;

        try {
            await parserFor().get('http://127.0.0.1:3123/rss1');
        } finally {
            axios.request = request;
        }

        expect(config.maxRedirects).to.equal(5);
    });
});
