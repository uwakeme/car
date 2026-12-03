/* =========================================================
   车险报价对照表 · 数据与渲染
   -------------------------------------------------------------
   你只需要维护下面两块，其余代码不用动：

   1) META   —— 单据抬头（保险期间、报价截止……）
   2) QUOTES —— 每家保险公司一条记录

   金额单位统一为「元」。留空 / null 一律当成「还没填」，
   页面上显示 — ，既不会当成 0 参与比价，也不会被算进小计。

   一条报价的写法（示例，删掉注释也能直接抄）：

   {
     company: '人保财险',
     premium: {
       compulsory: 950,        // 交强险
       vehicleDamage: 1180,    // 车损险
       thirdPartyLimit: '300万',// 三者险保额
       thirdParty: 1080,       // 三者险保费
       driver: 120,            // 驾乘人员补充
       medicalOutside: 88,     // 医保外用药责任
       other: 0,               // 其他附加险
       total: null             // 想直接写报价单总价时填这里，会覆盖上面的求和
     },
     discount: {
       ncd: '0.6',             // 无赔款优待系数
       factor: '0.85',         // 商业险系数 / 折扣
       note: ''                // 优惠说明
     },
     service: {
       claimDays: '小额当天',
       roadside: '全国免费拖车',
       gift: '免费年检一次',
       autoDebit: '微信代扣'
     },
     quoteDate: '2026-12-03',
     agent: '',
     remark: ''
   }
   ========================================================= */

'use strict';

/* ---------- 1. 抬头信息 ---------- */
const META = {
  serial: '2026-1203-01',
  period: '2026-12-28 / 2027-01-01 起保一年',
  updatedAt: '',                // 报价截至日期
  note: ''                      // 抬头备注
};

/* ---------- 2. 报价数据 ---------- */
const QUOTES = [
  {
    company: '太平洋保险 · 不含车损',
    premium: {
      compulsory: 950,          // 交强险
      vehicleDamage: 0,        // 未含车损（明确不投保，记 0 而非空）
      thirdPartyLimit: '300万',
      thirdParty: 837.72,      // 三者险
      driverLimit: '30万',
      driver: 288,             // 驾乘险（行车无忧C版）
      medicalOutside: 37.95,   // 医保外用药责任
      other: 0,                // 附加增值服务（道路救援2次，免费）
      vehicleTax: 300,         // 车船税
      total: 2413.67           // 报价单实付总额
    },
    discount: { ncd: '连续承保 0 年', factor: '', note: '商业险续保，承保期间出险 0 次' },
    service: { claimDays: '', roadside: '道路救援 2 次（免费）', gift: '', autoDebit: '' },
    period: '保期 2027-01-01 至 2028-01-01',
    quoteDate: '',
    agent: '',
    remark: '不含车损险；交强险与商业险期间 2027-01-01 至 2028-01-01，行车无忧C版期间 2027-01-01 至 2027-12-31；驾乘险保障：驾驶座 30 万、乘客 30 万/座、意外医疗 15 万/座、住院津贴 100 元/天/座、救护车 200 元/座、公共交通意外 25 万、随车行李 3000 元/车'
  },
  {
    company: '太平洋保险 · 含车损',
    premium: {
      compulsory: 950,
      vehicleDamage: 1656.63,
      thirdPartyLimit: '300万',
      thirdParty: 773.28,
      driverLimit: '30万',
      driver: 288,
      medicalOutside: 35.04,
      other: 0,
      vehicleTax: 300,
      total: 4002.95
    },
    discount: { ncd: '连续承保 0 年', factor: '', note: '商业险续保，承保期间出险 0 次' },
    service: { claimDays: '', roadside: '道路救援 7 次（免费）', gift: '代驾 3 次、安全检测 A档1次+D档1次、代办过检 B级（均免费）', autoDebit: '' },
    period: '保期 2026-12-28 至 2027-12-28',
    quoteDate: '',
    agent: '',
    remark: '含车损险；交强险与商业险期间 2026-12-28 至 2027-12-28，行车无忧C版期间 2027-01-01 至 2027-12-31；驾乘险保障与不含车损版一致'
  }
];

