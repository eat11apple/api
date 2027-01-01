export async function fetchFn() {
	if (!opt.target)
		return new Response( mih ? null : '{ "code": 400, "message": "Missing \'target\' query parameter" }', {
			status: 400,
			statusText: 'Bad Request',
			headers: dfh({ headers: { 'Content-Type': 'application/json; charset=utf-8' } })
		});
	let tg = opt.target;
	const opts = (function(){
		if (!opts) return '';
		if (typeof opt.options === 'object') return opt.options;
		if (typeof opt.options === 'string') try {
			const r = JSON.parse(opt.options);
			if (typeof r === 'object') return r;
		} catch(_) {}
		return 0;
	})();
	try {
		tg = new URL(tg);
		if (!['http:', 'https:', 'data:'].includes(tg.protocol))
			return new Response( mih ? null : `{
				"code": 400,
				"message": "Not supported protocol",
				"meta": { "supported": ["http", "https", "data"] }
			}`, {
				status: 400,
				statusText: 'Bad Request',
				headers: dfh({ headers: { 'Content-Type': 'application/json; charset=utf-8' } })
			});
		if ((function(){var O="(?:25[0-5]|2[0-4]\\d|1?\\d?\\d)",V="(?:(?:127|10)(?:\\."+O+"){3}|172\\.(?:1[6-9]|2\\d|3[01])(?:\\."+O+"){2}|192\\.168(?:\\."+O+"){2}|169\\.254(?:\\."+O+"){2}|0\\.0\\.0\\.0)",I6="(?:(?:fe[89ab][0-9a-f]|f[cd][0-9a-f]{2}):(?:[0-9a-f]{0,4}:){0,6}[0-9a-f]{0,4}(?:%[0-9a-z_.-]+)?|::1|::|::ffff:"+V+")",I="(?:\\["+I6+"\\]|"+I6+")";return new RegExp("^(?:localhost|"+V+"|"+I+")$","i")})().test(tg.hostname))
			return new Response( mih ? null : `{
				"code": 400,
				"message": "Unsafe hostname"
			}`, {
				status: 400,
				statusText: 'Bad Request',
				headers: dfh({ headers: { 'Content-Type': 'application/json; charset=utf-8' } })
			});
		if (tg.hostname === url.hostname)
			return new Response( mih ? null : `{
				"code": 400,
				"message": "Can't fetch self"
			}`, {
				status: 400,
				statusText: 'Bad Request',
				headers: dfh({ headers: { 'Content-Type': 'application/json; charset=utf-8' } })
			});
	} catch(_) {
		return new Response( mih ? null : `{
			"code": 400,
			"message": "Invalid URL"
		}`, {
			status: 400,
			statusText: 'Bad Request',
			headers: dfh({ headers: { 'Content-Type': 'application/json; charset=utf-8' } })
		});
	}
	if (opts === 0)
		return new Response( mih ? null : '{ "code": 400, "message": "\'options\' is not a object" }', {
			status: 400,
			statusText: 'Bad Request',
			headers: dfh({ headers: { 'Content-Type': 'application/json; charset=utf-8' } })
		});
	try {
		const r = await fetch(tg.href, opts ? opts : undefined),
		i = {
			headers: new Headers(r.headers),
			status: r.status,
			statusText: r.statusText,
		};
		let s;
		try { s = JSON.stringify(i) } catch(_) {};
		return new Response(mih ? null : r.body, isTrue(opt.follow)) ? dfh(i) : dfh({
			headers: { meta: s, 'Content-Type': r.headers.get('Content-Type') },
			status: mih ? 204 : 200,
			statusText: 'OK',
		}));
	} catch (e) {
		return new Response( mih ? null : `{ "code": 400, "message": "Got a(n) ${e.type} while fetch: \\${JSON.stringify(e.message).replace(/"$/, '\\"')}" }`, {
			status: 400,
			headers: dfh({ headers: { 'Content-Type': 'application/json; charset=utf-8' } })
		});
	}
}