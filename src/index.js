import { fetchFn } from './fetch.js'
import { faviconFn } from './favicon.js'

export default {
	async fetch(rq, env, ctx) {
		const url = new URL(rq.url),
		isTrue = o => !!o && (typeof o === 'string' ? !['false', 'no', 'not'].includes(o.toLowerCase()) : 1),
		dfh = o => {
			const r = {},
			h = {
				'Access-Control-Allow-Origin': '*',
				'Access-Control-Allow-Methods': 'GET, POST, HEAD, OPTIONS',
				'Access-Control-Allow-Headers': '*',
			};
			if (o)
				Object.assign(r, o);
			if (!('headers' in r && r.headers))
				r.headers = {};
			r.headers instanceof Headers ? Object.entries(r.headers).forEach(([k, v]) => {
				r.headers.set(k, v);
			}) : Object.assign(r.headers, h);
			return r;
		}, // Past Name: Defauft Header
		mh = rq.method, // Method
		mih = mh === 'HEAD', // Method is HEAD
		opt = Object.create(null), // Options
		pn = n => (new RegExp(`^/${n}/*$`)).test(`${url.pathname}`), // Pathname
		bsfe = s => {
			let n = '';
			for (const b of new TextEncoder().encode(s))
				n += String.fromCharCode(b);
			return btoa(n);
		}, // Base64 Encode
		bsfd = s => {
			const n = atob(s),
			b = new Uint8Array(n.length);
			for (let i = 0;
			i < n.length;
			i++)
				b[i] = n.charCodeAt(i);
			return new TextDecoder().decode(b);
		}, // Base64 Decode
		CTJ = 'application/json; charset=utf-8',
		ARGS = {
			opt,
			mih,
			dfh,
			isTrue,
			url,
			bsfe,
			bsfd,
			CTJ
		}

		if (mh === 'OPTIONS') {
			return new Response(null,
			dfh({
				status: 204
			}));
		}

		if (!['GET',
		'POST',
		'HEAD'].includes(mh))
			return new Response('Method Not Allowed',
			dfh({
				status: 405,
				headers: {
					Allow: 'GET, POST, HEAD, OPTIONS'
				}
			}));

		if (mh === 'GET' || mih)
			url.searchParams.forEach((e,
			k) => opt[k] = e);
		else
			try {
				Object.assign(opt,
				await rq.json());
			} catch (_) {
				return new Response(
					mih ? null : '{ "code": 400, "message": "Body is not a JSON" }',
					{
						status: 400,
						statusText: 'Bad Request',
						headers: dfh({
							headers: {
								'Content-Type': CTJ
							}
						})
					}
				);
			}

		if (pn('fetch')) return fetchFn(ARGS);
		else if (pn('favicon.ico')) faviconFn(ARGS);
				/* else if (pn('jump')) {
			
		}*/

		return new Response(
			mih ? null : '{ "code": 404, "message": "Not Found" }',
			dfh({
				status: 404,
				statusText: 'Not Found',
				headers: {
					'Content-Type': CTJ
				}
			})
		);
	}
}