/* 没有真实数据时显示的占位列 */
const PLACEHOLDER_SLOTS = 3;

/* ---------- 3. 表结构 ---------- */
const ROWS = [
  { group: '保费构成' },
  { path: 'premium.compulsory', label: '交强险', type: 'money', note: '国家统一价' },
  { path: 'premium.vehicleDamage', label: '商业车险 · 车损', type: 'money' },
  { path: 'premium.thirdPartyLimit', label: '三者险保额', type: 'text', note: '按万计' },
  { path: 'premium.thirdParty', label: '三者险保费', type: 'money' },
  { path: 'premium.medicalOutside', label: '医保外用药责任', type: 'money' },
  { path: 'premium.other', label: '其他附加险', type: 'money' },
  { key: 'commercialSubtotal', label: '商业险小计', type: 'money', computed: true, note: '不含驾乘与车船税' },
  { path: 'premium.driverLimit', label: '驾乘险保额（每座）', type: 'text' },
  { path: 'premium.driver', label: '驾乘险保费', type: 'money' },
  { path: 'premium.vehicleTax', label: '车船税', type: 'money', note: '随单代收' },
  { key: 'total', label: '总合计（应付）', type: 'money', computed: true, total: true, note: '实付' },
  { group: '优惠与系数' },
  { path: 'discount.ncd', label: '无赔款优待系数', type: 'text' },
  { path: 'discount.factor', label: '商业险系数 / 折扣', type: 'text' },
  { path: 'discount.note', label: '优惠说明', type: 'text' },
  { group: '服务与出单' },
  { path: 'quoteDate', label: '报价时间', type: 'text' },
  { path: 'agent', label: '经办人', type: 'text' },
  { path: 'service.claimDays', label: '理赔时效', type: 'text' },
  { path: 'service.roadside', label: '道路救援', type: 'text' },
  { path: 'service.gift', label: '赠送服务', type: 'text' },
  { path: 'service.autoDebit', label: '代扣方式', type: 'text' },
  { path: 'remark', label: '备注', type: 'text', note: '长文本' }
];

/* 商业险 = 车损 + 三者 + 医保外用药 + 其他附加险（与报价单「商业险合计」口径一致）
   驾乘险与车船税不计入商业险，单独在下方列示 */
const COMMERCIAL_PATHS = [
  'premium.vehicleDamage',
  'premium.thirdParty',
  'premium.medicalOutside',
  'premium.other'
];

const META_FIELDS = [
  ['保险期间', 'period'],
  ['报价截至', 'updatedAt'],
  ['备注', 'note']
];

/* ---------- 4. 工具 ---------- */
function num(v){
  if (v === null || v === undefined || v === '') return null;
  if (typeof v === 'number') return Number.isFinite(v) ? v : null;
  const n = Number(String(v).replace(/[,，\s¥￥元]/g, ''));
  return Number.isFinite(n) ? n : null;
}

function getPath(obj, path){
  if (!path) return undefined;
  return path.split('.').reduce(function(o, k){
    return (o === null || o === undefined) ? undefined : o[k];
  }, obj);
}

function money(n){
  return (n === null || n === undefined) ? '—' : '¥' + n.toLocaleString('zh-CN');
}

function el(tag, cls, text){
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text !== undefined && text !== null) node.textContent = text;
  return node;
}

