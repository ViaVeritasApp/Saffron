import type {AxiosResponse} from "axios";
import * as cheerio from 'cheerio';
import striptags from "striptags";
import { Parser } from "../types/parser.js";
import {Source} from "../types/source.js";
import { Article } from "../types/article.js";
import {cleanupPageText, cleanupTextField, escapeHTML} from "../utils/decode.js";
import {
    attachmentText, extractLinks, findIn, isSkippedHTMLNode, MAX_FIELD_LENGTH, MAX_MATCHES, MAX_TAGS, outermost,
    parseHTMLField, selectionText, withinMarkupLimits
} from "../utils/html.js";

export type HtmlSkipOptions = {
    selector?: string;
    attribute?: string;
    text?: string;
    type?: 'exact' | 'contains'; // Default is 'exact'
} | {
    position: number;
};

type HTMLAttribute = {
    attribute: string;
    value: string | null;
    text: string;
};

export type HTMLInstructions = {
    container: string;
    scripting_enabled?: boolean;
    skip?: HtmlSkipOptions[];
    article: {
        [field: string]: {
            parent?: string;

            class?: string;
            find?: string[];
            attributes?: string[];
            multiple?: boolean;
            html?: boolean;

            static?: string;
        };
    };
}

export class HTMLParser extends Parser<HTMLInstructions> {
    static id = 'html';

    validate(s?: any): void {
        // This exists only for typescript, it is not valid and will not run at runtime.
        const scrape = s as HTMLInstructions;

        if (typeof scrape !== 'object' || Array.isArray(scrape))
            throw new Error("must be a JSON object");

        if (typeof scrape.container !== 'string')
            throw new Error("container must be a string");

        if (typeof scrape.scripting_enabled !== 'undefined' && typeof scrape.scripting_enabled !== 'boolean')
            throw new Error("scriptingEnabled must be a boolean");

        if (typeof scrape.article !== 'object' || Array.isArray(scrape.article))
            throw new Error("article must be JSON object");

        if (scrape.skip !== undefined && !Array.isArray(scrape.skip))
            throw new Error("skip must be an array");
        for (const index in scrape.skip ?? []) {
            const item = scrape.skip![index];
            if (typeof item !== 'object')
                throw new Error(`skip.${index} must be an object`);
            const keys = Object.keys(item);
            const {
                selector, text, attribute, type,
                position
            } = (<any>item);

            if(keys.includes("attribute") && !keys.includes("text")) {
                throw new Error(`skip.${index}.attribute must be together with "text"`);
            }

            if (keys.includes('selector') || keys.includes('text') || keys.includes("attribute")) {
                if (keys.includes('position'))
                    throw new Error(`skip.${index}.position cannot be together with "selector". "text" ot "attribute"`);

                if (selector !== undefined && typeof selector !== 'string')
                    throw new Error(`skip.${index}.selector must be a string`);
                if (text !== undefined && typeof text !== 'string')
                    throw new Error(`skip.${index}.text must be a string`);
                if (attribute !== undefined && typeof attribute !== 'string')
                    throw new Error(`skip.${index}.attribute must be a string`);

                if (keys.includes('type') && type !== 'exact' && type !== 'contains')
                    throw new Error(`skip.${index}.type must be a "exact" or "contains"`);
            } else if (keys.includes('position')) {
                if (typeof position !== 'number' || position < 0)
                    throw new Error(`skip.${index}.position must be a zero or positive number`);
            } else
                throw new Error(`skip.${index} contains illegal fields`);
        }

        const articleKeys = Object.keys(scrape.article);

        if ((new Set(articleKeys)).size !== articleKeys.length)
            throw new Error("article cannot have duplicates keys");

        for (const key of Object.keys(scrape.article)) {
            const options = scrape.article[key];

            if (typeof options.parent !== 'string' && options.parent !== undefined)
                throw new Error(`article.${key}.parent must be string`);

            if (typeof options.class !== 'string' && options.class !== undefined)
                throw new Error(`article.${key}.class must be string`);

            if (options.find !== undefined && (!Array.isArray(options.find) || options.find.some(a => typeof a !== 'string')))
                throw new Error(`article.${key}.find must be string array`);

            if (options.attributes !== undefined && (!Array.isArray(options.attributes) || options.attributes.some(a => typeof a !== 'string')))
                throw new Error(`article.${key}.attributes must be string array`);

            if (typeof options.multiple !== 'boolean' && options.multiple !== undefined)
                throw new Error(`article.${key}.multiple must be boolean`);

            if (typeof options.html !== 'boolean' && options.html !== undefined)
                throw new Error(`article.${key}.html must be boolean`);

            // Attributes read attribute values, which have no markup to keep.
            if (options.html && options.attributes !== undefined)
                throw new Error(`article.${key}.html cannot be combined with attributes`);

            if (typeof options.static !== 'string' && options.static !== undefined)
                throw new Error(`article.${key}.static must be string`);

            // If static exists, then except parent all fields must not be defined
            if (options.static !== undefined) {
                if (options.class !== undefined || options.find !== undefined || options.attributes !== undefined || options.multiple !== undefined || options.html !== undefined)
                    throw new Error(`article.${key}: when the static key is defined the keys class, find, attributes, multiple and html must not be defined`);
            }
            // At least one field must be mentioned
            else if (options.class === undefined && options.find === undefined && options.attributes === undefined && options.multiple === undefined)
                throw new Error(`article.${key} at least one option must be defined`);
        }
    }

