/* =========================================================
   车险报价对照表 · 数据与渲染
   -------------------------------------------------------------
   你只需要维护下面两块，其余代码不用动：

   1) META   —— 单据抬头（保险期间、报价截止……）
   2) QUOTES —— 每家保险公司一条记录，报价几家就写几条，数量不限

   金额单位统一为「元」。留空 / null 一律当成「还没填」，
   页面上显示 — ，既不会当成 0 参与比价，也不会被算进小计。
   车损险写 0 表示「明确不投保」，留空表示「还没填」——
   「车损覆盖是否一致」的判断只认这两种区别。

   一条报价的写法（示例，删掉注释也能直接抄）：

   {
     company: '人保财险',
     premium: {
       compulsory: 950,        // 交强险
       vehicleDamage: 1180,    // 车损险（不投保就写 0）
       thirdPartyLimit: '300万',// 三者险保额
       thirdParty: 1080,       // 三者险保费
       driverLimit: '30万',     // 驾乘险保额（每座）
       driver: 120,            // 驾乘人员补充
       medicalOutside: 88,     // 医保外用药责任
       other: 0,               // 其他附加险
       vehicleTax: 300,        // 车船税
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
     period: '保期 2026-12-28 至 2027-12-28',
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

/* 保费构成条：按这个顺序拆，金额为 0 的项目不画色块 */
const STACK = [
  { label: '交强险', path: 'premium.compulsory', color: 'var(--seg-1)' },
  { label: '车损', path: 'premium.vehicleDamage', color: 'var(--seg-2)' },
  { label: '三者', path: 'premium.thirdParty', color: 'var(--seg-3)' },
  { label: '医保外用药', path: 'premium.medicalOutside', color: 'var(--seg-4)' },
  { label: '驾乘险', path: 'premium.driver', color: 'var(--seg-5)' },
  { label: '车船税', path: 'premium.vehicleTax', color: 'var(--seg-6)' },
  { label: '其他附加险', path: 'premium.other', color: 'var(--seg-7)' }
];

/* 表格列宽（px）：项目列固定，每家一列，列数多了横向滚动 */
const COL_LABEL = 220;
const COL_QUOTE = 200;
const COL_DELTA = 130;

/* 超过这个长度的文本默认只显示三行 */
const LONG_TEXT = 90;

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
  if (n === null || n === undefined) return '—';
  return '¥' + n.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function el(tag, cls, text){
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text !== undefined && text !== null) node.textContent = text;
  return node;
}

function uniq(list){
  return list.filter(function(v, i, a){ return a.indexOf(v) === i; });
}

function nameOf(col){
  return (col.data && col.data.company) || '未命名公司';
}