/* 总价、小计、完整度 */
function computeTotals(q){
  const explicit = num(getPath(q, 'premium.total'));
  const compulsory = num(getPath(q, 'premium.compulsory'));
  const parts = COMMERCIAL_PATHS.map(function(p){ return num(getPath(q, p)); });
  const commercialMissing = parts.some(function(v){ return v === null; });
  const knownCommercial = parts.reduce(function(a, b){ return a + (b === null ? 0 : b); }, 0);
  const commercial = commercialMissing ? null : knownCommercial;
  const tax = num(getPath(q, 'premium.vehicleTax'));
  const driver = num(getPath(q, 'premium.driver'));
  const vehicleDamage = num(getPath(q, 'premium.vehicleDamage'));
  const missing = compulsory === null || commercialMissing || tax === null || driver === null;

  if (explicit !== null){
    return { total: explicit, commercial: commercial, compulsory: compulsory, tax: tax, driver: driver,
      vehicleDamage: vehicleDamage, complete: true, partial: false };
  }
  let total = null;
  if (!missing){
    total = knownCommercial + compulsory + tax + driver;
  } else if (compulsory !== null || knownCommercial > 0 || driver !== null){
    total = knownCommercial + (compulsory || 0) + (tax || 0) + (driver || 0);
  }
  return { total: total, commercial: commercial, compulsory: compulsory, tax: tax, driver: driver,
    vehicleDamage: vehicleDamage, complete: !missing, partial: missing && total !== null };
}

/* ---------- 5. 状态与渲染 ---------- */
let sortByPrice = false;
let lowestCol = null;

function buildColumns(){
  const cols = QUOTES.map(function(q){
    return { kind: 'real', data: q, totals: computeTotals(q) };
  });

  if (sortByPrice){
    cols.sort(function(a, b){
      const at = a.totals.complete ? a.totals.total : null;
      const bt = b.totals.complete ? b.totals.total : null;
      if (at === null && bt === null) return 0;
      if (at === null) return 1;
      if (bt === null) return -1;
      return at - bt;
    });
  }

  if (cols.length === 0){
    for (let i = 0; i < PLACEHOLDER_SLOTS; i++){
      cols.push({
        kind: 'ph',
        name: '待填 ' + String.fromCharCode(65 + i),
        data: {},
        totals: computeTotals({})
      });
    }
  }
  return cols;
}

function computeLowest(cols){
  let best = null;
  cols.forEach(function(c){
    if (c.kind !== 'real' || !c.totals.complete || c.totals.total === null) return;
    if (!best || c.totals.total < best.totals.total) best = c;
  });
  lowestCol = best;
}

function renderHead(cols){
  const thead = document.getElementById('thead');
  thead.textContent = '';

  const tr = document.createElement('tr');
  const corner = el('th', 'corner', '保障项目 ＼ 保险公司');
  corner.setAttribute('scope', 'col');
  tr.appendChild(corner);

  cols.forEach(function(col, i){
    const th = el('th');
    th.setAttribute('scope', 'col');
    th.dataset.col = String(i);
    th.classList.add('reveal');
    th.style.animationDelay = (i * 45) + 'ms';

    const name = el('div', 'quote__name' + (col.kind === 'ph' ? ' quote__name--empty' : ''));
    name.textContent = col.kind === 'ph' ? col.name : (col.data.company || '未命名公司');
    th.appendChild(name);

    const hasTotal = col.kind === 'real' && col.totals.total !== null;
    const total = el('div', 'quote__total' + (hasTotal ? '' : ' quote__total--empty'));
    total.textContent = hasTotal
      ? money(col.totals.total) + (col.totals.partial ? '＊' : '')
      : '—';
    th.appendChild(total);

    const meta = el('div', 'quote__meta');
    meta.textContent = col.kind === 'ph'
      ? '等待报价'
      : (col.data.period || col.data.quoteDate || '待补报价时间');
    th.appendChild(meta);

    tr.appendChild(th);
  });

  thead.appendChild(tr);
}

