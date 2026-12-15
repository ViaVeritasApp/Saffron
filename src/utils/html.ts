import {HtmlSkipOptions} from "../parsers/html.parser.js";
import {Attachment} from "../types/article.js";
import {cleanupHTMLText, cleanupPageText, cleanupTextField, MAX_TEXT_LENGTH} from "./decode.js";
import * as cheerio from 'cheerio';

export function parseHTMLField(data: string | any[], excessive: boolean, keepMarkup: boolean = false): string | undefined {
    let ret;
    if (Array.isArray(data) && data[0]?.value)
        ret = data[0].value;
    else if (typeof data === 'string')
        ret = data;
    if (!ret) return ret;

    // A field extracted as markup is returned untouched: cleanupHTMLText decodes entities,
    // which would turn a literal &lt;script&gt; in the copy into a real tag.
    if (!excessive) return keepMarkup ? ret : cleanupHTMLText(ret, false);
    return keepMarkup ? ret.slice(0, MAX_TEXT_LENGTH) : cleanupTextField(ret);
}

const POSITIONAL_PSEUDO = /:(first|last|eq|gt|lt|nth|even|odd|scope)(?![-\w])/;

/**
 * selection.find(selector) in linear time. Before a query, cheerio checks every child of the selection against
 * all the others, which is quadratic in their number; the children of one element never hold each other,
 * so each element is queried on its own and the query is handed the element in the place of its children.
 * @param selection
 * @param selector
 */
export function findIn(selection: cheerio.Cheerio<any>, selector: string): cheerio.Cheerio<any> {
    const elements = selection.toArray();
    if (elements.length === 1) return findInElement(selection, selector);
    if (elements.length === 0 || /^\s*[>+~]/.test(selector) || POSITIONAL_PSEUDO.test(selector)) return selection.find(selector);

    // What a selector finds inside an element, it finds inside the elements around it too.
    const found = outermost(elements).flatMap(element => findInElement(selection._make(element), selector).toArray());
    return selection._make(found);
}

function findInElement(selection: cheerio.Cheerio<any>, selector: string): cheerio.Cheerio<any> {
    const element = selection[0];
    const single = selection.slice(0, 1);
    const children = single.children();
    children.toArray = () => element;
    (single as any).children = () => children;
    return single.find(selector);
}

export const MAX_MATCHES = 500;
export const MAX_FIELD_LENGTH = 1_000_000;

/**
 * The text of a selection, as cheerio's text() reads it, but of the elements that are not inside another
 * of the selection only, so nested matches don't repeat it, and cut to max characters.
 * @param selection
 * @param max
 */
export function selectionText(selection: cheerio.Cheerio<any>, max: number = MAX_FIELD_LENGTH): string {
    let text = '';
    const stack: any[] = outermost(selection.toArray()).reverse();
    while (stack.length && text.length < max) {
        const node = stack.pop();
        if (node.type === 'text') text += node.data;
        else if (node.type !== 'comment' && Array.isArray(node.children))
            for (let i = node.children.length - 1; i >= 0; i--) stack.push(node.children[i]);
    }
    return text.slice(0, max);
}

/**
 * The elements that are not inside another of them, in their order.
 * @param elements
 */
export function outermost<T extends {parent: any}>(elements: T[]): T[] {
    const matched = new Set<any>(elements);
    const covered = new Map<any, boolean>();
    const isCovered = (node: any): boolean => {
        const path: any[] = [];
        let result = false;
        for (let n = node; n; n = n.parent) {
            const known = covered.get(n);
            if (known !== undefined) {
                result = known;
                break;
            }
            path.push(n);
            if (matched.has(n)) {
                result = true;
                break;
            }
        }
        for (const n of path) covered.set(n, result);
        return result;
    };

    const seen = new Set<T>();
    return elements.filter(element => {
        if (seen.has(element)) return false;
        seen.add(element);
        return !isCovered(element.parent);
    });
}

export function isSkippedHTMLNode(skip: HtmlSkipOptions[] | undefined, cheerioLoad: cheerio.CheerioAPI, element: cheerio.BasicAcceptedElems<any>, index: number): boolean {
    if (!skip) return false;

    const load = cheerioLoad(element);
    for (const s of skip) {
        if (_isSkippedHTMLNode(s, load, index))
            return true;
    }

    return false;
}

function _isSkippedHTMLNode(s: any, load: cheerio.Cheerio<any>, index: number): boolean {
    const {
        selector, attribute, text, type,
        position
    } = s;

    if (selector !== undefined) {
        const child = findIn(load, selector);
        if (child.length == 0) return false;

        if (text !== undefined) {
            const toCheck = attribute ? child.attr(attribute) || '' : selectionText(child);
            return matchesSkipText(toCheck, text, type);
        }

        return true;
    } else if (text !== undefined) {
        // text exists and selector does not exist
        return matchesSkipText(selectionText(load), text, type);
    } else if (position !== undefined) {
        return index === position;
    }

    return false;
}