function shortName(col){
  if (col.kind === 'ph') return col.name;
  const parts = nameOf(col).split('·');
  return parts.length > 1 ? parts[parts.length - 1].trim() : nameOf(col);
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

/* ---------- 5. 结论模型（几家报价都适用） ---------- */
function limitInfo(list, path){
  const vals = list.map(function(c){ return getPath(c.data, path); });
  const filled = vals.filter(function(v){ return !!v; });
  const values = uniq(filled);
  return {
    values: values,
    missing: vals.length - filled.length,
    uniform: list.length > 0 && values.length === 1 && filled.length === vals.length
  };
}

function verdictModel(cols){
  const real = cols.filter(function(c){ return c.kind === 'real'; });
  const complete = real
    .filter(function(c){ return c.totals.complete && c.totals.total !== null; })
    .sort(function(a, b){ return a.totals.total - b.totals.total; });

  const m = {
    count: real.length,
    completeCount: complete.length,
    best: complete[0] || null,
    second: complete[1] || null,
    worst: complete.length ? complete[complete.length - 1] : null,
    spread: null,
    pctOfBest: null,
    damage: null,
    exDamage: null,
    third: limitInfo(real, 'premium.thirdPartyLimit'),
    driver: limitInfo(real, 'premium.driverLimit'),
    comparable: true,
    cautions: [],
    notes: [],
    formula: '总合计 = 交强险 + 商业险小计 + 驾乘险 + 车船税（与报价单实付一致）；商业险小计 = 车损 + 三者 + 医保外用药 + 其他附加险。'
  };

  if (complete.length >= 2){
    m.spread = m.worst.totals.total - m.best.totals.total;
    m.pctOfBest = m.best.totals.total ? m.spread / m.best.totals.total * 100 : 0;
  }

  /* 车损覆盖：>0 = 投保，0 = 明确不投保，null = 还没填 */
  const insured = real.filter(function(c){ return typeof c.totals.vehicleDamage === 'number' && c.totals.vehicleDamage > 0; });
  const declined = real.filter(function(c){ return c.totals.vehicleDamage === 0; });
  const unknown = real.filter(function(c){ return c.totals.vehicleDamage === null; });
  m.damage = {
    insured: insured,
    declined: declined,
    unknown: unknown,
    mismatch: insured.length > 0 && declined.length > 0,
    lo: insured.length ? Math.min.apply(null, insured.map(function(c){ return c.totals.vehicleDamage; })) : null,
    hi: insured.length ? Math.max.apply(null, insured.map(function(c){ return c.totals.vehicleDamage; })) : null
  };

  if (m.damage.mismatch){
    m.comparable = false;
    m.cautions.push('车损险覆盖不一致：'
      + insured.map(function(c){ return nameOf(c) + ' 含车损 ' + money(c.totals.vehicleDamage); }).join('、')
      + '；'
      + declined.map(function(c){ return nameOf(c) + ' 未含车损'; }).join('、')
      + '。实付总额不可直接横向比，先确认要不要车损。');

    /* 剔除车损后的口径：让「谁更便宜」回到可比的基础上。
       车损险还没填的报价算不出这个口径，不参与。 */
    const usable = complete.filter(function(c){ return c.totals.vehicleDamage !== null; });
    const list = usable.map(function(c){
      return { col: c, total: c.totals.total - c.totals.vehicleDamage };
    }).sort(function(a, b){ return a.total - b.total; });
    if (usable.length < complete.length){
      m.notes.push('剔除车损后的比较只含 ' + usable.length + ' 家（车损险已填的报价）。');
    }
    m.exDamage = {
      list: list,
      best: list[0] || null,
      second: list[1] || null,
      diff: list.length > 1 ? list[1].total - list[0].total : null
    };
  }

  if (m.third.values.length > 1){
    m.comparable = false;
    m.cautions.push('各家三者险保额不一致（' + m.third.values.join(' / ') + '），总价不能直接横向比，先把保额对齐。');
  }
  if (m.driver.values.length > 1){
    m.comparable = false;
    m.cautions.push('各家驾乘险保额不一致（' + m.driver.values.join(' / ') + '），总价不能直接横向比，先把保额对齐。');
  }

  const missingFields = [];
  if (unknown.length) missingFields.push('车损险');
  if (m.third.missing) missingFields.push('三者险保额');
  if (m.driver.missing) missingFields.push('驾乘险保额');
  if (missingFields.length){
    m.notes.push('还有报价没填 ' + missingFields.join('、') + '，相关判断可能不准。');
  }

  const partial = real.filter(function(c){ return !c.totals.complete; });
  if (partial.length){
    m.notes.push('另有 ' + partial.length + ' 家报价不完整，未参与比价：' + partial.map(nameOf).join('、'));
  }

  return m;
}

/* ---------- 6. 单格取值 ---------- */
function cellOf(col, row){
  if (row.computed){
    if (row.key === 'total'){
      const t = col.totals.total;
      return t === null ? { text: '—', empty: true, money: true } : { text: money(t), n: t, money: true };
    }
    if (row.key === 'commercialSubtotal'){
      const c = col.totals.commercial;
      return c === null ? { text: '—', empty: true, money: true } : { text: money(c), n: c, money: true };
    }
  }
  const raw = getPath(col.data, row.path);
  if (raw === null || raw === undefined || raw === ''){
    return { text: '—', empty: true, money: row.type === 'money' };
  }
  if (row.type === 'money'){
    const n = num(raw);
    if (n === null) return { text: String(raw), money: true };
    return { text: money(n), n: n, money: true };
  }
  return { text: String(raw), money: false };
}

/* 差额（金额行：高 − 低）或差异标记（文本行） */
function deltaOf(cols, row){
  const cells = cols.map(function(c){ return cellOf(c, row); });
  if (row.type === 'money' || row.computed){
    const nums = cells.filter(function(c){ return typeof c.n === 'number'; }).map(function(c){ return c.n; });
    if (nums.length < 2) return { kind: 'none' };
    const max = Math.max.apply(null, nums), min = Math.min.apply(null, nums);
    if (max === min) return { kind: 'same', value: 0 };
    return { kind: 'diff', value: max - min };
  }
  const texts = cells.map(function(c){ return c.empty ? '' : c.text; });
  if (uniq(texts).length < 2) return { kind: 'none' };
  return { kind: 'textdiff' };
}

/* 这一行里数值最低的是第几列；都一样或不可比时返回 -1 */
function lowerIdx(cols, row){
  const nums = cols.map(function(c){
    const cell = cellOf(c, row);
    return typeof cell.n === 'number' ? cell.n : null;
  });
  const valid = nums.filter(function(n){ return n !== null; });
  if (valid.length < 2) return -1;
  const min = Math.min.apply(null, valid), max = Math.max.apply(null, valid);
  if (min === max) return -1;
  return nums.indexOf(min);
}

/* 长文本：超过三行就折叠，附一个展开按钮 */
function appendLongText(parent, text){
  if (text.length <= LONG_TEXT){
    parent.appendChild(el('span', 'cell-text__body', text));
    return;
  }
  const body = el('span', 'cell-text__body is-clamped', text);
  parent.appendChild(body);
  const btn = el('button', 'more', '展开');
  btn.type = 'button';
  btn.setAttribute('aria-expanded', 'false');
  parent.appendChild(btn);
}

/* ---------- 7. 状态与渲染 ---------- */
let sortByPrice = false;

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

function renderTop(){
  document.getElementById('serial').textContent = META.serial || '';
  const parts = [];
  if (META.period) parts.push('保险期间 ' + META.period);
  if (META.updatedAt) parts.push('报价截至 ' + META.updatedAt);
  if (META.note) parts.push(META.note);
  document.getElementById('topMeta').textContent = parts.join(' · ');
}

function kpiItems(vm){
  const items = [];
  if (vm.best){
    items.push({ label: '最低总保费', value: money(vm.best.totals.total), note: nameOf(vm.best) });
  }
  if (vm.spread !== null){
    items.push({
      label: vm.completeCount === 2 ? '两份报价差额' : '最高与最低差额',
      value: money(vm.spread),
      note: nameOf(vm.worst) + ' 高出 ' + vm.pctOfBest.toFixed(1) + '%'
    });
  }
  if (vm.damage && vm.damage.mismatch){
    const d = vm.damage;
    items.push({
      label: '车损险保费',
      value: d.insured.length === 1 ? money(d.lo) : money(d.lo) + ' ~ ' + money(d.hi),
      note: d.insured.length + ' 家含车损 · ' + d.declined.length + ' 家未含'
    });
    if (vm.exDamage && vm.exDamage.best){
      items.push({
        label: '剔除车损后最低',
        value: money(vm.exDamage.best.total),
        note: nameOf(vm.exDamage.best.col) + (vm.exDamage.diff !== null ? '，比第二名低 ' + money(vm.exDamage.diff) : ''),
        cls: 'kpi--good'
      });
    }
  } else {
    if (vm.third.uniform) items.push({ label: '三者险保额', value: vm.third.values[0], note: '各家一致' });
    if (vm.driver.uniform) items.push({ label: '驾乘险保额', value: vm.driver.values[0], note: '各家一致' });
  }
  return items;
}

function renderKpis(vm){
  const box = document.getElementById('kpis');
  box.textContent = '';
  kpiItems(vm).forEach(function(it){
    const k = el('article', 'kpi' + (it.cls ? ' ' + it.cls : ''));
    k.appendChild(el('p', 'kpi__label', it.label));
    k.appendChild(el('p', 'kpi__value', it.value));
    k.appendChild(el('p', 'kpi__note', it.note));
    box.appendChild(k);
  });
}

function renderNotices(vm){
  const box = document.getElementById('notices');
  box.textContent = '';
  vm.cautions.forEach(function(t){
    const n = el('p', 'notice');
    n.appendChild(el('span', 'notice__icon', '!'));
    n.appendChild(el('span', null, t));
    box.appendChild(n);
  });
  vm.notes.forEach(function(t){
    box.appendChild(el('p', 'notice notice--note', t));
  });
}

function renderStacks(cols){
  const box = document.getElementById('stacks');
  box.textContent = '';
  cols.forEach(function(col){
    const s = el('div', 'stack');
    const top = el('div', 'stack__top');
    top.appendChild(el('span', 'stack__name', col.kind === 'ph' ? col.name : nameOf(col)));
    const hasTotal = col.kind === 'real' && col.totals.total !== null;
    top.appendChild(el('span', 'stack__total', hasTotal ? money(col.totals.total) + (col.totals.partial ? '＊' : '') : '—'));
    s.appendChild(top);

    if (!hasTotal){
      s.appendChild(el('p', 'stack__empty', col.kind === 'ph' ? '等待报价' : '总保费还没填全，暂不画构成条'));
      box.appendChild(s);
      return;
    }

    const bar = el('div', 'stack__bar');
    const keys = el('div', 'stack__keys');
    STACK.forEach(function(seg){
      const n = num(getPath(col.data, seg.path));
      if (n === null) return;
      if (n > 0){
        const d = el('div', 'stack__seg');
        d.style.width = (n / col.totals.total * 100) + '%';
        d.style.background = seg.color;
        d.title = seg.label + ' ' + money(n);
        bar.appendChild(d);
      }
      const k = el('span');
      const dot = el('i');
      dot.style.background = seg.color;
      k.appendChild(dot);
      k.appendChild(document.createTextNode(seg.label + ' '));
      k.appendChild(el('b', null, n > 0 ? money(n) : (seg.path === 'premium.vehicleDamage' ? '未投保' : money(0))));
      keys.appendChild(k);
    });
    s.appendChild(bar);
    s.appendChild(keys);
    box.appendChild(s);
  });
}

function renderTable(cols, vm){
  const table = document.getElementById('table');
  table.style.minWidth = (COL_LABEL + cols.length * COL_QUOTE + COL_DELTA) + 'px';

  const thead = document.getElementById('thead');
  thead.textContent = '';
  const hr = el('tr');
  hr.appendChild(el('th', 'is-label', '保障项目'));
  cols.forEach(function(col, i){
    const th = el('th', 'is-quote');
    th.dataset.col = String(i);
    const ph = col.kind === 'ph';
    th.appendChild(el('div', 'co__name' + (ph ? ' co__name--empty' : ''), ph ? col.name : nameOf(col)));
    const hasTotal = !ph && col.totals.total !== null;
    const total = el('div', 'co__total' + (hasTotal ? '' : ' co__total--empty'),
      hasTotal ? money(col.totals.total) + (col.totals.partial ? '＊' : '') : '—');
    if (hasTotal && vm.comparable && col === vm.best){
      total.appendChild(el('span', 'tag-low', '最低'));
    }
    th.appendChild(total);
    th.appendChild(el('div', 'co__meta', ph ? '等待报价' : (col.data.period || col.data.quoteDate || '待补保期')));
    hr.appendChild(th);
  });
  const dth = el('th', 'is-delta', '差额 / 差异');
  dth.title = '金额行：高 − 低；文本行：各家内容是否一致';
  hr.appendChild(dth);
  thead.appendChild(hr);

  const tbody = document.getElementById('tbody');
  tbody.textContent = '';
  ROWS.forEach(function(row){
    if (row.group){
      const gtr = el('tr', 'is-group');
      const gth = el('th', null, row.group);
      gth.colSpan = cols.length + 2;
      gtr.appendChild(gth);
      tbody.appendChild(gtr);
      return;
    }

    const tr = el('tr', row.total ? 'is-total' : null);
    const th = el('th');
    th.appendChild(document.createTextNode(row.label));
    if (row.note) th.appendChild(el('span', 'rh-note', row.note));
    tr.appendChild(th);

    const low = (row.total && !vm.comparable) ? -1 : lowerIdx(cols, row);
    cols.forEach(function(col, i){
      const cell = cellOf(col, row);
      const td = el('td', cell.money ? 'cell-num' : 'cell-text');
      td.dataset.col = String(i);
      td.dataset.label = row.label;
      if (col.kind === 'ph') td.classList.add('is-ph');
      if (cell.empty){
        td.classList.add('is-empty');
        const dash = el('span', null, '—');
        dash.setAttribute('aria-hidden', 'true');
        td.appendChild(dash);
        td.appendChild(el('span', 'vh', '未填'));
      } else if (cell.money){
        td.textContent = cell.text;
        if (i === low){
          td.classList.add('is-lower');
          td.appendChild(el('span', 'tag-low', '低'));
        }
      } else {
        appendLongText(td, cell.text);
      }
      tr.appendChild(td);
    });

    const d = deltaOf(cols, row);
    const dtd = el('td', 'cell-delta');
    if (d.kind === 'same') dtd.textContent = '—';
    else if (d.kind === 'diff'){ dtd.textContent = money(d.value); dtd.classList.add('is-diff'); }
    else if (d.kind === 'textdiff'){ dtd.textContent = '不同'; dtd.classList.add('is-text'); }
    tr.appendChild(dtd);
    tbody.appendChild(tr);
  });
}

/* 手机：按项目把各家左右并排，比价页在手机上仍然是对比 */
function renderCmp(cols, vm){
  const box = document.getElementById('cmp');
  box.textContent = '';
  ROWS.forEach(function(row){
    if (row.group){
      box.appendChild(el('div', 'cmp__group', row.group));
      return;
    }
    const item = el('div', 'cmp__item');
    const lab = el('div', 'cmp__label', row.label);
    if (row.note) lab.appendChild(el('span', null, row.note));
    item.appendChild(lab);

    const vals = el('div', 'cmp__vals' + (row.type === 'text' ? ' cmp__vals--stack' : ''));
    const low = (row.total && !vm.comparable) ? -1 : lowerIdx(cols, row);
    cols.forEach(function(col, i){
      const cell = cellOf(col, row);
      const v = el('div', 'cmp__val'
        + (cell.empty ? ' is-empty' : '')
        + (i === low ? ' is-lower' : ''));
      v.appendChild(el('small', null, shortName(col)));
      if (cell.money){
        v.appendChild(el('b', null, cell.text));
        if (i === low) v.appendChild(el('span', 'tag-low', '低'));
      } else {
        appendLongText(v, cell.text);
      }
      vals.appendChild(v);
    });
    item.appendChild(vals);

    const d = deltaOf(cols, row);
    if (d.kind === 'diff') item.appendChild(el('div', 'cmp__delta is-diff', '差额 ' + money(d.value)));
    else if (d.kind === 'textdiff') item.appendChild(el('div', 'cmp__delta', '各家内容不同'));
    box.appendChild(item);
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

function renderFoot(){
  const now = new Date();
  const pad = function(n){ return String(n).padStart(2, '0'); };
  const stamp = now.getFullYear() + '-' + pad(now.getMonth() + 1) + '-' + pad(now.getDate())
    + ' ' + pad(now.getHours()) + ':' + pad(now.getMinutes());
  document.getElementById('footMeta').textContent = '生成于 ' + stamp + ' · 共 ' + QUOTES.length + ' 家报价';
}

function render(){
  const cols = buildColumns();
  const vm = verdictModel(cols);
  const empty = QUOTES.length === 0;

  document.getElementById('brief').hidden = !empty;
  document.getElementById('kpis').hidden = empty;
  document.getElementById('notices').hidden = empty;
  document.getElementById('stackPanel').hidden = empty;

  renderKpis(vm);
  renderNotices(vm);
  renderStacks(cols);
  renderTable(cols, vm);
  renderCmp(cols, vm);
  renderTally(cols);
  document.getElementById('formula').textContent = vm.formula;
}

/* ---------- 8. 交互 ---------- */
function initSort(){
  const btn = document.getElementById('sortBtn');
  btn.addEventListener('click', function(){
    sortByPrice = !sortByPrice;
    btn.setAttribute('aria-pressed', sortByPrice ? 'true' : 'false');
    btn.textContent = sortByPrice ? '恢复填写顺序' : '按总保费排序';
    render();
  });
}

function initMore(){
  const panel = document.getElementById('tablePanel');
  panel.addEventListener('click', function(e){
    const btn = e.target.closest('.more');
    if (!btn || !panel.contains(btn)) return;
    const body = btn.previousElementSibling;
    if (!body) return;
    const open = body.classList.toggle('is-open');
    btn.textContent = open ? '收起' : '展开';
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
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
  renderTop();
  renderFoot();
  render();
  initSort();
  initMore();
  initColumnFocus();
}

if (document.readyState === 'loading'){
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