function cellValue(col, row){
  if (col.kind === 'ph'){
    return { text: '—', cls: 'cell-empty' };
  }

  if (row.computed){
    if (row.key === 'total'){
      const t = col.totals.total;
      if (t === null) return { text: '—', cls: 'cell-num cell-empty' };
      const isLow = lowestCol === col;
      return {
        text: money(t) + (col.totals.partial ? '＊' : ''),
        cls: 'cell-num' + (isLow ? ' is-low' : ''),
        seal: isLow
      };
    }
    if (row.key === 'commercialSubtotal'){
      const c = col.totals.commercial;
      if (c === null) return { text: '—', cls: 'cell-num cell-empty' };
      return { text: money(c), cls: 'cell-num' };
    }
  }

  const raw = getPath(col.data, row.path);
  if (raw === null || raw === undefined || raw === ''){
    return { text: '—', cls: row.type === 'money' ? 'cell-num cell-empty' : 'cell-empty' };
  }
  if (row.type === 'money'){
    const n = num(raw);
    if (n === null) return { text: String(raw), cls: 'cell-num' };
    return { text: money(n), cls: 'cell-num' };
  }
  return { text: String(raw), cls: 'cell-text' };
}

function renderBody(cols){
  const tbody = document.getElementById('tbody');
  tbody.textContent = '';

  ROWS.forEach(function(row){
    const tr = document.createElement('tr');
    if (row.total) tr.classList.add('row-total');

    if (row.group){
      tr.classList.add('group-row');
      const th = el('th', null, row.group);
      th.setAttribute('scope', 'rowgroup');
      tr.appendChild(th);
      const td = el('td', 'group-rule');
      td.colSpan = Math.max(cols.length, 1);
      tr.appendChild(td);
      tbody.appendChild(tr);
      return;
    }

    const th = el('th', null, row.label);
    th.setAttribute('scope', 'row');
    if (row.note){
      th.appendChild(el('span', 'rh-note', row.note));
    }
    tr.appendChild(th);

    cols.forEach(function(col, i){
      const td = el('td');
      td.dataset.col = String(i);
      td.dataset.label = row.label;
      if (col.kind === 'ph') td.classList.add('is-ph');
      const v = cellValue(col, row);
      td.textContent = v.text;
      if (v.cls) td.className = td.className ? td.className + ' ' + v.cls : v.cls;
      if (v.cls && v.cls.indexOf('cell-empty') >= 0){
        td.textContent = '';
        const dash = el('span', null, '—');
        dash.setAttribute('aria-hidden', 'true');
        td.appendChild(dash);
        td.appendChild(el('span', 'vh', '未填'));
      }
      if (v.seal){
        const seal = el('span', 'seal');
        seal.appendChild(el('span', null, '最低'));
        seal.appendChild(el('span', 'vh', '最低总合计'));
        td.appendChild(seal);
      }
      tr.appendChild(td);
    });

    tbody.appendChild(tr);
  });
}

function renderTally(cols){
  const tally = document.getElementById('tally');
  const real = cols.filter(function(c){ return c.kind === 'real'; });
  if (!real.length){
    tally.textContent = '尚未填入报价';
    return;
  }
  let filled = 0, total = 0;
  real.forEach(function(c){
    ROWS.forEach(function(row){
      if (row.group) return;
      total++;
      if (row.computed){
        if (c.totals.total !== null) filled++;
        return;
      }
      const raw = getPath(c.data, row.path);
      if (raw !== null && raw !== undefined && raw !== '') filled++;
    });
  });
  tally.textContent = '已填 ' + real.length + ' 家 · 字段 ' + filled + '/' + total;
}