    async parse(source: Source<HTMLInstructions>, response: AxiosResponse): Promise<Article[]> {
        const instructions = source.instructions;

        if (!withinMarkupLimits(response.data))
            throw new Error(`the page has more than ${MAX_TAGS} tags or too many formatting elements left open`);

        const articles: Article[] = [];
        const cheerioLoad = cheerio.load(response.data, {
            scriptingEnabled: instructions.scripting_enabled,
        });

        let examined = 0;
        cheerioLoad(instructions.container).each((index, element) => {
            if (examined++ >= source.options?.articles?.amount!) return false;
            if (isSkippedHTMLNode(instructions.skip, cheerioLoad, element, index)) return;

            const articleData: Record<string, any> = {};
            const options = instructions.article;

            // Get data for each option
            for (const item in options) {
                const opts = options[item];

                if (opts.static !== undefined) {
                    articleData[item] = opts.static;
                    continue;
                }

                const _class = opts.class ?? undefined;
                const find = opts.find ?? [];
                const multiple = opts.multiple ?? false;
                const attributes = opts.attributes ?? [];
                const asHtml = opts.html ?? false;

                if (find.length == 0 && !multiple && attributes.length == 0) {
                    const location = findIn(cheerioLoad(element), opts.class!);
                    articleData[item] = asHtml ? (location.html() ?? '') : selectionText(location);
                } else
                    articleData[item] = this.getData(cheerioLoad, element, multiple, attributes, find, _class, asHtml);
            }

            // Utility to merge fields with parent
            for (const item in options) {
                const parent = options[item].parent;
                if (!parent) continue;

                // Text joined into markup is escaped, so it stays text.
                const intoMarkup = options[parent]?.html === true && !options[item].html && options[item].static === undefined;
                const join = (value: any) => intoMarkup && typeof value === 'string' ? escapeHTML(value) : value;

                // Parent is string
                if (typeof articleData[parent] === 'string') {
                    // Parent (string) - Child (string)
                    if (typeof articleData[item] === 'string')
                        articleData[parent] += join(articleData[item]);
                    // Parent (string) - Child (array)
                    else if (Array.isArray(articleData[item]))
                        articleData[parent] += articleData[item].reduce((acc, curr) => acc + join(curr.value), '');
                } else if (Array.isArray(articleData[parent])) {
                    // Parent (array) - Child (string)
                    if (typeof articleData[item] === 'string')
                        articleData[parent].push(...(articleData[item] ? [articleData[item]] : []));
                    // Parent (array) - Child (array)
                    else if (Array.isArray(articleData[item]))
                        articleData[parent].push(...(articleData[item] ? articleData[item] : []));
                }
            }

            const article = {
                categories: [],
                attachments: [],
                extra: {},
            } as Partial<Article>;

            const keepsMarkup = (field: string) => options[field]?.html === true;

            article.title = parseHTMLField(articleData.title, true, keepsMarkup('title'));
            const content = parseHTMLField(articleData.content, false, true);
            article.content = keepsMarkup('content') ? content : cleanupPageText(content);
            article.url = parseHTMLField(articleData.url, false);
            article.publication_date = parseHTMLField(articleData.publication_date, false);
            article.thumbnail_url = parseHTMLField(articleData.thumbnail_url, false);

            article.author_name = parseHTMLField(articleData.author_name, true, keepsMarkup('author_name'));
            article.author_image_url = parseHTMLField(articleData.url, false);

            if (articleData.categories) {
                if (Array.isArray(articleData.categories)) {
                    for(const c of articleData.categories) {
                        article.categories!.push({
                            name: cleanupTextField(c),
                            links: [this.url]
                        });
                    }
                } else {
                    article.categories!.push({
                        name: cleanupTextField(articleData.categories),
                        links: [this.url]
                    });
                }
            }

            for(const d of articleData.attachments ?? []) {
                article.attachments!.push(typeof d === 'object' ? {...d, text: attachmentText(d.text)} : d);
            }

            if (source.options?.articles?.extract_attachments_from_content) {
                article.attachments!.push(...extractLinks(article.content));
            }

            // For each extra data. Data that are not described in the baseData variable.
            Object.entries(articleData).forEach(([field, value]) => {
                if (HTMLParser.BASIC_DATA.includes(field as any) || !value) return;
                article.extra![field] = keepsMarkup(field) || options[field]?.static !== undefined ? value : this.asText(value);
            });

            articles.push(article as Article);
        });

        return articles;
    }

