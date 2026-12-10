import { SCHOOL_CONFIG, TIME_SLOTS } from '../config/school.js';
import {
	convertSmallPeriodSpanToBig,
	looksLikeSmallPeriodSchedule,
	normalizeCourseList,
	parseWeeksExpression
} from '../utils/schedule.js';

export const BRIDGE_SCHEME = 'sujianbridge://import';
export const BRIDGE_CHUNK_SCHEME = 'sujianbridge://chunk';

/**
 * 内江师范学院（新正方教务 zfsoft）可插拔适配器
 * ------------------------------------------------------------------
 * 适配亮点：
 * 1. 自动兼容根路径部署（jxglpt.njtc.edu.cn/kbcx/...）、/jwglxt/ 路径，
 *    以及校外 WebVPN 代理重写路径（vpn.njtc.edu.cn/https/.../kbcx/...）。
 * 2. 通过 plus.webview.evalJS() 在教务页面同源上下文中发 POST 请求，
 *    自动携带 HttpOnly Cookie / CAS 登录态 / WebVPN 会话。
 * 3. 优先调用 xskbcx_cxXsgrkb.html（自动回退 xskbcx_cxXsKb.html），
 *    若用户底部选的学年/学期返回空课表，还会自动尝试页面当前选中的 #xnm/#xqm，
 *    最后降级解析 #kbgrid_table_0 / #ylkbTable 页面 DOM（含同源 iframe）。
 */

/**
 * 将类似 "1-2" / "5-7" / "3" 的节次字符串解析为 { startNode, step }
 */
function parseNodeSpan(jcsText) {
	const text = String(jcsText || '').trim();
	const range = text.match(/(\d+)\s*[-~至到]\s*(\d+)/);
	if (range) {
		const s = parseInt(range[1], 10);
		const e = parseInt(range[2], 10);
		if (!Number.isNaN(s) && !Number.isNaN(e) && e >= s) {
			return { startNode: s, step: e - s + 1 };
		}
	}
	const single = text.match(/(\d+)/);
	if (single) {
		return { startNode: parseInt(single[1], 10), step: 1 };
	}
	return { startNode: NaN, step: 2 };
}

/**
 * 兼容新正方教务（zfsoft）kbList 字段与通用标准字段的转换器
 */
function mapRawCourseItem(item, maxWeeks) {
	if (!item || typeof item !== 'object') return null;

	// 1. 已经是标准格式
	if (item.name && item.day && item.startNode) {
		return item;
	}

	// 2. 新正方教务常见 kbList 字段映射（kcmc/cdmc/xm/xqj/jcs/jcor/zcd/xf）
	if (item.kcmc) {
		const { startNode, step } = parseNodeSpan(item.jcs || item.jcor || item.jc);
		const weeksText = String(item.zcd || '').trim();
		const classroom = String(item.cdmc || item.jxcdmc || item.cd_id || '').trim();
		const teacher = String(item.xm || '待定').trim() || '待定';
		return {
			name: String(item.kcmc).trim(),
			classroom,
			teacher,
			day: parseInt(item.xqj, 10),
			startNode,
			step,
			weeks: parseWeeksExpression(weeksText, maxWeeks),
			weeksText,
			credits: item.xf !== undefined && item.xf !== null ? String(item.xf).trim() : ''
		};
	}

	return null;
}

/**
 * 解析从 WebView 注入脚本回传的 JSON 载荷，输出标准课程数组
 * @param {string|Object} payload
 */