function renderVerdict(cols){
  const box = document.getElementById('verdict');
  box.textContent = '';

  const real = cols.filter(function(c){ return c.kind === 'real'; });
  const complete = real
    .filter(function(c){ return c.totals.complete && c.totals.total !== null; })
    .sort(function(a, b){ return a.totals.total - b.totals.total; });
  const partial = real.filter(function(c){ return !c.totals.complete; });

  if (!real.length){
    box.hidden = true;
    box.textContent = '';
    return;
  }
  box.hidden = false;
  box.classList.remove('is-empty');

  const notes = el('div', 'verdict__notes');
  const leadCol = el('div', 'verdict__lead-col');
  leadCol.appendChild(el('p', 'verdict__lead', '结论'));

  if (!complete.length){
    box.classList.add('is-empty');
    const head = el('p', 'verdict__headline');
    head.textContent = '已有 ' + real.length + ' 家报价，但总保费还没填全，暂时比不了高低。';
    leadCol.appendChild(head);
    notes.appendChild(el('p', 'verdict__note', '缺哪一项就留空，剩下的照常显示为 —。'));
    box.appendChild(leadCol);
    box.appendChild(notes);
    return;
  }
  const best = complete[0];
  const head = el('p', 'verdict__headline');
  head.appendChild(el('em', null, best.data.company || '未命名公司'));
  head.appendChild(document.createTextNode(' 总合计 '));
  head.appendChild(el('span', 'verdict__figure', money(best.totals.total)));
  leadCol.appendChild(head);

  if (complete.length > 1){
    const second = complete[1];
    const diff = second.totals.total - best.totals.total;
    const pct = second.totals.total ? (diff / second.totals.total * 100) : 0;
    const line = el('p', 'verdict__delta');
    line.appendChild(document.createTextNode('比第二名 '));
    line.appendChild(el('b', null, second.data.company || '未命名公司'));
    line.appendChild(document.createTextNode(' 低 ' + money(diff) + '（-' + pct.toFixed(1) + '%）'));
    leadCol.appendChild(line);
  } else {
    leadCol.appendChild(el('p', 'verdict__delta', '目前只有一家完整报价，再填一家就能比价。'));
  }
  box.appendChild(leadCol);

  const list = el('ul', 'verdict__ranking');
  complete.forEach(function(c, i){
    const li = el('li', i === 0 ? 'is-top' : null);
    li.appendChild(el('b', null, (c.data.company || '未命名公司')));
    li.appendChild(document.createTextNode(money(c.totals.total)));
    list.appendChild(li);
  });
  box.appendChild(list);

  const limits = {};
  real.forEach(function(c){
    const lim = getPath(c.data, 'premium.thirdPartyLimit');
    if (lim) limits[String(lim)] = true;
  });
  const limitKeys = Object.keys(limits);
  if (limitKeys.length > 1){
    notes.appendChild(el('p', 'verdict__caution',
      '各家三者险保额不一致（' + limitKeys.join(' / ') + '），总价不能直接横向比，先把保额对齐。'));
  }

  const withDamage = real.filter(function(c){ return (c.totals.vehicleDamage || 0) > 0; });
  const withoutDamage = real.filter(function(c){ return !(c.totals.vehicleDamage > 0); });
  if (withDamage.length && withoutDamage.length){
    notes.appendChild(el('p', 'verdict__caution',
      '车损险覆盖不一致：'
      + withDamage.map(function(c){ return (c.data.company || '未命名公司') + ' 含车损 ' + money(c.totals.vehicleDamage); }).join('、')
      + '；'
      + withoutDamage.map(function(c){ return (c.data.company || '未命名公司') + ' 未含车损'; }).join('、')
      + '。两者实付总额不可直接横向比，先确认是否需要车损。'));
  }

  if (partial.length){
    notes.appendChild(el('p', 'verdict__note',
      '另有 ' + partial.length + ' 家报价不完整，未参与比价：' + partial.map(function(c){ return c.data.company || '未命名公司'; }).join('、')));
  }
  notes.appendChild(el('p', 'verdict__note', '总合计 = 交强险 + 商业险小计 + 驾乘险 + 车船税（与报价单实付金额一致）；商业险小计 = 车损 + 三者 + 医保外用药 + 其他附加险。'));
  box.appendChild(notes);
}

/* 移动端：表格转卡片。保费构成默认展开，其余分组折叠 */
function cardGroups(){
  const groups = [];
  let cur = null;
  ROWS.forEach(function(row){
    if (row.group){
      cur = { name: row.group, rows: [] };
      groups.push(cur);
    } else if (cur){
      cur.rows.push(row);
    }
  });
  return groups;
}