const MAX_EXACT_SKIP_TEXT = 10_000;

function matchesSkipText(toCheck: string, text: string, type?: string): boolean {
    if (type === undefined || type === 'exact')
        return toCheck.length <= Math.max(MAX_EXACT_SKIP_TEXT, text.length) && cleanupHTMLText(toCheck, false) === text;
    else if (type === 'contains')
        return toCheck.includes(text);
    return false;
}

export const MAX_TAGS = 100_000;
const MAX_REBUILT_ELEMENTS = 500_000;
const FORMATTING_TAGS = new Set(['a', 'b', 'big', 'code', 'em', 'font', 'i', 'nobr', 's', 'small', 'strike', 'strong', 'tt', 'u']);

/**
 * Whether the markup is small enough to be parsed: at most MAX_TAGS tags, and few enough formatting
 * elements left open (<b>, <font>, ...) that the copies an HTML parser makes of them after each block
 * stay under MAX_REBUILT_ELEMENTS. Up to three open copies of the same tag count, as the parser keeps.
 * @param html
 */
export function withinMarkupLimits(html: string): boolean {
    const keyCounts = new Map<string, number>();
    const openKeys = new Map<string, string[]>();
    let tags = 0;
    let open = 0;
    let rebuilt = 0;

    for (const [, closing, rawName, attributes] of html.matchAll(/<(\/?)([a-zA-Z][^\s\/<>]*)([^<>]*)/g)) {
        if (++tags > MAX_TAGS) return false;

        const name = rawName.toLowerCase();
        if (FORMATTING_TAGS.has(name)) {
            if (closing) {
                const key = openKeys.get(name)?.pop();
                if (key !== undefined) {
                    keyCounts.set(key, keyCounts.get(key)! - 1);
                    open--;
                }
            } else {
                const key = name + attributes;
                const count = keyCounts.get(key) ?? 0;
                if (count < 3) {
                    keyCounts.set(key, count + 1);
                    openKeys.set(name, [...(openKeys.get(name) ?? []), key]);
                    open++;
                }
            }
        }

        rebuilt += open;
        if (rebuilt > MAX_REBUILT_ELEMENTS) return false;
    }

    return true;
}

export const MAX_LINKS = 500;
export const MAX_LINK_TEXT = 1000;

/**
 * The links (a, link) and images (img) of the markup. Each piece of text belongs to the nearest link
 * around it, so nested links never repeat it; links stop at MAX_LINKS and their text at MAX_LINK_TEXT.
 * @param html
 */
export function extractLinks(html?: string | null): Attachment[] {
    if (!html || !withinMarkupLimits(html)) return [];

    // htmlparser2 builds one element per tag, where an HTML5 parser copies open formatting elements again.
    const $ = cheerio.load(html, {xml: {xmlMode: false}});
    const anchors: Attachment[] = [];
    const images: Attachment[] = [];
    const links: Attachment[] = [];

    const stack: [any, Attachment | null][] = [[$.root()[0], null]];
    while (stack.length) {
        const [node, owner] = stack.pop()!;

        if (node.type === 'text') {
            if (owner && owner.text!.length < MAX_LINK_TEXT)
                owner.text += node.data.slice(0, MAX_LINK_TEXT - owner.text!.length);
            continue;
        }

        let inner = owner;
        if (node.name === 'a' && anchors.length < MAX_LINKS) {
            inner = {text: '', value: node.attribs.href, attribute: 'href'};
            anchors.push(inner);
        } else if (node.name === 'link' && links.length < MAX_LINKS) {
            inner = {text: '', value: node.attribs.href, attribute: 'href'};
            links.push(inner);
        } else if (node.name === 'img' && images.length < MAX_LINKS) {
            images.push({text: node.attribs.alt, value: node.attribs.src, attribute: 'src'});
        }

        const children = node.children ?? [];
        for (let i = children.length - 1; i >= 0; i--)
            stack.push([children[i], inner]);
    }

    return [...anchors, ...images, ...links].slice(0, MAX_LINKS).map(link => ({...link, text: attachmentText(link.text)}));
}

/**
 * The text of an attachment, read out of a page whose entities are decoded already, with no tags.
 * @param text
 */
export function attachmentText(text: string | undefined): string | undefined {
    return typeof text === 'string' ? cleanupPageText(text).trim().slice(0, MAX_LINK_TEXT) : text;
}