export function parseAdapterPayload(payload) {
	const data = typeof payload === 'string' ? JSON.parse(payload) : payload;
	if (!data || !data.ok) {
		const reason =
			(data && data.message) ||
			'未能从当前页面读取到课表数据，请确认已登录教务系统并进入「个人课表查询」页面。';
		throw new Error(reason);
	}

	const maxWeeks = SCHOOL_CONFIG.maxWeeks || 20;
	const maxNodes = TIME_SLOTS.length || 5;
	const rawList = Array.isArray(data.rawCourses) ? data.rawCourses : [];
	const mapped = rawList.map((item) => mapRawCourseItem(item, maxWeeks)).filter(Boolean);
	// 新正方教务返回的 1~10/11 小节（如 1-2、3-4、5-7、9-10）自动换算为统一 5 大节
	const isFromSmallPeriod =
		data.mode === 'api-zf' ||
		data.mode === 'dom-zf' ||
		looksLikeSmallPeriodSchedule(mapped);
	const aligned = isFromSmallPeriod
		? mapped.map((item) => ({
				...item,
				...convertSmallPeriodSpanToBig(item.startNode, item.step, maxNodes)
			}))
		: mapped;
	const normalized = normalizeCourseList(aligned, maxWeeks, maxNodes);

	if (normalized.length === 0) {
		throw new Error(
			'已连接到教务系统，但该学年/学期下课程为 0 门。请核对底部「学年/学期」是否选对，或在网页中点开个人课表后再试。'
		);
	}

	return {
		courses: normalized,
		mode: data.mode || 'api',
		pageUrl: data.pageUrl || ''
	};
}

/**
 * 生成注入到 plus.webview 内执行的同源抓取脚本
 * @param {Object} options
 * @param {string} options.academicYear 例如 "2026-2027"
 * @param {string} options.semester 例如 "1" | "2" | "3"
 * @param {string} [options.apiPath] 首选同源接口路径
 * @param {string} [options.fallbackApiPath] 备用同源接口路径
 * @param {string} [options.parentWebviewId] 父级 Vue 页面 WebView ID
 */