function renderCards(cols){
  const box = document.getElementById('cards');
  box.textContent = '';
  const groups = cardGroups();

  cols.forEach(function(col){
    const card = el('article', 'card');
    const head = el('header', 'card__head');

    const name = el('h3', 'card__name', col.kind === 'ph' ? col.name : (col.data.company || '未命名公司'));
    if (col.kind === 'real' && lowestCol === col && col.totals.total !== null){
      name.appendChild(el('span', 'card__badge', '最低'));
    }
    head.appendChild(name);

    const total = el('div', 'card__total');
    total.textContent = (col.kind === 'real' && col.totals.total !== null)
      ? money(col.totals.total) + (col.totals.partial ? '＊' : '')
      : '—';
    head.appendChild(total);

    head.appendChild(el('div', 'card__meta', col.kind === 'ph' ? '等待报价' : (col.data.period || '待补保期')));
    card.appendChild(head);

    const lineOf = function(row){
      const v = cellValue(col, row);
      const isMoney = row.type === 'money' || row.computed;
      const rowEl = el('div', 'card__line' + (row.total ? ' card__line--total' : ''));
      rowEl.appendChild(el('span', 'card__label', row.label));
      const val = el('span', 'card__value'
        + (isMoney ? ' card__value--num' : '')
        + (v.cls && v.cls.indexOf('cell-empty') >= 0 ? ' is-empty' : ''));
      val.textContent = v.text;
      rowEl.appendChild(val);
      return rowEl;
    };

    groups.forEach(function(g, gi){
      if (gi === 0){
        card.appendChild(el('div', 'card__group', g.name));
        g.rows.forEach(function(r){ card.appendChild(lineOf(r)); });
      } else {
        const det = document.createElement('details');
        const sum = document.createElement('summary');
        sum.textContent = g.name;
        det.appendChild(sum);
        g.rows.forEach(function(r){ det.appendChild(lineOf(r)); });
        card.appendChild(det);
      }
    });

    box.appendChild(card);
  });
}

function renderMeta(){
  const list = document.getElementById('metaList');
  list.textContent = '';
  META_FIELDS.forEach(function(pair){
    const value = META[pair[1]];
    if (pair[1] === 'note' && !value) return;
    list.appendChild(el('dt', null, pair[0]));
    const dd = el('dd', value ? null : 'is-empty', value || '待填');
    list.appendChild(dd);
  });
  document.getElementById('serial').textContent = META.serial || '';
}

function renderColophon(){
  const now = new Date();
  const pad = function(n){ return String(n).padStart(2, '0'); };
  const stamp = now.getFullYear() + '-' + pad(now.getMonth() + 1) + '-' + pad(now.getDate()) + ' ' + pad(now.getHours()) + ':' + pad(now.getMinutes());
  document.getElementById('colophonMeta').textContent =
    '生成于 ' + stamp + ' · 共 ' + QUOTES.length + ' 家报价';
}

function render(){
  const cols = buildColumns();
  computeLowest(cols);
  renderHead(cols);
  renderBody(cols);
  renderCards(cols);
  renderTally(cols);
  renderVerdict(cols);
  document.getElementById('brief').classList.toggle('is-done', QUOTES.length > 0);
}

/* ---------- 6. 交互 ---------- */
function initSort(){
  const btn = document.getElementById('sortBtn');
  btn.addEventListener('click', function(){
    sortByPrice = !sortByPrice;
    btn.setAttribute('aria-pressed', sortByPrice ? 'true' : 'false');
    btn.textContent = sortByPrice ? '恢复填写顺序' : '按总保费排序';
    render();
  });
}

function initColumnFocus(){
  const table = document.getElementById('table');
  const clear = function(){
    table.querySelectorAll('.col-focus').forEach(function(node){
      node.classList.remove('col-focus');
    });
  };
  table.addEventListener('mouseover', function(e){
    const cell = e.target.closest('[data-col]');
    if (!cell || !table.contains(cell)) return;
    const idx = cell.dataset.col;
    clear();
    table.querySelectorAll('[data-col="' + idx + '"]').forEach(function(node){
      node.classList.add('col-focus');
    });
  });
  table.addEventListener('mouseleave', clear);
}

function init(){
  renderMeta();
  renderColophon();
  render();
  initSort();
  initColumnFocus();
}

if (document.readyState === 'loading'){
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
