import axios, {AxiosRequestConfig, AxiosResponse} from "axios";
import http from "http";
import https from "https";
import {deepmerge} from "../utils/json.js";
import {guardAgent} from "../utils/network.js";
import {Article} from "./article.js";
import {Source} from "./source.js";

const MAX_RESPONSE_BYTES = 10 * 1024 * 1024;
const REQUEST_TIMEOUT = 30 * 1000;
const MAX_REDIRECTS = 5;

export abstract class Parser<I> {
    // Exp. If you remove the title, then the title is going to be on the extra information of each article.
    protected static readonly BASIC_DATA: (keyof Article)[] = [
        "title",
        "content",
        "url",
        "publication_date",
        "attachments",
        "categories",
        "thumbnail_url",
        "author_name",
        "author_image_url"
    ];

    public url!: string;
    public dynamicSourceFile!: Parser<I>;
    public source!: Source<I>;

    /**
     * The name of the dynamic parser. Must be unique
     */
    public get name(): string {
        return this.source.name;
    }

    /**
     * A function that will validate if the instruction field is correct.
     * It must throw an error if the data are incorrect.
     * @param data
     */
    public abstract validate(data?: any): void;

    /**
     * A function that will take the validated scrape configuration and return the parsed output.
     * Defaults to return the data as is.
     * @param data
     */
    public preprocess(data: any): I {
        return data;
    }

    /**
     * A function that will handle and asynchronous request to the source.
     * Defaults to a GET request.
     * @param source
     */
    public request(source: Source<I>): Promise<any> {
        return this.get(this.url);
    }

    /**
     * A function that will parse the result of the request.
     * @param source
     * @param result The result of the request.
     */
    abstract parse(source: Source<I>, result: any): Promise<Article[]>;

    async _request(options: AxiosRequestConfig): Promise<AxiosResponse> {
        let axiosConfig = this.source.options?.axios;
        if(axiosConfig) {
            if(typeof axiosConfig === 'function') {
                axiosConfig = await axiosConfig(this.source);
            }

            options = deepmerge(options, axiosConfig);

            // deepmerge() walks into every plain object, which would turn an agent
            // instance into a lifeless copy of its own fields. Re-attach them by reference.
            if (axiosConfig.httpAgent) options.httpAgent = axiosConfig.httpAgent;
            if (axiosConfig.httpsAgent) options.httpsAgent = axiosConfig.httpsAgent;
        }

        // An agent supplied through `options.axios` already carries its own TLS
        // settings and its own idea of which hosts it may reach, so it is left alone.
        const ignoreCertificates = this.source.options?.ignore_certificates ?? false;
        const allowPrivateHosts = this.source.options?.allow_private_hosts ?? false;
        const allowed = allowPrivateHosts === true ? null : new Set((allowPrivateHosts || []).map(h => h.toLowerCase()));

        if (allowed && !options.httpAgent)
            options.httpAgent = guardAgent(new http.Agent(), allowed);

        if ((allowed || ignoreCertificates) && !options.httpsAgent) {
            const agent = new https.Agent({rejectUnauthorized: !ignoreCertificates});
            options.httpsAgent = allowed ? guardAgent(agent, allowed) : agent;
        }

        options.maxContentLength ??= MAX_RESPONSE_BYTES;
        options.maxBodyLength ??= MAX_RESPONSE_BYTES;
        options.timeout ??= REQUEST_TIMEOUT;
        options.maxRedirects ??= MAX_REDIRECTS;
        // axios' timeout restarts with every chunk received, so a slow body also needs a deadline.
        if (options.timeout && !options.signal) options.signal = AbortSignal.timeout(options.timeout);

        options.responseType = 'arraybuffer';
        options.responseEncoding = 'binary';

        const response = await axios.request(options);

        const decoder = this.source.options?.encoding ? new TextDecoder(this.source.options?.encoding) : new TextDecoder()
        response.data = decoder.decode(response.data);
        return response;
    }

    get(url: string, options?: AxiosRequestConfig): Promise<AxiosResponse> {
        if (options === undefined) options = {};
        options!.url = url;
        options!.method = "GET";
        return this._request(options!);
    }

    post(url: string, data: any, options?: AxiosRequestConfig): Promise<AxiosResponse> {
        if (options === undefined) options = {};
        options!.url = url;
        options!.method = "POST";
        options!.data = data;
        return this._request(options!);
    }
}