export function buildExtractorScript({
	academicYear = SCHOOL_CONFIG.defaultAcademicYear,
	semester = SCHOOL_CONFIG.defaultSemester,
	apiPath = SCHOOL_CONFIG.scheduleApiPath,
	fallbackApiPath = SCHOOL_CONFIG.fallbackApiPath,
	parentWebviewId = ''
} = {}) {
	const configJson = JSON.stringify({
		academicYear,
		semester,
		apiPath: apiPath || '/kbcx/xskbcx_cxXsgrkb.html?gnmkdm=N2151',
		fallbackApiPath: fallbackApiPath || '/kbcx/xskbcx_cxXsKb.html?gnmkdm=N2151',
		bridgeScheme: BRIDGE_SCHEME,
		bridgeChunkScheme: BRIDGE_CHUNK_SCHEME
	});

	return `(function() {
		var CFG = ${configJson};

		// 通过自定义协议回传给 App 逻辑层（overrideUrlLoading 拦截，超长时自动分片）
		function sendResult(obj) {
			try {
				var serialized = JSON.stringify(obj);
				var encoded = encodeURIComponent(serialized);
				var MAX_SINGLE = 6000;
				var CHUNK_SIZE = 5000;
				if (encoded.length <= MAX_SINGLE) {
					window.location.href = CFG.bridgeScheme + '?data=' + encoded;
					return;
				}
				var transferId = String(Date.now()) + '_' + Math.floor(Math.random() * 10000);
				var total = Math.ceil(encoded.length / CHUNK_SIZE);
				var idx = 0;
				function sendNextChunk() {
					if (idx >= total) return;
					var part = encoded.slice(idx * CHUNK_SIZE, (idx + 1) * CHUNK_SIZE);
					var url =
						CFG.bridgeChunkScheme +
						'?id=' + transferId +
						'&i=' + idx +
						'&n=' + total +
						'&d=' + part;
					idx++;
					window.location.href = url;
					if (idx < total) {
						setTimeout(sendNextChunk, 45);
					}
				}
				sendNextChunk();
			} catch (e) {}
		}

		// 仅保留课表解析必需字段，大幅减小回传体积
		function slimZfItem(item) {
			if (!item || typeof item !== 'object') return item;
			if (!item.kcmc) return item;
			return {
				kcmc: item.kcmc,
				cdmc: item.cdmc || item.jxcdmc || item.cd_id || '',
				xm: item.xm || '',
				xqj: item.xqj,
				jcs: item.jcs || item.jcor || item.jc || '',
				zcd: item.zcd || '',
				xf: item.xf
			};
		}

		function collectDocs() {
			var docs = [document];
			var frames = document.querySelectorAll('iframe');
			for (var i = 0; i < frames.length; i++) {
				try {
					if (frames[i].contentDocument) docs.push(frames[i].contentDocument);
				} catch (e) {}
			}
			return docs;
		}

		// 自动识别教务路径前缀：兼容根路径（jxglpt.njtc.edu.cn）、/jwglxt/ 及 WebVPN 重写前缀
		function resolveBasePrefix(pathname) {
			var path = String(pathname || '/');
			var markers = ['/kbcx/', '/xtgl/', '/cjcx/', '/xsxxxggl/', '/jwglxt/'];
			for (var i = 0; i < markers.length; i++) {
				var idx = path.indexOf(markers[i]);
				if (idx !== -1) {
					if (markers[i] === '/jwglxt/') {
						return path.slice(0, idx + '/jwglxt'.length);
					}
					return path.slice(0, idx);
				}
			}
			return '';
		}

		function joinApiUrl(prefix, apiPath) {
			if (!apiPath) return '';
			if (/^https?:\\/\\//i.test(apiPath)) return apiPath;
			var cleanPrefix = String(prefix || '').replace(/\\/+$/, '');
			var cleanPath = apiPath.charAt(0) === '/' ? apiPath : '/' + apiPath;
			return cleanPrefix + cleanPath;
		}

		// 新正方学年/学期编码映射：第1学期=3，第2学期=12，第3学期=16
		function toZfParams(yearStr, semStr) {
			var xnm = String(yearStr || '').split('-')[0] || '';
			var semMap = { '1': '3', '2': '12', '3': '16', '3_raw': '3', '12_raw': '12', '16_raw': '16' };
			var s = String(semStr || '1');
			var xqm = semMap[s] || (s === '3' || s === '12' || s === '16' ? s : '3');
			return { xnm: xnm, xqm: xqm };
		}

		// 读取页面里当前选中的 #xnm / #xqm（当用户在网页内切换了学期时可作自动兜底）
		function readPageSelectedTerm() {
			var docs = collectDocs();
			for (var i = 0; i < docs.length; i++) {
				var xnmEl = docs[i].querySelector('#xnm, select[name="xnm"]');
				var xqmEl = docs[i].querySelector('#xqm, select[name="xqm"]');
				if (xnmEl && xqmEl && xnmEl.value && xqmEl.value) {
					return { xnm: String(xnmEl.value), xqm: String(xqmEl.value) };
				}
			}
			return null;
		}

		async function postZfSchedule(url, xnm, xqm) {
			var body =
				'xnm=' + encodeURIComponent(xnm) +
				'&xqm=' + encodeURIComponent(xqm) +
				'&kzlx=ck&xsdm=';
			var resp = await fetch(url, {
				method: 'POST',
				credentials: 'include',
				headers: {
					'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
					'X-Requested-With': 'XMLHttpRequest'
				},
				body: body
			});
			if (!resp.ok) return null;
			var text = await resp.text();
			if (!text || text.trim().charAt(0) !== '{' && text.trim().charAt(0) !== '[') {
				return null;
			}
			var json = JSON.parse(text);
			if (json && Array.isArray(json.kbList) && json.kbList.length > 0) {
				return json.kbList.map(slimZfItem);
			}
			if (Array.isArray(json) && json.length > 0) {
				return json.map(slimZfItem);
			}
			return null;
		}

		async function tryFetchApi() {
			// 若明显还在登录页 / CAS 统一认证页 / 门户首页，直接给出清晰提示
			var href = String(location.href || '');
			if (/login|cas\\/login|authserver/i.test(href) && !/xskbcx/i.test(href)) {
				return {
					ok: false,
					pageUrl: href,
					message: '检测到当前仍处于登录页面，请先完成登录并进入「教务系统」个人课表后再点击导入。'
				};
			}
			if (/portal_v4|app\\.php/i.test(href) && !/xskbcx|jwglxt/i.test(href)) {
				return {
					ok: false,
					pageUrl: href,
					message: '检测到当前仍在门户首页，请先点击进入「教务系统」并打开个人课表页面后再点击导入。'
				};
			}

			var prefix = resolveBasePrefix(location.pathname);
			if (!prefix) {
				var docs = collectDocs();
				for (var di = 1; di < docs.length; di++) {
					try {
						var framePath = docs[di].location && docs[di].location.pathname;
						var framePrefix = resolveBasePrefix(framePath);
						if (framePrefix) {
							prefix = framePrefix;
							break;
						}
					} catch (e) {}
				}
			}
			var urls = [
				joinApiUrl(prefix, CFG.apiPath),
				joinApiUrl(prefix, CFG.fallbackApiPath)
			].filter(Boolean);

			var userTerm = toZfParams(CFG.academicYear, CFG.semester);
			var pageTerm = readPageSelectedTerm();
			var termCandidates = [userTerm];
			if (
				pageTerm &&
				(pageTerm.xnm !== userTerm.xnm || pageTerm.xqm !== userTerm.xqm)
			) {
				termCandidates.push(pageTerm);
			}

			for (var u = 0; u < urls.length; u++) {
				for (var t = 0; t < termCandidates.length; t++) {
					try {
						var list = await postZfSchedule(
							urls[u],
							termCandidates[t].xnm,
							termCandidates[t].xqm
						);
						if (list && list.length > 0) {
							return {
								ok: true,
								mode: 'api-zf',
								pageUrl: href,
								rawCourses: list
							};
						}
					} catch (e) {}
				}
			}
			return null;
		}

		// 策略 B：新正方课表页面 DOM 降级解析（#kbgrid_table_0 / #ylkbTable）
		function tryParseDom() {
			var docs = collectDocs();
			var courses = [];

			for (var d = 0; d < docs.length; d++) {
				var doc = docs[d];
				var zfCells = doc.querySelectorAll('#kbgrid_table_0 td.td_wrap, table[id*="kbgrid"] td[id]');
				if (zfCells && zfCells.length > 0) {
					zfCells.forEach(function(td) {
						var idMatch = String(td.id || '').match(/^(\\d+)-(\\d+)$/);
						if (!idMatch) return;
						var day = parseInt(idMatch[1], 10);
						var startNode = parseInt(idMatch[2], 10);
						var blocks = td.querySelectorAll('.timetable_con');
						blocks.forEach(function(block) {
							var titleEl = block.querySelector('.title');
							var name = titleEl ? titleEl.textContent.trim() : '';
							if (!name) return;
							var text = block.innerText || block.textContent || '';
							var nodeMatch = text.match(/\\((\\d+)-(\\d+)节\\)/);
							var step = nodeMatch
								? parseInt(nodeMatch[2], 10) - parseInt(nodeMatch[1], 10) + 1
								: 2;
							var weekMatch = text.match(/(\\d+[-,\\d周]*(?:\\([单双]\\))?周?)/);
							var lines = text
								.split(/\\n+/)
								.map(function(s) { return s.trim(); })
								.filter(Boolean);
							courses.push({
								name: name,
								day: day,
								startNode: nodeMatch ? parseInt(nodeMatch[1], 10) : startNode,
								step: step,
								weeksText: weekMatch ? weekMatch[1] : '1-16周',
								classroom: lines[2] || '',
								teacher: lines[3] || '待定',
								credits: ''
							});
						});
					});
					if (courses.length > 0) {
						return { ok: true, mode: 'dom-zf', pageUrl: location.href, rawCourses: courses };
					}
				}
			}

			return null;
		}

		(async function run() {
			try {
				var apiRes = await tryFetchApi();
				if (apiRes) {
					sendResult(apiRes);
					return;
				}
			} catch (apiErr) {}

			try {
				var domRes = tryParseDom();
				if (domRes) {
					sendResult(domRes);
					return;
				}
			} catch (domErr) {}

			sendResult({
				ok: false,
				pageUrl: location.href,
				message: '未能读取到课表。请确认：1) 已登录门户并进入内江师范学院「教务系统」个人课表页；2) 底部学年/学期选择正确。'
			});
		})();
	})();`;
}