    private asText(value: string | (string | HTMLAttribute)[]): string | (string | HTMLAttribute)[] {
        if (typeof value === 'string') return striptags(value);
        return value.map(item => typeof item === 'string' ? striptags(item) : item);
    }

    private attributes(location: cheerio.Cheerio<any>, attributesArr: string[]): HTMLAttribute[] {
        // Search into same element if Instructions(Find = null) and class is the same
        const present = attributesArr.filter(item => location.attr(item));
        if (present.length == 0) return [];

        const text = selectionText(location);
        return present.map(item => {
            return {
                attribute: item, //attribute
                value: location.attr(item) ?? null, //value_of__requested_attribute
                text, //tag value
            };
        });
    }

    private getData(htmlContent: cheerio.CheerioAPI, currArticle: cheerio.BasicAcceptedElems<any>,
                    multiple: boolean, attributes: string[], find: string[],
                    htmlClass?: string | null, asHtml: boolean = false): (string | HTMLAttribute)[] | string {

        // Save the point where the data is stored.
        const dataStoredAt: string = find.length > 0 ? find[find.length - 1] : "";

        // Going deeper into the html content.
        let tmpElement = htmlContent(currArticle);
        if (htmlClass) tmpElement = findIn(tmpElement, htmlClass);
        if (multiple) find.slice(0, find.length - 1).forEach(value => tmpElement = findIn(tmpElement, value));

        // We are at the location of the information we want.
        let finalLocation = htmlContent(tmpElement);

        // We only take one item, so return the text from the current location
        if (!multiple && attributes.length == 0)
            return asHtml ? (finalLocation.html() ?? '') : selectionText(finalLocation);

        if (multiple) {
            const results: (string | HTMLAttribute)[] = [];
            let length = 0;
            for (const element of outermost(finalLocation.toArray()).slice(0, MAX_MATCHES)) {
                if (length >= MAX_FIELD_LENGTH) break;

                let location = htmlContent(element);
                if (dataStoredAt.length != 0)
                    location = findIn(location, dataStoredAt);

                if (attributes.length != 0) {
                    this.attributes(location, attributes).forEach((object: HTMLAttribute) => {
                        results.push(object);
                        length += object.text.length;
                    });
                    continue;
                }

                const text = asHtml ? (location.html() ?? '') : selectionText(location, MAX_FIELD_LENGTH - length);
                length += text.length;
                if (text !== '') results.push(text);
            }

            return results;
        }

        // if (attributes.length != 0)
        if (dataStoredAt.length != 0)
            finalLocation = findIn(finalLocation, dataStoredAt);
        return this.attributes(finalLocation, attributes);
    }
}
