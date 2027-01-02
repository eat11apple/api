export async function fetchFn() {
	const ush = (function () {
		var O = String.raw`(?:25[0-5]|2[0-4]\d|1?\d?\d)`,
		V4 = String.raw`(?:0(?:\.${O}){3}|10(?:\.${O}){3}|100\.(?:6[4-9]|[7-9]\d|1[01]\d|12[0-7])(?:\.${O}){2}|127(?:\.${O}){3}|169\.254(?:\.${O}){2}|172\.(?:1[6-9]|2\d|3[01])(?:\.${O}){2}|192\.0\.0(?:\.${O})|192\.168(?:\.${O}){2}|198\.(?:1[89])(?:\.${O}){2})`, HE16 = String.raw`(?:a9fe|c0a8|c61[23]|7f[0-9a-f]{2}|64[4-7][0-9a-f]|ac1[0-9a-f]|0?a[0-9a-f]{2}|[0-9a-f]{1,2})`, HE = String.raw`(?:${HE16}:[0-9a-f]{1,4}|c000:[0-9a-f]{1,2})`, TAIL = String.raw`:(?:[0-9a-f]{0,4}:){0,6}[0-9a-f]{0,4}(?:%[0-9a-z_.-]+)?`, V6 = String.raw`(?:::1|::ffff:(?:${V4}|${HE})|::|fe[89ab][0-9a-f]${TAIL}|f[cd][0-9a-f]{2}${TAIL})`, V6W = String.raw`(?:\[${V6}\]|${V6})`, LH = String.raw`(?:[0-9a-z-]+\.)*localhost\.?`;
		return new RegExp(String.raw`^(?:${LH}|${V4}|${V6W})$`, "i");
	})(); // Unsafe hostname

	if (!opt.target)
		return new Response(
			mih ? null : '{ "code": 400, "message": "Missing \'target\' query parameter" }',
			dfh({
				status: 400,
				statusText: 'Bad Request',
				headers: {
					'Content-Type': 'application/json; charset=utf-8'
				}
			})
		);
	let tg = opt.target;
	const opts = (function () {
		if (!opt.options)
			return '';
		if (typeof opt.options === 'object')
			return opt.options;
		if (typeof opt.options === 'string')
			try {
				const r = JSON.parse(opt.options);
				if (typeof r === 'object')
					return r;
			} catch (_) {}
		return 0;
	})();
	try {
		tg = new URL(tg);
		if (!['http:', 'https:', 'data:'].includes(tg.protocol))
			return new Response(
				mih ? null : `{
				"code": 400,
				"message": "Not supported protocol",
				"meta": { "supported": ["http", "https", "data"] }
			}`,
				dfh({
					status: 400,
					statusText: 'Bad Request',
					headers: {
						'Content-Type': 'application/json; charset=utf-8'
					}
				})
			);
		if (ush.test(tg.hostname))
			return new Response(
				mih ? null : `{
				"code": 400,
				"message": "Unsafe hostname"
			}`,
				dfh({
					status: 400,
					statusText: 'Bad Request',
					headers: {
						'Content-Type': 'application/json; charset=utf-8'
					}
				})
			);
		if (tg.hostname === url.hostname)
			return new Response(
				mih ? null : `{
				"code": 400,
				"message": "Can't fetch self, even if it's a different port"
			}`,
				dfh({
					status: 400,
					statusText: 'Bad Request',
					headers: {
						'Content-Type': 'application/json; charset=utf-8'
					}
				})
			);
	} catch (_) {
		return new Response(
			mih ? null : `{
			"code": 400,
			"message": "Invalid URL"
		}`,
			dfh({
				status: 400,
				statusText: 'Bad Request',
				headers: {
					'Content-Type': 'application/json; charset=utf-8'
				}
			})
		);
	}
	if (opts === 0)
		return new Response(
			mih ? null : '{ "code": 400, "message": "\'options\' is not a object" }',
			dfh({
				status: 400,
				statusText: 'Bad Request',
				headers: {
					'Content-Type': 'application/json; charset=utf-8'
				}
			})
		);
	if (opts?.redirect === 'error')
		return new Response(
			mih ? null : '{ "code": 400, "message": "\'redirect\' of \'options\' can\'t be \'error\'" }',
			dfh({
				status: 400,
				statusText: 'Bad Request',
				headers: {
					'Content-Type': 'application/json; charset=utf-8'
				}
			})
		);
	try {
		let r,
		s,
		h = tg.href;
		for (let i = 0; i < 5; i++) {
			r = await fetch(
				h,
				opts ? {
					body: opts.body,
					headers: opts.headers,
					method: opts.method,
					redirect: 'manual'
				} : {
					redirect: 'manual'
				}
			);
			if (opts & opts.redirect === 'manual' || ![300, 301, 302, 303, 304, 305, 306, 307, 308].includes(r.status))
				break;
			if (i === 4) throw new Error('Too many redirects!');
			const l = r.headers.get('Location');
			if (ush.test(new URL(l).hostname))
				throw new Error('The fetched URL returned an unsafe hostname');
			else h = l;
		}
		const i = {
			headers: Object.fromEntries(r.headers),
			status: r.status,
			statusText: r.statusText
		};
		try {
			s = bsfe(JSON.stringify(i))
		} catch (_) {}
		return new Response(
			mih ? null : r.body,
			isTrue(opt.follow) ? dfh(i) : dfh(
				{
					headers: {
						meta: s,
						'Content-Type': r.headers.get('Content-Type') || 'application/json'
					},
					status: mih ? 204 : 200,
					statusText: 'OK',
				}
			)
		);
	} catch (e) {
		return new Response(
			mih ? null : `{ "code": 400, "message": "${e.name === 'Error' ? e.message : `Got a(n) ${e.name} while fetch: \\${JSON.stringify(e.message).replace(/"$/,
			'\\"')}`}" }`, dfh({
				status: 400,
				headers: {
					'Content-Type': 'application/json; charset=utf-8'
				}
			})
		);
	}
}