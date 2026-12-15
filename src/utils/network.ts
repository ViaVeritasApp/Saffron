import dns from "node:dns";
import http from "node:http";
import net from "node:net";

function parseIPv4(address: string): number[] | null {
    if (!net.isIPv4(address)) return null;
    return address.split('.').map(Number);
}

function parseIPv6(address: string): number[] | null {
    address = address.split('%')[0];
    if (!net.isIPv6(address)) return null;

    const lastColon = address.lastIndexOf(':');
    const v4 = parseIPv4(address.slice(lastColon + 1));
    if (v4) address = `${address.slice(0, lastColon + 1)}${((v4[0] << 8) | v4[1]).toString(16)}:${((v4[2] << 8) | v4[3]).toString(16)}`;

    const [head, tail] = address.split('::');
    const headGroups = head ? head.split(':') : [];
    const tailGroups = tail ? tail.split(':') : [];
    const zeros = tail === undefined ? [] : new Array(8 - headGroups.length - tailGroups.length).fill('0');
    return [...headGroups, ...zeros, ...tailGroups].map(g => parseInt(g, 16));
}

function isPrivateIPv4([a, b]: number[]): boolean {
    return a === 0 || a === 10 || a === 127 || a >= 224
        || (a === 100 && b >= 64 && b <= 127)
        || (a === 169 && b === 254)
        || (a === 172 && b >= 16 && b <= 31)
        || (a === 192 && b === 168);
}

/**
 * Whether an IP address is one a scraped site must not make us reach: unspecified, loopback,
 * private, link-local, carrier-grade NAT, multicast or reserved, IPv4-mapped and IPv4-compatible
 * forms included. Anything that is not an IP address is not private.
 */
export function isPrivateAddress(address: string): boolean {
    const v4 = parseIPv4(address);
    if (v4) return isPrivateIPv4(v4);

    const v6 = parseIPv6(address);
    if (!v6) return false;

    const embedsIPv4 = (v6.slice(0, 5).every(g => g === 0) && (v6[5] === 0 || v6[5] === 0xffff))
        || (v6[0] === 0x64 && v6[1] === 0xff9b && v6.slice(2, 6).every(g => g === 0));
    if (embedsIPv4) return isPrivateIPv4([v6[6] >> 8, v6[6] & 0xff, v6[7] >> 8, v6[7] & 0xff]);

    return (v6[0] & 0xfe00) === 0xfc00 || (v6[0] & 0xffc0) === 0xfe80 || (v6[0] & 0xffc0) === 0xfec0 || (v6[0] & 0xff00) === 0xff00;
}

function refusal(host: string): Error {
    return Object.assign(new Error(`refused to connect to ${host}: the address is private`), {code: 'ERR_PRIVATE_ADDRESS'});
}

function guardedLookup(hostname: string, options: any, callback: (...args: any[]) => void) {
    dns.lookup(hostname, {...options, all: true}, (err, addresses: dns.LookupAddress[]) => {
        if (err) return callback(err);
        if (addresses.some(a => isPrivateAddress(a.address))) return callback(refusal(hostname));
        if (options?.all) return callback(null, addresses);
        callback(null, addresses[0].address, addresses[0].family);
    });
}

/**
 * Makes the agent refuse to connect to a private address, the resolved address of a hostname
 * included, so a redirect or a DNS answer cannot point a request inside the network.
 * @param agent
 * @param allowed Hostnames and IP addresses that may still be reached.
 */
export function guardAgent<A extends http.Agent>(agent: A, allowed: Set<string>): A {
    const createConnection = (agent as any).createConnection;
    (agent as any).createConnection = function (this: A, options: any, callback: (err: Error | null, socket?: any) => void) {
        const host = String(options.host ?? options.hostname ?? '').replace(/^\[(.*)]$/, '$1').toLowerCase();

        if (!allowed.has(host)) {
            if (net.isIP(host)) {
                if (isPrivateAddress(host)) {
                    process.nextTick(callback, refusal(host));
                    return undefined;
                }
            } else {
                options = {...options, lookup: guardedLookup};
            }
        }

        return createConnection.call(this, options, callback);
    };

    return agent;
}

/**
 * The value, unless it is a URL with a scheme other than http or https (javascript:, data:, mailto:, ...).
 * A relative reference is kept, to be resolved against the page it came from.
 * @param value
 */
export function webUrl<T>(value: T): T | undefined {
    if (typeof value !== 'string') return value;
    const scheme = /^([a-zA-Z][a-zA-Z0-9+.-]*):/.exec(value.replace(/[\t\n\r]/g, '').replace(/^[\u0000-\u0020]+/, ''));
    if (!scheme) return value;
    const name = scheme[1].toLowerCase();
    return name === 'http' || name === 'https' ? value : undefined;
}
