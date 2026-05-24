
const roles = {
  super: {
    name: '超级管理员',
    nav: [
      { group: '总览', items: [
        { icon: '📊', label: '总站概览', key: 'dashboard' },
      ]},
      { group: '管理', items: [
        { icon: '👥', label: '角色管理', key: 'users' },
        { icon: '🏪', label: '站点管理', key: 'sites' },
      ]},
      { group: '统计', items: [
        { icon: '📦', label: '运单统计', key: 'orders' },
        { icon: '📈', label: '数据统计', key: 'stats' },
        { icon: '📅', label: '签到统计', key: 'checkin-stats' },
        { icon: '🏆', label: '中奖统计', key: 'winners' },
      ]},
      { group: '电商', items: [
        { icon: '🏷️', label: '溯源带货', key: 'groupbuy' },
      ]},
      { group: '财务', items: [
        { icon: '💰', label: '财务对账', key: 'finance' },
      ]},
      { group: '系统', items: [
        { icon: '⚙️', label: '系统设置', key: 'settings' },
        { icon: '🎯', label: '活动配置', key: 'activities' },
        { icon: '📋', label: '操作日志', key: 'logs' },
      ]},
    ]
  },
  site: {
    name: '站点管理员（费县站）',
    nav: [
      { group: '概览', items: [
        { icon: '📊', label: '本站概览', key: 'site-dashboard' },
      ]},
      { group: '操作', items: [
        { icon: '📝', label: '收货制单', key: 'receive' },
        { icon: '📋', label: '制随车单', key: 'make-waybill' },
        { icon: '🚛', label: '派车接车', key: 'dispatch' },
      ]},
      { group: '管理', items: [
        { icon: '👥', label: '用户管理', key: 'site-users' },
        { icon: '🚚', label: '司机管理', key: 'drivers' },
        { icon: '📦', label: '运单管理', key: 'site-orders' },
        { icon: '💰', label: '财务管理', key: 'site-finance' },
      ]},
      { group: '电商', items: [
        { icon: '🛒', label: '带货订单', key: 'site-gb-orders' },
      ]},
      { group: '系统', items: [
        { icon: '📅', label: '每日签到', key: 'site-checkin' },
        { icon: '🎰', label: '每日抽奖', key: 'site-lottery' },
        { icon: '📞', label: '联系方式', key: 'site-contact' },
      ]},
    ]
  },
  driver: {
    name: '承运司机（王师傅）',
    nav: [
      { group: '司机工作台', items: [
        { icon: '📋', label: '随车运单', key: 'driver-orders' },
        { icon: '✅', label: '接单操作', key: 'accept-order' },
        { icon: '💵', label: '承运结算', key: 'driver-settle' },
        { icon: '📍', label: '运输轨迹', key: 'track' },
      ]},
    ]
  }
};

let currentRole = 'super';
let currentSection = 'dashboard';
document.getElementById('topbarReceiveBtn').style.display = 'none';

function switchRole(role) {
  currentRole = role;
  document.querySelectorAll('.role-btn').forEach(b => b.classList.remove('active'));
  event.target.classList.add('active');
  document.getElementById('currentRoleName').textContent = roles[role].name;
  var rb = document.getElementById('topbarReceiveBtn');
  rb.style.display = (role === 'site') ? '' : 'none';
  renderNav();
  const firstKey = roles[role].nav[0].items[0].key;
  navigateTo(firstKey);
}

function renderNav() {
  const menu = document.getElementById('navMenu');
  menu.innerHTML = '';
  roles[currentRole].nav.forEach(group => {
    const gEl = document.createElement('div');
    gEl.className = 'nav-group';
    gEl.innerHTML = `<div class="nav-group-label">${group.group}</div>`;
    group.items.forEach(item => {
      const el = document.createElement('div');
      el.className = 'nav-item' + (item.key === currentSection ? ' active' : '');
      el.innerHTML = `<span class="nav-icon">${item.icon}</span><span>${item.label}</span>`;
      el.onclick = () => navigateTo(item.key);
      gEl.appendChild(el);
    });
    menu.appendChild(gEl);
  });
}

function navigateTo(key) {
  currentSection = key;
  document.querySelectorAll('.nav-item').forEach(el => el.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(el => {
    if (el.textContent.trim().includes(navKeyToLabel(key))) el.classList.add('active');
  });
  renderNav();
  renderContent(key);
  // 切换到团购管理页时刷新表格
  if (key === 'groupbuy') refreshAdminGbTable();
}

function navKeyToLabel(key) {
  for (const role of Object.values(roles)) {
    for (const group of role.nav) {
      for (const item of group.items) {
        if (item.key === key) return item.label;
      }
    }
  }
  return '';
}

function renderContent(key) {
  const content = document.getElementById('mainContent');
  const pageTitle = document.getElementById('pageTitle');

  const sections = {
    'dashboard': renderDashboard,
    'sites': renderSites,
    'users': renderUsers,
    'drivers': renderDrivers,
    'orders': renderAllOrders,
    'stats': renderStats,
    'finance': renderFinance,
    'activities': renderActivities,
    'settings': renderSettings,
    'logs': renderLogs,
    'site-dashboard': renderSiteDashboard,
    'receive': renderReceive,
    'dispatch': renderDispatch,
    'site-orders': renderOrders,
    'site-stats': renderStats,
    'site-finance': renderFinance,
    'driver-orders': renderDriverOrders,
    'accept-order': renderAcceptOrder,
    'driver-settle': renderDriverSettle,
    'track': renderTrack,
    'groupbuy': renderGroupBuy,
    'winners': renderWinners,
    'site-checkin': renderSiteCheckin,
    'site-lottery': renderSiteLottery,
    'checkin-stats': renderCheckinStats,
    'make-waybill': renderMakeWaybill,
    'site-users': renderSiteUsers,
    'site-contact': renderSiteContact,
    'site-gb-orders': renderSiteGbOrders,
  };

  const titles = {
    'dashboard': '总站概览', 'sites': '站点管理', 'users': '角色管理',
    'drivers': '司机管理', 'orders': '运单统计', 'stats': '数据统计',
    'finance': '财务对账', 'activities': '活动配置', 'settings': '系统设置',
    'logs': '操作日志', 'site-dashboard': '站点概览', 'receive': '收货制单',
    'dispatch': '派车接车', 'site-orders': '运单管理', 'site-stats': '统计查询',
    'site-finance': '财务管理', 'driver-orders': '随车运单', 'accept-order': '接单操作',
    'driver-settle': '承运结算', 'track': '运输轨迹',
    'groupbuy': '溯源带货', 'winners': '中奖统计', 'checkin-stats': '签到统计', 'make-waybill': '制随车单',
    'site-checkin': '每日签到配置', 'site-lottery': '每日抽奖配置',
    'site-users': '用户管理',
    'site-contact': '站点联系方式',
    'site-gb-orders': '带货订单发货',
  };

  pageTitle.textContent = titles[key] || key;
  if (sections[key]) {
    content.innerHTML = sections[key]();
  } else {
    content.innerHTML = `<div style="text-align:center;padding:60px;color:#aaa;">页面建设中…</div>`;
  }
  // 站点运单初始化：隐藏发出运单的始发站列
  if (key === 'site-orders') {
    window._siteOrderTab = 'outgoing';
    var tbody = document.getElementById('siteOrdersTbody');
    if (tbody) {
      tbody.querySelectorAll('tr').forEach(function(row) {
        var cells = row.querySelectorAll('td');
        if (cells[1]) cells[1].style.display = 'none';
      });
      var el = document.getElementById('outgoingCount');
      if (el) el.textContent = '(' + tbody.querySelectorAll('tr').length + ')';
    }
  }
}

function renderDashboard() {
  return `
    <div class="stat-row">
      <div class="stat-card c-blue">
        <div class="label">今日运单</div>
        <div class="value">148</div>
        <div class="change up">↑ 12% 较昨日</div>
      </div>
      <div class="stat-card c-green">
        <div class="label">今日营收(元)</div>
        <div class="value">23,450</div>
        <div class="change up">↑ 8.5%</div>
      </div>
      <div class="stat-card c-orange">
        <div class="label">在途货物</div>
        <div class="value">62</div>
        <div class="change" style="color:#888">↔ 持平</div>
      </div>
      <div class="stat-card c-purple">
        <div class="label">活跃站点</div>
        <div class="value">9</div>
        <div class="change up">全部在线</div>
      </div>
    </div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:20px">
      <div class="panel">
        <div class="panel-header"><div class="panel-title">各站点今日运单量</div></div>
        <div class="panel-body">
          ${generateSiteBar()}
        </div>
      </div>
      <div class="panel">
        <div class="panel-header"><div class="panel-title">待处理事项</div></div>
        <div class="panel-body">
          <div style="display:flex;flex-direction:column;gap:10px">
            <div style="display:flex;justify-content:space-between;align-items:center;padding:8px;background:#fffbeb;border-radius:6px">
              <span style="font-size:13px;color:#d97706">待审核站点</span><span class="tag tag-orange">1个</span>
            </div>
            <div style="display:flex;justify-content:space-between;align-items:center;padding:8px;background:#eff6ff;border-radius:6px">
              <span style="font-size:13px;color:#2563eb">财务待对账</span><span class="tag tag-blue">5站点</span>
            </div>
            <div style="display:flex;justify-content:space-between;align-items:center;padding:8px;background:#f5f3ff;border-radius:6px">
              <span style="font-size:13px;color:#7c3aed">溯源待发货</span><span class="tag tag-purple">18单</span>
            </div>
            <div style="display:flex;justify-content:space-between;align-items:center;padding:8px;background:#fef2f2;border-radius:6px">
              <span style="font-size:13px;color:#dc2626">今日中奖待审核</span><span class="tag tag-red">12人</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

function generateOrderRows(n) {
  const origins = ['费县站','平邑站','蒙阴站','沂水站','莒南站','郯城站','临沭站','兰陵站','罗庄站'];
  const destinations = ['费县站','平邑站','蒙阴站','沂水站','莒南站','郯城站','临沭站','兰陵站','罗庄站'];
  const goods = ['家具','建材','食品','电器','服装','日用品','水果','蔬菜'];
  const statuses = [
    ['待发货','tag-gray'],['在途中','tag-blue'],['已到站','tag-orange'],['已签收','tag-green']
  ];
  const senders = ['张明','王强','陈伟','李芳','刘英','孙涛','周梅','赵磊','钱芳','吴刚','郑伟','冯娟','杨光','蒋国','沈建','韩志','唐文'];
  const receivers = ['李向东','赵海燕','孙国平','周丽华','王大勇','陈秀英','郑学军','吴德强','冯丽娟','杨光明','蒋国庆','沈建军','韩志远','唐文龙','曹明辉','魏大鹏'];
  const payMethods = ['到付','预付','月结'];
  const remarks = ['易碎品小心轻放','','保质期注意','贵重物品','需签收确认','',''];
  let html = '';
  for (let i = 0; i < n; i++) {
    const s = statuses[Math.floor(Math.random()*statuses.length)];
    const sender = senders[i%senders.length];
    const receiver = receivers[i%receivers.length];
    const senderPhone = '137****' + String(1000+i).slice(-4);
    const receiverPhone = '139****' + String(2000+i).slice(-4);
    const origin = origins[i%origins.length];
    const dest = destinations[(i+3)%destinations.length];
    const goodsName = goods[i%goods.length];
    const qty = Math.floor(Math.random()*10)+1;
    const freight = Math.floor(Math.random()*280)+20;
    const pay = payMethods[i%payMethods.length];
    const remark = remarks[i%remarks.length];
    const dateStr = '2026-05-' + String((i%28)+1).padStart(2,'0') + ' ' + String((i%24)).padStart(2,'0') + ':' + String((i%60)).padStart(2,'0');
    html += '<tr>' +
      '<td><span style="font-family:monospace;color:#2563eb;font-size:12px">HT' + String(20260506000+i+1).slice(-6) + '</span></td>' +
      '<td style="font-size:12px;color:#888">' + origin + '</td>' +
      '<td style="font-weight:500">' + sender + '</td>' +
      '<td style="color:#888;font-size:12px">' + senderPhone + '</td>' +
      '<td>' + receiver + '</td>' +
      '<td style="color:#888;font-size:12px">' + receiverPhone + '</td>' +
      '<td>' + dest + '</td>' +
      '<td>' + goodsName + '</td>' +
      '<td style="text-align:center">' + qty + '</td>' +
      '<td style="color:#d97706;font-weight:500">¥' + freight + '</td>' +
      '<td><span class="tag ' + (pay==='到付'?'tag-orange':(pay==='月结'?'tag-gray':'tag-blue')) + '">' + pay + '</span></td>' +
      '<td style="font-size:11px;color:#888;max-width:120px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap" title="' + remark + '">' + (remark||'-') + '</td>' +
      '<td style="font-size:12px;color:#888">' + dateStr + '</td>' +
      '<td><span class="tag ' + s[1] + '">' + s[0] + '</span></td>' +
      '<td>' +
        '<button class="btn-sm btn-sm-blue" onclick="alert(\'运单详情（演示）\')">详情</button> ' +
        '<button class="btn-sm btn-sm-green" onclick="alert(\'运输轨迹（演示）\')">跟踪</button>' +
      '</td>' +
    '</tr>';
  }
  return html;
}

function generateSiteBar() {
  const sites = [
    {name:'费县站', val:32, max:50},
    {name:'平邑站', val:28, max:50},
    {name:'蒙阴站', val:21, max:50},
    {name:'沂水站', val:18, max:50},
    {name:'莒南站', val:16, max:50},
    {name:'郯城站', val:14, max:50},
    {name:'临沭站', val:11, max:50},
  ];
  return sites.map(s => `
    <div style="margin-bottom:10px">
      <div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:3px">
        <span>${s.name}</span><span style="color:#888">${s.val}单</span>
      </div>
      <div class="progress-bar"><div class="progress-fill" style="width:${(s.val/s.max*100).toFixed(0)}%;background:${s.val>25?'#3b82f6':s.val>15?'#22c55e':'#f59e0b'}"></div></div>
    </div>
  `).join('');
}

function renderSites() {
  return `
    <div class="panel">
      <div class="panel-header">
        <div class="panel-title">站点列表</div>
        <button class="btn btn-primary" onclick="openModal('newOrderModal')">+ 新增站点</button>
      </div>
      <div class="panel-body" style="padding:0">
        <table class="data-table">
          <thead><tr>
            <th>站点名称</th><th>站点地址</th><th>负责人</th><th>联系电话</th><th>今日单量</th><th>本月营收</th><th>状态</th><th>操作</th>
          </tr></thead>
          <tbody>
            ${['费县站','平邑站','蒙阴站','沂水站','莒南站','郯城站','临沭站','兰陵站','罗庄站'].map((s,i)=>`
            <tr>
              <td style="font-weight:500">${s}</td>
              <td style="color:#888">${s.replace('站','')}物流园区A座</td>
              <td>李${['站长','经理','主任'][i%3]}${i+1}</td>
              <td>135${String(10000000+i*111)}</td>
              <td>${20+i*3}单</td>
              <td style="color:#d97706">¥${(8000+i*1200).toLocaleString()}</td>
              <td><span class="tag ${i<7?'tag-green':'tag-orange'}">${i<7?'正常营业':'审核中'}</span></td>
              <td>
                <button class="btn-sm btn-sm-blue">详情</button>
                <button class="btn-sm btn-sm-orange">财务</button>
                <button class="btn-sm">编辑</button>
              </td>
            </tr>`).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function renderUsers() {
  return `
    <div class="notice">共有 <strong>3</strong> 个账号待审核，请及时处理。</div>
    <div class="panel">
      <div class="panel-header">
        <div class="panel-title">角色管理</div>
        <div style="display:flex;gap:8px">
          <select class="form-select" style="width:120px">
            <option>全部角色</option>
            <option>站点管理员</option>
            <option>承运司机</option>
            <option>发货用户</option>
          </select>
          <select class="form-select" style="width:100px">
            <option>全部状态</option>
            <option>待审核</option>
            <option>正常</option>
            <option>禁用</option>
          </select>
        </div>
      </div>
      <div class="panel-body" style="padding:0">
        <table class="data-table">
          <thead><tr>
            <th>用户名</th><th>角色</th><th>手机号</th><th>注册时间</th><th>积分余额</th><th>状态</th><th>操作</th>
          </tr></thead>
          <tbody>
            ${[
              {name:'张三丰',role:'发货用户',tag:'tag-pink',phone:'138****1234',pts:'¥12.5 / ¥80.0',status:'正常',stag:'tag-green'},
              {name:'李四海',role:'站点管理员',tag:'tag-green',phone:'139****5678',pts:'—',status:'正常',stag:'tag-green'},
              {name:'王五车',role:'承运司机',tag:'tag-orange',phone:'137****9012',pts:'—',status:'待审核',stag:'tag-orange'},
              {name:'赵六发',role:'发货用户',tag:'tag-pink',phone:'136****3456',pts:'¥5.0 / ¥30.0',status:'待审核',stag:'tag-orange'},
              {name:'陈七站',role:'站点管理员',tag:'tag-green',phone:'135****7890',pts:'—',status:'待审核',stag:'tag-orange'},
              {name:'周八运',role:'承运司机',tag:'tag-orange',phone:'134****2345',pts:'—',status:'正常',stag:'tag-green'},
            ].map(u=>`<tr>
              <td style="font-weight:500">${u.name}</td>
              <td><span class="tag ${u.tag}">${u.role}</span></td>
              <td>${u.phone}</td>
              <td style="color:#888">2026-0${Math.floor(Math.random()*5)+1}-${String(Math.floor(Math.random()*28)+1).padStart(2,'0')}</td>
              <td>${u.pts}</td>
              <td><span class="tag ${u.stag}">${u.status}</span></td>
              <td>
                ${u.status==='待审核'?`<button class="btn-sm btn-sm-green">通过</button><button class="btn-sm btn-sm-red">拒绝</button>`:`<button class="btn-sm btn-sm-blue">详情</button><button class="btn-sm btn-sm-red">禁用</button>`}
              </td>
            </tr>`).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function renderDrivers() {
  return `
    <div class="panel">
      <div class="panel-header"><div class="panel-title">承运司机管理</div></div>
      <div class="panel-body" style="padding:0">
        <table class="data-table">
          <thead><tr><th>司机姓名</th><th>手机号</th><th>车牌号</th><th>承运路线</th><th>当前状态</th><th>本月完成</th><th>未结算(元)</th><th>操作</th></tr></thead>
          <tbody>
            ${[
              {name:'王大庆',phone:'138****0001',car:'鲁Q12345',route:'临沂→费县',st:'运输中',stag:'tag-blue',done:42,fee:2800},
              {name:'刘建国',phone:'139****0002',car:'鲁Q23456',route:'临沂→平邑',st:'待接单',stag:'tag-gray',done:38,fee:1200},
              {name:'张富贵',phone:'137****0003',car:'鲁Q34567',route:'临沂→蒙阴',st:'运输中',stag:'tag-blue',done:55,fee:3400},
              {name:'李长征',phone:'136****0004',car:'鲁Q45678',route:'临沂→沂水',st:'已结算',stag:'tag-green',done:31,fee:0},
              {name:'赵晓东',phone:'135****0005',car:'鲁Q56789',route:'临沂→莒南',st:'待审核',stag:'tag-orange',done:0,fee:0},
            ].map(d=>`<tr>
              <td style="font-weight:500">${d.name}</td>
              <td>${d.phone}</td>
              <td><span style="font-family:monospace">${d.car}</span></td>
              <td>${d.route}</td>
              <td><span class="tag ${d.stag}">${d.st}</span></td>
              <td>${d.done}单</td>
              <td style="color:${d.fee>0?'#d97706':'#888'}">¥${d.fee.toLocaleString()}</td>
              <td>
                <button class="btn-sm btn-sm-blue">详情</button>
                ${d.fee>0?`<button class="btn-sm btn-sm-green">结算</button>`:''}
                ${d.st==='待审核'?`<button class="btn-sm btn-sm-green">审核</button>`:''}
              </td>
            </tr>`).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function renderOrders() {
  var currentStation = getCurrentStation();
  return `
    <div class="panel">
      <div class="panel-header">
        <div class="panel-title">运单管理 <span style="font-size:12px;color:#888;font-weight:400">（${currentStation}）</span></div>
        <button class="btn btn-primary" onclick="openModal('newOrderModal')">+ 制单</button>
      </div>
      <div style="padding:0 20px">
        <div class="tabs" id="siteOrderTabs">
          <div class="tab active" onclick="switchSiteOrderTab('outgoing')">发出运单 <span style="font-size:11px;color:#aaa" id="outgoingCount"></span></div>
          <div class="tab" onclick="switchSiteOrderTab('incoming')">收入运单 <span style="font-size:11px;color:#aaa" id="incomingCount"></span></div>
        </div>
      </div>
      <div style="padding:0 20px 12px;display:flex;gap:8px;flex-wrap:wrap;align-items:center">
        <input id="siteOrderSearchInput" class="form-input" style="width:160px" placeholder="搜索运单号/发货人/收货人..." oninput="filterSiteOrders()">
        <span style="font-size:13px;color:#666">状态</span><select id="siteOrderStatusFilter" class="form-select" style="width:90px" onchange="filterSiteOrders()">
          <option value="">全部</option>
          <option>待装车</option>
          <option>已装车</option>
          <option>在途中</option>
          <option>已到站</option>
          <option>已签收</option>
        </select>
        <span style="font-size:13px;color:#666" id="peerFilterLabel">目的站</span><select id="siteOrderPeerFilter" class="form-select" style="width:90px" onchange="filterSiteOrders()">
          <option value="">全部</option>
          <option>平邑站</option>
          <option>蒙阴站</option>
          <option>沂水站</option>
          <option>莒南站</option>
          <option>郯城站</option>
          <option>临沭站</option>
          <option>兰陵站</option>
          <option>罗庄站</option>
        </select>
        <span style="font-size:13px;color:#666">付款</span><select id="siteOrderPayFilter" class="form-select" style="width:90px" onchange="filterSiteOrders()">
          <option value="">全部</option>
          <option>到付</option>
          <option>预付</option>
          <option>月结</option>
        </select>
      </div>
      <div class="panel-body" style="padding:0;overflow-x:auto">
        <table class="data-table">
          <thead><tr>
            <th>运单号</th><th id="thOriginCol">始发站</th><th>发货方</th><th>发货电话</th><th>收货方</th><th>收货电话</th><th id="thDestCol">目的站</th><th>货物</th><th style="text-align:center">件数</th><th>运费</th><th>付款方式</th><th>备注</th><th>制单时间</th><th>状态</th><th>操作</th>
          </tr></thead>
          <tbody id="siteOrdersTbody">${generateSiteOrderRows(currentStation, 'outgoing')}</tbody>
        </table>
      </div>
    </div>
  `;
}

// 站点管理员运单Tab切换
function switchSiteOrderTab(tab) {
  window._siteOrderTab = tab;
  var tabs = document.querySelectorAll('#siteOrderTabs .tab');
  tabs.forEach(function(t) { t.classList.remove('active'); });
  if (tab === 'outgoing') tabs[0].classList.add('active');
  else tabs[1].classList.add('active');
  var tbody = document.getElementById('siteOrdersTbody');
  if (!tbody) return;
  var site = getCurrentStation();
  tbody.innerHTML = generateSiteOrderRows(site, tab);
  var totalRows = tbody.querySelectorAll('tr').length;
  var el = document.getElementById(tab === 'outgoing' ? 'outgoingCount' : 'incomingCount');
  if (el) el.textContent = '(' + totalRows + ')';
  // 隐藏/显示对应列：发出运单隐藏始发站(col1)，收入运单隐藏目的站(col6)
  var thOrigin = document.getElementById('thOriginCol');
  var thDest = document.getElementById('thDestCol');
  if (tab === 'outgoing') {
    if (thOrigin) thOrigin.style.display = 'none';
    if (thDest) thDest.style.display = '';
  } else {
    if (thOrigin) thOrigin.style.display = '';
    if (thDest) thDest.style.display = 'none';
  }
  tbody.querySelectorAll('tr').forEach(function(row) {
    var cells = row.querySelectorAll('td');
    if (tab === 'outgoing') {
      if (cells[1]) cells[1].style.display = 'none'; // 隐藏始发站
      if (cells[6]) cells[6].style.display = '';      // 显示目的站
    } else {
      if (cells[1]) cells[1].style.display = '';      // 显示始发站
      if (cells[6]) cells[6].style.display = 'none';   // 隐藏目的站
    }
  });
  // 重置筛选
  var statusEl = document.getElementById('siteOrderStatusFilter');
  var peerEl = document.getElementById('siteOrderPeerFilter');
  var payEl = document.getElementById('siteOrderPayFilter');
  var searchEl = document.getElementById('siteOrderSearchInput');
  if (statusEl) statusEl.value = '';
  if (peerEl) peerEl.value = '';
  if (payEl) payEl.value = '';
  if (searchEl) searchEl.value = '';
  // 更新筛选下拉的标签
  updatePeerFilterLabel(tab);
}

function updatePeerFilterLabel(tab) {
  var label = document.querySelector('#siteOrderPeerFilter').previousElementSibling;
  if (label && label.tagName === 'SPAN') {
    label.textContent = tab === 'outgoing' ? '目的站' : '始发站';
  }
}

// 生成站点相关运单数据（优先读 waybillData 真实运单，无数据时用模拟数据）
function generateSiteOrderRows(site, type) {
  // ===== 优先渲染真实运单 =====
  var realRows = '';
  var hasReal = false;
  try {
    var wd = waybillData[site];
    if (wd && wd.length > 0) {
      hasReal = true;
      for (var ri = 0; ri < wd.length; ri++) {
        var o = wd[ri];
        // type 筛选：outgoing=本站发出(origin=site)，incoming=本站收入(dest=site)
        if (type === 'outgoing' && o.origin !== site) continue;
        if (type === 'incoming' && o.dest !== site) continue;

        var stLabel = o.status || '待装车';
        var stColor = stLabel === '待装车' ? '#f59e0b' : (stLabel === '已装车' ? '#2563eb' : (stLabel === '在途中' ? '#7c3aed' : (stLabel === '已到站' ? '#f59e0b' : '#16a34a')));
        var stBg = stLabel === '待装车' ? '#fffbeb' : (stLabel === '已装车' ? '#eff6ff' : (stLabel === '在途中' ? '#f5f3ff' : (stLabel === '已到站' ? '#fffbeb' : '#f0fdf4')));

        realRows += '<tr>' +
          '<td><span style="font-family:monospace;color:#2563eb;font-size:12px">' + (o.id||'-') + '</span></td>' +
          '<td style="font-size:12px;color:#888">' + (o.origin||'-') + '</td>' +
          '<td style="font-weight:500">' + (o.sender||'-') + '</td>' +
          '<td style="color:#888;font-size:12px">' + (o.senderPhone||'-') + '</td>' +
          '<td>' + (o.receiver||'-') + '</td>' +
          '<td style="color:#888;font-size:12px">' + (o.phone||'-') + '</td>' +
          '<td>' + (o.dest||'-') + '</td>' +
          '<td>' + (o.goods||'-') + '</td>' +
          '<td style="text-align:center">' + (o.qty||0) + '</td>' +
          '<td style="color:#d97706;font-weight:500">¥' + (o.freight||0) + '</td>' +
          '<td><span class="tag ' + (o.pay==='到付'?'tag-orange':(o.pay==='月结'?'tag-gray':'tag-blue')) + '">' + (o.pay||'预付') + '</span></td>' +
          '<td style="font-size:11px;color:#888;max-width:120px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap" title="' + (o.remark||'') + '">' + (o.remark||'-') + '</td>' +
          '<td style="font-size:12px;color:#888">' + (o.createdAt||'-') + '</td>' +
          '<td><span style="display:inline-block;padding:2px 8px;background:' + stBg + ';color:' + stColor + ';border-radius:10px;font-size:11px">' + stLabel + '</span>' + (o.type==='gb' ? ' <span style="display:inline-block;padding:1px 6px;background:#ede9fe;color:#7c3aed;border-radius:8px;font-size:10px;margin-left:4px">带货</span>' : '') + '</td>' +
          '<td>' +
            '<button class="btn-sm btn-sm-blue" onclick="alert(\'运单详情（' + (o.id||'') + '）\')">详情</button> ' +
            (stLabel === '待装车' ? '<button class="btn-sm btn-sm-green" onclick="alert(\'演示：确认发货\')">发货</button>' : '') +
          '</td>' +
        '</tr>';
      }
    }
  } catch(e) {}
  if (hasReal && realRows) return realRows;

  // ===== 无真实运单时，使用模拟数据（演示用）=====
  var peers = ['平邑站','蒙阴站','沂水站','莒南站','郯城站','临沭站','兰陵站','罗庄站'];
  var goods = ['家具','建材','食品','电器','服装','日用品','水果','蔬菜'];
  var statuses = [['待发货','tag-gray'],['在途中','tag-blue'],['已到站','tag-orange'],['已签收','tag-green']];
  var senders = ['张明','王强','陈伟','李芳','刘英','孙涛','周梅','赵磊','钱芳','吴刚','郑伟','冯娟','杨光','蒋国','沈建'];
  var receivers = ['李向东','赵海燕','孙国平','周丽华','王大勇','陈秀英','郑学军','吴德强','冯丽娟','杨光明','蒋国庆','沈建军','韩志远','唐文龙','曹明辉'];
  var payMethods = ['到付','预付','月结'];
  var remarks = ['易碎品小心轻放','','保质期注意','贵重物品','需签收确认','',''];
  var html = '';
  var n = 15;
  for (var i = 0; i < n; i++) {
    var s = statuses[Math.floor(Math.random()*statuses.length)];
    var sender = senders[i%senders.length];
    var receiver = receivers[i%receivers.length];
    var senderPhone = '137****' + String(1000+i).slice(-4);
    var receiverPhone = '139****' + String(2000+i).slice(-4);
    var peer = peers[i%peers.length];
    var origin = type === 'outgoing' ? site : peer;
    var dest = type === 'outgoing' ? peer : site;
    var goodsName = goods[i%goods.length];
    var qty = Math.floor(Math.random()*10)+1;
    var freight = Math.floor(Math.random()*280)+20;
    var pay = payMethods[i%payMethods.length];
    var remark = remarks[i%remarks.length];
    var dateStr = '2026-05-' + String((i%28)+1).padStart(2,'0') + ' ' + String((i%24)).padStart(2,'0') + ':' + String((i%60)).padStart(2,'0');
    html += '<tr>' +
      '<td><span style="font-family:monospace;color:#2563eb;font-size:12px">HT' + String(20260506000+i+1).slice(-6) + '</span></td>' +
      '<td style="font-size:12px;color:#888">' + origin + '</td>' +
      '<td style="font-weight:500">' + sender + '</td>' +
      '<td style="color:#888;font-size:12px">' + senderPhone + '</td>' +
      '<td>' + receiver + '</td>' +
      '<td style="color:#888;font-size:12px">' + receiverPhone + '</td>' +
      '<td>' + dest + '</td>' +
      '<td>' + goodsName + '</td>' +
      '<td style="text-align:center">' + qty + '</td>' +
      '<td style="color:#d97706;font-weight:500">¥' + freight + '</td>' +
      '<td><span class="tag ' + (pay==='到付'?'tag-orange':(pay==='月结'?'tag-gray':'tag-blue')) + '">' + pay + '</span></td>' +
      '<td style="font-size:11px;color:#888;max-width:120px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap" title="' + remark + '">' + (remark||'-') + '</td>' +
      '<td style="font-size:12px;color:#888">' + dateStr + '</td>' +
      '<td><span class="tag ' + s[1] + '">' + s[0] + '</span></td>' +
      '<td>' +
        '<button class="btn-sm btn-sm-blue" onclick="alert(\'运单详情（演示）\')">详情</button> ' +
        '<button class="btn-sm btn-sm-green" onclick="alert(\'运输轨迹（演示）\')">跟踪</button>' +
      '</td>' +
    '</tr>';
  }
  return html;
}

// 站点管理员运单筛选
function filterSiteOrders() {
  var statusEl = document.getElementById('siteOrderStatusFilter');
  var peerEl = document.getElementById('siteOrderPeerFilter');
  var payEl = document.getElementById('siteOrderPayFilter');
  var searchEl = document.getElementById('siteOrderSearchInput');
  var tbody = document.getElementById('siteOrdersTbody');
  if (!tbody) return;

  var statusVal = statusEl ? statusEl.value : '';
  var peerVal = peerEl ? peerEl.value : '';
  var payVal = payEl ? payEl.value : '';
  var searchVal = searchEl ? searchEl.value.toLowerCase().trim() : '';
  var tab = window._siteOrderTab || 'outgoing';
  // 发出运单：筛选目的站(col6)；收入运单：筛选始发站(col1)
  var peerColIdx = tab === 'outgoing' ? 6 : 1;

  var rows = tbody.querySelectorAll('tr');
  rows.forEach(function(row) {
    var cells = row.querySelectorAll('td');
    if (cells.length < 14) return;

    var colStatus = cells[13].textContent.trim();
    var colPeer = cells[peerColIdx].textContent.trim();
    var colPay = cells[10].textContent.trim();
    var colId = cells[0].textContent.toLowerCase();
    var colSender = cells[2].textContent.toLowerCase();
    var colReceiver = cells[4].textContent.toLowerCase();

    var matchStatus = !statusVal || colStatus === statusVal;
    var matchPeer = !peerVal || colPeer === peerVal;
    var matchPay = !payVal || colPay === payVal;
    var matchSearch = !searchVal || colId.indexOf(searchVal) !== -1 || colSender.indexOf(searchVal) !== -1 || colReceiver.indexOf(searchVal) !== -1;

    if (matchStatus && matchPeer && matchPay && matchSearch) {
      row.style.display = '';
    } else {
      row.style.display = 'none';
    }
  });
}

// 超级管理员 - 运单统计（无制单按钮）
function renderAllOrders() {
  return `
    <div class="panel">
      <div class="panel-header">
        <div class="panel-title">运单统计</div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
          <input id="orderSearchInput" class="form-input" style="width:160px" placeholder="搜索运单号/发货人/收货人..." oninput="filterOrders()">
          <span style="font-size:13px;color:#666">状态</span><select id="orderStatusFilter" class="form-select" style="width:90px" onchange="filterOrders()">
            <option value="">全部</option>
            <option>待发货</option>
            <option>在途中</option>
            <option>已到站</option>
            <option>已签收</option>
          </select>
          <span style="font-size:13px;color:#666">始发站</span><select id="orderOriginFilter" class="form-select" style="width:90px" onchange="filterOrders()">
            <option value="">全部</option>
            <option>费县站</option>
            <option>平邑站</option>
            <option>蒙阴站</option>
            <option>沂水站</option>
            <option>莒南站</option>
            <option>郯城站</option>
            <option>临沭站</option>
            <option>兰陵站</option>
            <option>罗庄站</option>
          </select>
          <span style="font-size:13px;color:#666">目的站</span><select id="orderDestFilter" class="form-select" style="width:90px" onchange="filterOrders()">
            <option value="">全部</option>
            <option>费县站</option>
            <option>平邑站</option>
            <option>蒙阴站</option>
            <option>沂水站</option>
            <option>莒南站</option>
            <option>郯城站</option>
            <option>临沭站</option>
            <option>兰陵站</option>
            <option>罗庄站</option>
          </select>
          <span style="font-size:13px;color:#666">付款</span><select id="orderPayFilter" class="form-select" style="width:90px" onchange="filterOrders()">
            <option value="">全部</option>
            <option>到付</option>
            <option>预付</option>
            <option>月结</option>
          </select>
        </div>
      </div>
      <div class="panel-body" style="padding:0;overflow-x:auto">
        <table class="data-table">
          <thead><tr>
            <th>运单号</th><th>始发站</th><th>发货方</th><th>发货电话</th><th>收货方</th><th>收货电话</th><th>目的站</th><th>货物</th><th style="text-align:center">件数</th><th>运费</th><th>付款方式</th><th>备注</th><th>制单时间</th><th>状态</th><th>操作</th>
          </tr></thead>
          <tbody id="ordersTbody">${generateOrderRows(20)}</tbody>
        </table>
      </div>
    </div>
  `;
}

// 运单筛选功能
function filterOrders() {
  var statusEl = document.getElementById('orderStatusFilter');
  var originEl = document.getElementById('orderOriginFilter');
  var destEl = document.getElementById('orderDestFilter');
  var payEl = document.getElementById('orderPayFilter');
  var searchEl = document.getElementById('orderSearchInput');
  var tbody = document.getElementById('ordersTbody');
  if (!tbody) return;

  var statusVal = statusEl ? statusEl.value : '';
  var originVal = originEl ? originEl.value : '';
  var destVal = destEl ? destEl.value : '';
  var payVal = payEl ? payEl.value : '';
  var searchVal = searchEl ? searchEl.value.toLowerCase().trim() : '';

  var rows = tbody.querySelectorAll('tr');
  var visibleCount = 0;
  rows.forEach(function(row) {
    var cells = row.querySelectorAll('td');
    if (cells.length < 14) return;

    // 列索引：0运单号 1始发站 2发货方 3发货电话 4收货方 5收货电话 6目的站 7货物 8件数 9运费 10付款方式 11备注 12制单时间 13状态
    var colStatus = cells[13].textContent.trim();
    var colOrigin = cells[1].textContent.trim();
    var colDest = cells[6].textContent.trim();
    var colPay = cells[10].textContent.trim();
    var colId = cells[0].textContent.toLowerCase();
    var colSender = cells[2].textContent.toLowerCase();
    var colReceiver = cells[4].textContent.toLowerCase();

    var matchStatus = !statusVal || colStatus === statusVal;
    var matchOrigin = !originVal || colOrigin === originVal;
    var matchDest = !destVal || colDest === destVal;
    var matchPay = !payVal || colPay === payVal;
    var matchSearch = !searchVal || colId.indexOf(searchVal) !== -1 || colSender.indexOf(searchVal) !== -1 || colReceiver.indexOf(searchVal) !== -1;

    if (matchStatus && matchOrigin && matchDest && matchPay && matchSearch) {
      row.style.display = '';
      visibleCount++;
    } else {
      row.style.display = 'none';
    }
  });
}

function renderStats() {
  return `
    <div class="stat-row">
      <div class="stat-card c-blue"><div class="label">本月运单</div><div class="value">1,842</div><div class="change up">↑ 15.3%</div></div>
      <div class="stat-card c-green"><div class="label">本月营收</div><div class="value">¥284,600</div><div class="change up">↑ 11.2%</div></div>
      <div class="stat-card c-orange"><div class="label">平均运费</div><div class="value">¥154.5</div><div class="change down">↓ 2.1%</div></div>
      <div class="stat-card c-purple"><div class="label">活跃用户</div><div class="value">1,203</div><div class="change up">↑ 8.7%</div></div>
    </div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:20px">
      <div class="panel">
        <div class="panel-header"><div class="panel-title">近7天每日运单量</div></div>
        <div class="panel-body">
          <div style="display:flex;align-items:flex-end;gap:8px;height:120px;padding-bottom:20px;position:relative">
            ${[98,112,134,118,148,122,139].map((v,i)=>`
              <div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:4px;height:100%;justify-content:flex-end">
                <span style="font-size:11px;color:#888">${v}</span>
                <div style="width:100%;background:#dbeafe;border-radius:3px 3px 0 0" title="${v}单"></div>
                <span style="font-size:10px;color:#aaa">${['周一','周二','周三','周四','周五','周六','周日'][i]}</span>
              </div>
            `).join('')}
          </div>
          <script>
            (function(){
              const bars = document.querySelectorAll('.panel-body > div > div > div > div:nth-child(2)');
              const vals = [98,112,134,118,148,122,139];
              const max = Math.max(...vals);
              bars.forEach((b,i) => { b.style.height = (vals[i]/max*80)+'%'; });
            })();
          <\/script>
        </div>
      </div>
      <div class="panel">
        <div class="panel-header"><div class="panel-title">各站点运单占比</div></div>
        <div class="panel-body">
          ${[
            {site:'费县站',pct:22,color:'#3b82f6'},
            {site:'平邑站',pct:19,color:'#22c55e'},
            {site:'蒙阴站',pct:15,color:'#f59e0b'},
            {site:'沂水站',pct:13,color:'#8b5cf6'},
            {site:'莒南站',pct:12,color:'#ec4899'},
            {site:'其他',pct:19,color:'#94a3b8'},
          ].map(r=>`
            <div style="margin-bottom:12px">
              <div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:4px">
                <span>${r.site}</span><span style="color:#888">${r.pct}%</span>
              </div>
              <div class="progress-bar"><div class="progress-fill" style="width:${r.pct}%;background:${r.color}"></div></div>
            </div>
          `).join('')}
        </div>
      </div>
    </div>
  `;
}

function renderFinance() {
  return `
    <div class="stat-row">
      <div class="stat-card c-green"><div class="label">本月总营收</div><div class="value">¥284,600</div><div class="change up">↑ 11.2%</div></div>
      <div class="stat-card c-orange"><div class="label">未结算承运费</div><div class="value">¥18,400</div><div class="change" style="color:#888">待支付司机</div></div>
      <div class="stat-card c-purple"><div class="label">积分抵扣合计</div><div class="value">¥3,240</div><div class="change" style="color:#888">本月</div></div>
      <div class="stat-card c-blue"><div class="label">余额消费合计</div><div class="value">¥8,760</div><div class="change" style="color:#888">本月</div></div>
    </div>
    <div class="panel">
      <div class="panel-header">
        <div class="panel-title">各站点财务对账</div>
        <div style="display:flex;gap:8px">
          <input class="form-input" type="month" value="2026-05" style="width:160px">
          <button class="btn btn-primary">导出对账单</button>
        </div>
      </div>
      <div class="panel-body" style="padding:0">
        <table class="data-table">
          <thead><tr>
            <th>站点</th><th>月运单量</th><th>月总运费</th><th>代收款</th><th>已结算</th><th>未结算</th><th>对账状态</th><th>操作</th>
          </tr></thead>
          <tbody>
            ${['费县站','平邑站','蒙阴站','沂水站','莒南站','郯城站'].map((s,i)=>{
              const total = (8000+i*1200);
              const settled = total - (i%2===0 ? (1000+i*200) : 0);
              const unsettled = total - settled;
              return `<tr>
                <td style="font-weight:500">${s}</td>
                <td>${200+i*30}单</td>
                <td style="color:#d97706">¥${total.toLocaleString()}</td>
                <td>¥${(total*0.3).toFixed(0)}</td>
                <td style="color:#16a34a">¥${settled.toLocaleString()}</td>
                <td style="color:${unsettled>0?'#dc2626':'#888'}">¥${unsettled.toLocaleString()}</td>
                <td><span class="tag ${unsettled>0?'tag-orange':'tag-green'}">${unsettled>0?'待对账':'已对账'}</span></td>
                <td>
                  ${unsettled>0?`<button class="btn-sm btn-sm-green">结算</button>`:''}
                  <button class="btn-sm btn-sm-blue">明细</button>
                </td>
              </tr>`;
            }).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function renderActivities() {
  return `
    <div class="tabs" style="flex-wrap:wrap;overflow-x:auto">
      <div class="tab active" onclick="switchActivityTab(this,'tab-checkin')">✅ 签到配置</div>
      <div class="tab" onclick="switchActivityTab(this,'tab-lottery')">🎰 抽奖配置</div>
      <div class="tab" onclick="switchActivityTab(this,'tab-recharge')">💳 充值配置</div>
      <div class="tab" onclick="switchActivityTab(this,'tab-decoration')">🛒 带货配置</div>
      <div class="tab" onclick="switchActivityTab(this,'tab-carousel')">📸 轮播配置</div>
    </div>
    <div id="tab-checkin" class="activity-panel">
      <div class="panel">
        <div class="panel-header"><div class="panel-title">每日签到规则</div></div>
        <div class="panel-body">
          <div class="form-group" style="margin-bottom:16px">
            <label class="form-label">每次签到积分(元)</label>
            <input class="form-input" type="number" value="0.5" style="width:100%">
          </div>
          <div class="form-group" style="margin-bottom:16px">
            <label class="form-label">中断后积分清零</label>
            <select class="form-select" style="width:100%">
              <option selected>是（未使用积分全部清零）</option>
              <option>否</option>
            </select>
          </div>
          <div class="form-group" style="margin-bottom:16px">
            <label class="form-label">积分+余额 最多抵扣运费比例</label>
            <input class="form-input" type="number" value="50" style="width:100%">
            <span style="font-size:12px;color:#888;margin-top:4px">% （其余必须微信支付）</span>
          </div>
          <button class="btn btn-primary">保存配置</button>
        </div>
      </div>
    </div>
    <div id="tab-lottery" class="activity-panel" style="display:none">
    <div class="panel">
      <div class="panel-header"><div class="panel-title">抽奖配置</div></div>
      <div class="panel-body">
        <div class="notice">抽奖规则：当日订单付款后，用户可参与抽奖，中奖后将当日运费自动充值到余额。</div>
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">中奖概率(%)</label>
            <input class="form-input" type="number" value="10" style="width:100%">
          </div>
          <div class="form-group">
            <label class="form-label">每日每用户最多抽奖次数</label>
            <input class="form-input" type="number" value="1" style="width:100%">
          </div>
          <div class="form-group">
            <label class="form-label">免运费中奖金额上限(元)</label>
            <input class="form-input" type="number" value="200" style="width:100%">
          </div>
        </div>
        <button class="btn btn-primary">保存配置</button>
      </div>
    </div>
    </div>
    <div id="tab-recharge" class="activity-panel" style="display:none">
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:20px">
      <div class="panel">
        <div class="panel-header"><div class="panel-title">💳 充值赠送比例配置</div></div>
        <div class="panel-body">
          <div class="notice" style="margin-bottom:16px">充值赠送比例由超级管理员统一配置，实时生效到所有站点小程序。用户充值时将看到赠送额度。</div>
          <div class="form-group" style="margin-bottom:16px">
            <label class="form-label">是否开启充值赠送</label>
            <select class="form-select" id="admin-recharge-enabled" style="width:100%">
              <option value="1" selected>开启（按比例赠送）</option>
              <option value="0">关闭（不赠送）</option>
            </select>
          </div>
          <div class="form-group" style="margin-bottom:16px">
            <label class="form-label">赠送比例（%）</label>
            <div style="display:flex;align-items:center;gap:8px">
              <input class="form-input" type="number" id="admin-recharge-rate" value="10" min="0" max="100" step="1" style="width:120px" oninput="updateRatePreview()">
              <span style="font-size:13px;color:#888">% &nbsp;—&nbsp; 充100元到账 <strong id="admin-rate-preview" style="color:#e8521a">110元</strong></span>
            </div>
            <div style="font-size:12px;color:#888;margin-top:6px">建议区间：5%～30%。超过50%需谨慎。</div>
          </div>
          <div class="form-group" style="margin-bottom:16px">
            <label class="form-label">快捷充值金额档位（逗号分隔）</label>
            <input class="form-input" type="text" id="admin-recharge-presets" value="30,50,100,200,500" style="width:100%">
            <div style="font-size:12px;color:#888;margin-top:4px">最多支持6个档位，单位：元</div>
          </div>
          <button class="btn btn-primary" onclick="saveRechargeConfig()">💾 保存充值配置</button>
          <span id="admin-recharge-save-tip" style="margin-left:12px;font-size:13px;color:#16a34a;display:none">✅ 已保存</span>
        </div>
      </div>
      <div class="panel">
        <div class="panel-header"><div class="panel-title">📊 充值统计（全平台）</div></div>
        <div class="panel-body">
          <div class="stat-row" style="margin-bottom:16px">
            <div class="stat-card c-orange" style="flex:1"><div class="label">今日充值笔数</div><div class="value" id="rch-today-count">24</div><div class="change up">↑ 6笔</div></div>
            <div class="stat-card c-green" style="flex:1"><div class="label">今日充值金额</div><div class="value" id="rch-today-amt">¥3,820</div><div class="change up">↑ ¥640</div></div>
          </div>
          <div class="stat-row">
            <div class="stat-card c-blue" style="flex:1"><div class="label">累计充值总额</div><div class="value">¥48,650</div></div>
            <div class="stat-card c-purple" style="flex:1"><div class="label">累计赠送金额</div><div class="value" id="rch-total-bonus">¥4,865</div><div class="change" style="color:#888">占10%</div></div>
          </div>
          <div style="margin-top:16px;border-top:1px solid #f0f0f0;padding-top:14px">
            <div style="font-size:13px;font-weight:500;color:#1a1a2e;margin-bottom:10px">各站充值排行（本月）</div>
            <table class="data-table">
              <thead><tr><th>站点</th><th>充值笔数</th><th>充值金额</th><th>赠送金额</th></tr></thead>
              <tbody>
                ${[
                  {s:'费县站',c:58,a:8240,b:824},
                  {s:'平邑站',c:42,a:6180,b:618},
                  {s:'蒙阴站',c:37,a:5430,b:543},
                  {s:'沂水站',c:31,a:4670,b:467},
                  {s:'莒南站',c:25,a:3580,b:358},
                  {s:'郯城站',c:21,a:2990,b:299},
                ].map(r=>`<tr>
                  <td style="font-weight:500">${r.s}</td>
                  <td>${r.c}笔</td>
                  <td style="color:#d97706;font-weight:500">¥${r.a.toLocaleString()}</td>
                  <td style="color:#16a34a">+¥${r.b}</td>
                </tr>`).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
    </div>
    <div id="tab-decoration" class="activity-panel" style="display:none">
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px">
        <!-- 1. 分类标签设置 -->
        <div class="panel">
          <div class="panel-header"><div class="panel-title">🏷️ 分类标签设置</div></div>
          <div class="panel-body">
            <div style="margin-bottom:12px">
              <label style="font-size:12px;color:#888;display:block;margin-bottom:4px">标签排序（↑↓调整顺序）</label>
              <div id="decoTagList" style="display:flex;flex-direction:column;gap:6px"></div>
              <div style="display:flex;gap:6px;margin-top:8px">
                <input class="form-input" id="decoNewTag" placeholder="新标签名" style="flex:1;font-size:12px;padding:6px 10px">
                <button class="btn btn-primary" onclick="addDecoTag()" style="font-size:12px;padding:6px 12px">+ 添加</button>
              </div>
            </div>
            <div style="margin-bottom:10px">
              <label style="font-size:12px;color:#888;display:block;margin-bottom:4px">选中标签颜色</label>
              <input type="color" id="decoTagActiveColor" value="#e8521a" onchange="autoSaveDeco()" style="width:40px;height:28px;border:none;cursor:pointer">
            </div>
            <div style="margin-bottom:10px">
              <label style="font-size:12px;color:#888;display:block;margin-bottom:4px">普通标签颜色</label>
              <input type="color" id="decoTagTextColor" value="#666666" onchange="autoSaveDeco()" style="width:40px;height:28px;border:none;cursor:pointer">
            </div>
            <div style="margin-bottom:10px">
              <label style="font-size:12px;color:#888;display:block;margin-bottom:4px">辅助标签（逗号分隔）</label>
              <input class="form-input" id="decoBadges" value="包邮,正品保障" onchange="autoSaveDeco()" style="font-size:12px;padding:6px 10px">
            </div>
            <div style="margin-bottom:10px">
              <label style="font-size:12px;color:#888;display:block;margin-bottom:4px">辅助标签颜色</label>
              <input type="color" id="decoBadgeColor" value="#16a34a" onchange="autoSaveDeco()" style="width:40px;height:28px;border:none;cursor:pointer">
            </div>
            <div style="font-size:11px;color:#aaa;margin-top:6px">这些设置将同步到小程序团购列表页筛选栏和商品详情页标签区。</div>
          </div>
        </div>

        <!-- 2. 商品详情样式 -->
        <div class="panel">
          <div class="panel-header"><div class="panel-title">📱 商品详情样式</div></div>
          <div class="panel-body">
            <div style="margin-bottom:8px">
              <label style="font-size:12px;color:#888;display:block;margin-bottom:4px">详情页区块标题（逗号分隔）</label>
              <input class="form-input" id="decoSectionTitles" value="选择规格,商品详情,购买须知" onchange="autoSaveDeco()" style="font-size:12px;padding:6px 10px">
            </div>
            <div style="margin-bottom:10px">
              <label style="font-size:12px;color:#888;display:block;margin-bottom:4px">详情页主题色</label>
              <input type="color" id="decoDetailTheme" value="#e8521a" onchange="autoSaveDeco()" style="width:40px;height:28px;border:none;cursor:pointer">
            </div>
            <div style="display:flex;flex-direction:column;gap:6px;margin-bottom:10px">
              <label style="font-size:12px;color:#888;font-weight:600">显示/隐藏区块</label>
              <label style="font-size:12px;display:flex;align-items:center;gap:6px;cursor:pointer"><input type="checkbox" id="decoShowInfo" checked onchange="autoSaveDeco()"> 商品信息区（名称/价格/标签）</label>
              <label style="font-size:12px;display:flex;align-items:center;gap:6px;cursor:pointer"><input type="checkbox" id="decoShowAddr" checked onchange="autoSaveDeco()"> 收货地址卡片</label>
              <label style="font-size:12px;display:flex;align-items:center;gap:6px;cursor:pointer"><input type="checkbox" id="decoShowSpec" checked onchange="autoSaveDeco()"> 选择规格区</label>
              <label style="font-size:12px;display:flex;align-items:center;gap:6px;cursor:pointer"><input type="checkbox" id="decoShowDetail" checked onchange="autoSaveDeco()"> 商品详情区</label>
              <label style="font-size:12px;display:flex;align-items:center;gap:6px;cursor:pointer"><input type="checkbox" id="decoShowNotes" checked onchange="autoSaveDeco()"> 购买须知</label>
            </div>
            <div style="font-size:11px;color:#aaa">修改后刷新小程序即可看到效果。</div>
          </div>
        </div>

        <!-- 3. 购买须知 -->
        <div class="panel">
          <div class="panel-header"><div class="panel-title">📋 购买须知编辑</div></div>
          <div class="panel-body">
            <textarea id="decoPurchaseNotes" onchange="autoSaveDeco()" style="width:100%;height:200px;border:1px solid #e2e8f0;border-radius:6px;padding:10px;font-size:12px;line-height:1.8;resize:vertical;font-family:inherit" placeholder="每行一条购买须知"></textarea>
            <div style="font-size:11px;color:#aaa;margin-top:6px">每行一条须知，小程序中自动编号。留空则不显示购买须知区块。</div>
          </div>
        </div>

        <!-- 4. 规格选择器 -->
        <div class="panel">
          <div class="panel-header"><div class="panel-title">🎛️ 规格选择器样式</div></div>
          <div class="panel-body">
            <div style="margin-bottom:10px">
              <label style="font-size:12px;color:#888;display:block;margin-bottom:4px">选中规格颜色</label>
              <input type="color" id="decoSpecActiveColor" value="#e8521a" onchange="autoSaveDeco()" style="width:40px;height:28px;border:none;cursor:pointer">
            </div>
            <div style="margin-bottom:10px">
              <label style="font-size:12px;color:#888;display:block;margin-bottom:4px">选中规格背景</label>
              <input type="color" id="decoSpecActiveBg" value="#fef3ee" onchange="autoSaveDeco()" style="width:40px;height:28px;border:none;cursor:pointer">
            </div>
            <div style="margin-bottom:10px">
              <label style="font-size:12px;color:#888;display:block;margin-bottom:4px">规格边框颜色</label>
              <input type="color" id="decoSpecBorder" value="#e2e8f0" onchange="autoSaveDeco()" style="width:40px;height:28px;border:none;cursor:pointer">
            </div>
            <div style="margin-bottom:10px">
              <label style="font-size:12px;color:#888;display:block;margin-bottom:4px">圆角大小</label>
              <select class="form-select" id="decoSpecRadius" onchange="autoSaveDeco()" style="font-size:12px;padding:4px 8px">
                <option value="4px">小 (4px)</option>
                <option value="6px" selected>中 (6px)</option>
                <option value="10px">大 (10px)</option>
                <option value="20px">圆角 (20px)</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      <!-- 操作按钮 -->
      <div style="margin-top:16px;display:flex;gap:10px;align-items:center">
        <button class="btn btn-primary" onclick="saveDecoConfig()" style="padding:8px 24px">💾 保存全部设置</button>
        <button class="btn" onclick="resetDecoConfig()" style="padding:8px 16px;background:#f5f5f5;color:#666">🔄 恢复默认</button>
        <span style="font-size:11px;color:#aaa">提示：修改颜色等设置后会实时预览，点击"保存全部设置"同步到小程序。</span>
      </div>
    </div>
    <div id="tab-carousel" class="activity-panel" style="display:none">
      <div class="panel">
        <div class="panel-header">
          <div class="panel-title">📸 首页轮播图管理</div>
          <div style="display:flex;align-items:center;gap:12px">
            <label style="font-size:12px;color:#888;display:flex;align-items:center;gap:4px">
              启用轮播 <input type="checkbox" id="carouselEnabled" onchange="autoSaveCarousel()" style="width:16px;height:16px;cursor:pointer">
            </label>
            <label style="font-size:12px;color:#888">间隔(秒)</label>
            <input type="number" id="carouselInterval" value="3" min="1" max="10" onchange="autoSaveCarousel()" style="width:50px;padding:4px 6px;border:1px solid #e2e8f0;border-radius:4px;font-size:12px;text-align:center">
          </div>
        </div>
        <div class="panel-body" style="padding:16px 20px">
          <div style="font-size:12px;color:#888;margin-bottom:12px">修改标题、副标题、背景色后自动预览，点击保存同步到小程序首页轮播图。</div>
          <div id="carouselSlidesList" style="display:flex;flex-direction:column;gap:12px"></div>
          <div style="margin-top:12px">
            <button class="btn" onclick="addCarouselSlide()" style="padding:6px 16px;font-size:13px;background:#f0fdf4;color:#16a34a;border:1px dashed #16a34a">+ 添加轮播</button>
          </div>
        </div>
      </div>
      <div style="margin-top:16px;display:flex;gap:10px;align-items:center">
        <button class="btn btn-primary" onclick="saveCarouselConfig()" style="padding:8px 24px">💾 保存轮播配置</button>
        <button class="btn" onclick="resetCarouselConfig()" style="padding:8px 16px;background:#f5f5f5;color:#666">🔄 恢复默认</button>
        <span id="carouselSaveTip" style="display:none;font-size:13px;color:#16a34a;font-weight:500">✅ 已保存</span>
      </div>
    </div>
  `;
}

// 超级管理员 — 带货管理
function renderGroupBuy() {
  // 动态统计
  reloadGbOrders();
  var pendingCount = 0;
  var todayCount = 0; var todayAmt = 0;
  var todayStr = new Date().getFullYear()+'-'+('0'+(new Date().getMonth()+1)).slice(-2)+'-'+('0'+new Date().getDate()).slice(-2);
  for (var i = 0; i < gbOrderData.length; i++) {
    if (gbOrderData[i].status === 'pending') pendingCount++;
    if (gbOrderData[i].orderTime && gbOrderData[i].orderTime.indexOf(todayStr) === 0) {
      todayCount++;
      todayAmt += gbOrderData[i].price * gbOrderData[i].qty;
    }
  }
  var products = getGbProducts();
  var activeProducts = products.filter(function(p) { return p.status !== 'offline'; }).length;
  var totalSold = products.reduce(function(s, p) { return s + (p.sold||0); }, 0);

  // 全量订单列表（超管查看所有订单）
  var allOrders = [];
  for (var si = 0; si < gbOrderData.length; si++) {
    allOrders.push(gbOrderData[si]);
  }
  // 按站点分组统计
  var stationSet = {};
  for (var oi = 0; oi < allOrders.length; oi++) {
    stationSet[allOrders[oi].userStation || '未知站点'] = true;
  }
  var pendingCount = 0;
  for (var pi = 0; pi < allOrders.length; pi++) {
    if (allOrders[pi].status === 'pending') pendingCount++;
  }

  // ===== 按"站点＋商品"自动合并待发货订单 =====
  var mergeMap = {};
  var pendingCount = 0;
  for (var oi = 0; oi < gbOrderData.length; oi++) {
    var od = gbOrderData[oi];
    if (od.status !== 'pending') continue;
    pendingCount++;
    var key = (od.userStation||'未知') + '|||' + (od.productId||od.name);
    if (!mergeMap[key]) {
      mergeMap[key] = {
        station: od.userStation || '未知',
        productId: od.productId || 0,
        name: od.name,
        spec: od.spec || '-',
        totalQty: 0,
        orderIds: []
      };
    }
    mergeMap[key].totalQty += od.qty;
    mergeMap[key].orderIds.push(od.id);
  }
  var mergeKeys = Object.keys(mergeMap);
  var mergeTableHtml = '';
  if (mergeKeys.length === 0) {
    mergeTableHtml = '<tr><td colspan="6" style="text-align:center;color:#aaa;padding:30px">暂无待装车订单</td></tr>';
  } else {
    for (var mk = 0; mk < mergeKeys.length; mk++) {
      var mg = mergeMap[mergeKeys[mk]];
      var btnDisabled = '';
      mergeTableHtml += '<tr>' +
        '<td><span class="tag tag-gray">' + mg.station + '</span></td>' +
        '<td>' + mg.name + '</td>' +
        '<td style="color:#888;font-size:12px">' + mg.spec + '</td>' +
        '<td style="text-align:center;font-size:16px;font-weight:600;color:#d97706">' + mg.totalQty + '</td>' +
        '<td style="font-size:12px;color:#888">' + mg.orderIds.length + ' 笔</td>' +
        '<td><button class="btn btn-sm btn-sm-blue" onclick="gbMergeLoad(\'' + mg.station.replace(/'/g,'\\\'') + '\',' + mg.productId + ',' + mg.totalQty + ')">🚚 装车</button></td>' +
        '</tr>';
    }
  }

  return `
    <div class="stat-row">
      <div class="stat-card c-blue"><div class="label">在售带货商品</div><div class="value">${activeProducts}</div><div class="change" style="color:#888">全部上线</div></div>
      <div class="stat-card c-green"><div class="label">今日带货订单</div><div class="value">${todayCount}</div><div class="change" style="color:#888">¥${todayAmt.toFixed(0)}</div></div>
      <div class="stat-card c-orange"><div class="label">待发货订单</div><div class="value">${pendingCount}</div><div class="change" style="color:#888">${Object.keys(stationSet).length}个站点</div></div>
      <div class="stat-card c-purple"><div class="label">累计购买人数</div><div class="value">${totalSold}</div><div class="change" style="color:#888">全平台</div></div>
    </div>
    <div class="panel">
      <div class="panel-header">
        <div class="panel-title">带货管理</div>
        <div style="display:flex;gap:8px">
          <select class="form-select gb-cat-filter" style="width:120px">
            <option>全部分类</option>
          </select>
          <select class="form-select" style="width:120px">
            <option>全部状态</option>
            <option>在售</option>
            <option>已下架</option>
          </select>
          <button class="btn btn-primary" onclick="openNewProduct()">+ 新建商品</button>
          <button class="btn btn-outline" onclick="openCategoryEditor()">分类编辑</button>
        </div>
      </div>
      <div class="panel-body" style="padding:0">
        <table class="data-table">
          <thead><tr><th>商品名称</th><th>分类</th><th>溯源价</th><th>原价</th><th>已售</th><th>操作</th><th>状态</th></tr></thead>
          <tbody id="adminGbTableBody">
          </tbody>
        </table>
      </div>
    </div>
    <div class="panel">
      <div class="panel-header">
        <div class="panel-title">📦 带货订单 — 全量订单</div>
        <div style="display:flex;gap:8px;align-items:center">
          <span style="font-size:12px;color:#888">按"站点＋商品"自动合并，点击"装车"生成运单</span>
          <button class="btn btn-outline" style="padding:4px 12px;font-size:12px" onclick="openGbOrderHistory()">📋 历史订单查询</button>
        </div>
      </div>
      <div class="panel-body" style="padding:0">
        <table class="data-table">
          <thead><tr><th>站点</th><th>商品</th><th>规格</th><th style="text-align:center">总数量</th><th>关联订单数</th><th>操作</th></tr></thead>
          <tbody id="gbMergeTableBody">${mergeTableHtml}</tbody>
        </table>
      </div>
    </div>
    <div style="background:#eff6ff;border:1px solid #bfdbfe;border-radius:10px;padding:12px 16px;font-size:13px;color:#1e40af;margin-top:8px">
      💡 <b>操作说明：</b>系统自动将同一站点、同一商品的待发货订单合并为一行。点击"装车"即生成运单并同步到对应站点管理员后台，站点管理员可查看并发货。
    </div>

    <!-- 历史订单查询弹窗 -->
    <div id="gbHistoryModal" style="display:none;position:fixed;top:0;left:0;right:0;bottom:0;background:rgba(0,0,0,0.45);z-index:9999;align-items:center;justify-content:center">
      <div style="background:#fff;border-radius:14px;width:92%;max-width:1000px;max-height:88vh;display:flex;flex-direction:column;box-shadow:0 8px 32px rgba(0,0,0,0.18)">
        <!-- 弹窗头部 -->
        <div style="padding:18px 24px 12px;border-bottom:1px solid #f0f0f0;display:flex;align-items:center;justify-content:space-between;flex-shrink:0">
          <span style="font-size:16px;font-weight:600;color:#1a1a2e">📋 历史带货订单查询</span>
          <button onclick="closeGbOrderHistory()" style="background:none;border:none;font-size:20px;cursor:pointer;color:#999;line-height:1">✕</button>
        </div>
        <!-- 搜索栏 -->
        <div style="padding:12px 24px;border-bottom:1px solid #f5f5f5;display:flex;gap:10px;flex-wrap:wrap;align-items:center;flex-shrink:0">
          <input id="gbHistorySearch" type="text" class="form-input" style="width:220px" placeholder="搜索订单号/用户/商品/规格/站点..." oninput="filterGbHistory()">
          <select id="gbHistoryStatus" class="form-select" style="width:110px" onchange="filterGbHistory()">
            <option value="">全部状态</option>
            <option value="pending">待发货</option>
            <option value="loaded">已装车</option>
            <option value="delivering">配送中</option>
            <option value="done">已完成</option>
          </select>
          <select id="gbHistoryStation" class="form-select" style="width:110px" onchange="filterGbHistory()">
            <option value="">全部站点</option>
          </select>
          <span id="gbHistoryCount" style="font-size:12px;color:#888;margin-left:4px"></span>
          <button onclick="resetGbHistoryFilter()" style="background:#f5f5f5;border:1px solid #e2e8f0;border-radius:6px;padding:4px 10px;font-size:12px;color:#666;cursor:pointer">重置</button>
        </div>
        <!-- 表格 -->
        <div style="overflow-y:auto;flex:1">
          <table class="data-table" style="min-width:800px">
            <thead><tr>
              <th>订单号</th><th>站点</th><th>用户</th><th>商品</th><th>规格</th>
              <th style="text-align:center">数量</th><th>金额</th><th>下单时间</th><th>运单号</th><th>状态</th>
            </tr></thead>
            <tbody id="gbHistoryTbody"></tbody>
          </table>
        </div>
      </div>
    </div>
  `;
}

// ===== 历史带货订单查询弹窗 =====
function openGbOrderHistory() {
  var modal = document.getElementById('gbHistoryModal');
  if (!modal) return;
  modal.style.display = 'flex';

  // 填充站点筛选下拉
  reloadGbOrders();
  var stationSet = {};
  for (var i = 0; i < gbOrderData.length; i++) {
    var st = gbOrderData[i].userStation || '未知站点';
    stationSet[st] = true;
  }
  var stSel = document.getElementById('gbHistoryStation');
  if (stSel) {
    stSel.innerHTML = '<option value="">全部站点</option>';
    Object.keys(stationSet).sort().forEach(function(s) {
      stSel.innerHTML += '<option value="' + s + '">' + s + '</option>';
    });
  }

  // 重置筛选
  var si = document.getElementById('gbHistorySearch'); if (si) si.value = '';
  var ss = document.getElementById('gbHistoryStatus'); if (ss) ss.value = '';
  if (stSel) stSel.value = '';

  renderGbHistoryTable(gbOrderData);
}

function closeGbOrderHistory() {
  var modal = document.getElementById('gbHistoryModal');
  if (modal) modal.style.display = 'none';
}

function filterGbHistory() {
  reloadGbOrders();
  var kw = (document.getElementById('gbHistorySearch') || {}).value || '';
  var statusVal = (document.getElementById('gbHistoryStatus') || {}).value || '';
  var stationVal = (document.getElementById('gbHistoryStation') || {}).value || '';

  var list = gbOrderData.filter(function(o) {
    if (statusVal && o.status !== statusVal) return false;
    if (stationVal && (o.userStation || '') !== stationVal) return false;
    if (kw) {
      var kl = kw.toLowerCase();
      var hay = [o.id, o.userName, o.userPhone, o.name, o.spec, o.userStation, o.shipNo].join(' ').toLowerCase();
      if (hay.indexOf(kl) === -1) return false;
    }
    return true;
  });
  renderGbHistoryTable(list);
}

function resetGbHistoryFilter() {
  var si = document.getElementById('gbHistorySearch'); if (si) si.value = '';
  var ss = document.getElementById('gbHistoryStatus'); if (ss) ss.value = '';
  var st = document.getElementById('gbHistoryStation'); if (st) st.value = '';
  reloadGbOrders();
  renderGbHistoryTable(gbOrderData);
}

function renderGbHistoryTable(list) {
  // 按下单时间倒序
  var sorted = list.slice().sort(function(a, b) {
    var ta = new Date((a.orderTime||'').replace(/\//g,'-')).getTime() || 0;
    var tb = new Date((b.orderTime||'').replace(/\//g,'-')).getTime() || 0;
    return tb - ta;
  });

  var statusMap = {
    pending: ['待发货', '#f59e0b', '#fffbeb'],
    loaded:  ['已装车', '#2563eb', '#eff6ff'],
    delivering: ['配送中', '#7c3aed', '#f5f3ff'],
    done:    ['已完成', '#16a34a', '#f0fdf4']
  };

  var html = '';
  for (var i = 0; i < sorted.length; i++) {
    var o = sorted[i];
    var sm = statusMap[o.status] || [o.status || '-', '#888', '#f5f5f5'];
    html += '<tr>' +
      '<td style="font-family:monospace;color:#2563eb;font-size:12px">' + (o.id||'-') + '</td>' +
      '<td><span class="tag tag-gray">' + (o.userStation||'-') + '</span></td>' +
      '<td>' + (o.userName||'-') + (o.userPhone ? '<br><span style="font-size:11px;color:#aaa">' + o.userPhone + '</span>' : '') + '</td>' +
      '<td style="font-weight:500">' + (o.name||'-') + '</td>' +
      '<td style="color:#888;font-size:12px">' + (o.spec||'-') + '</td>' +
      '<td style="text-align:center;font-weight:600;color:#d97706">' + (o.qty||0) + '</td>' +
      '<td style="color:#16a34a;font-weight:500">¥' + ((o.price||0) * (o.qty||0)).toFixed(2) + '</td>' +
      '<td style="font-size:12px;color:#888;white-space:nowrap">' + (o.orderTime||'-') + '</td>' +
      '<td style="font-family:monospace;font-size:12px;color:#7c3aed">' + (o.shipNo||'—') + '</td>' +
      '<td><span style="display:inline-block;padding:2px 8px;background:' + sm[2] + ';color:' + sm[1] + ';border-radius:10px;font-size:11px">' + sm[0] + '</span></td>' +
      '</tr>';
  }
  if (!html) html = '<tr><td colspan="10" style="text-align:center;color:#aaa;padding:30px">暂无订单数据</td></tr>';

  var tbody = document.getElementById('gbHistoryTbody');
  if (tbody) tbody.innerHTML = html;

  var countEl = document.getElementById('gbHistoryCount');
  if (countEl) countEl.textContent = '共 ' + sorted.length + ' 笔订单';
}

// ===== 带货订单自动合并装车 =====
function generateGbWaybillNo() {
  var now = new Date();
  var mm = ('0' + (now.getMonth() + 1)).slice(-2);
  var dd = ('0' + now.getDate()).slice(-2);
  var prefix = 'HT' + mm + dd;
  var maxSeq = 0;
  var stations = Object.keys(waybillData);
  for (var i = 0; i < stations.length; i++) {
    var orders = waybillData[stations[i]];
    for (var j = 0; j < orders.length; j++) {
      var id = orders[j].id || '';
      if (id.substring(0, 6) === prefix) {
        var seq = parseInt(id.substring(6), 10);
        if (!isNaN(seq) && seq > maxSeq) maxSeq = seq;
      }
    }
  }
  return prefix + ('00' + (maxSeq + 1)).slice(-3);
}

function gbMergeLoad(station, productId, totalQty) {
  // 自动查找同一站点+同一商品的 pending 订单
  var orderIds = [];
  for (var fi = 0; fi < gbOrderData.length; fi++) {
    var od = gbOrderData[fi];
    if (od.status === 'pending' && od.userStation === station && (od.productId||0) === productId) {
      orderIds.push(od.id);
    }
  }
  if (orderIds.length === 0) { alert('没有可装车的订单'); return; }

  var productName = '';
  var prods = getGbProducts();
  for (var pi = 0; pi < prods.length; pi++) {
    if (prods[pi].id === productId) { productName = prods[pi].name; break; }
  }
  if (!productName && gbOrderData.length > 0) {
    for (var ni = 0; ni < gbOrderData.length; ni++) {
      if (gbOrderData[ni].id === orderIds[0]) { productName = gbOrderData[ni].name; break; }
    }
  }

  var nowStr = new Date().getFullYear() + '-' + ('0'+(new Date().getMonth()+1)).slice(-2) + '-' + ('0'+new Date().getDate()).slice(-2) + ' ' +
    ('0'+new Date().getHours()).slice(-2) + ':' + ('0'+new Date().getMinutes()).slice(-2);

  // 确保 waybillData[station] 存在
  if (!waybillData[station]) waybillData[station] = [];

  var waybillNo = generateGbWaybillNo();
  waybillData[station].push({
    id: waybillNo,
    sender: '超级管理员',
    senderPhone: '-',
    receiver: station + '管理员',
    phone: '-',
    goods: productName + ' × ' + totalQty + '件',
    qty: totalQty,
    freight: 0,
    pay: '预付',
    origin: '总仓',
    dest: station,
    remark: '带货商品特运',
    createdAt: nowStr,
    status: '已装车',
    type: 'gb',
    gbOrders: orderIds
  });
  saveWaybillData();

  // 更新订单状态为 loaded
  try {
    var raw = localStorage.getItem('ht_gb_orders');
    if (raw) {
      var orders = JSON.parse(raw);
      for (var oi = 0; oi < orders.length; oi++) {
        for (var oj = 0; oj < orderIds.length; oj++) {
          if (orders[oi].id === orderIds[oj]) {
            orders[oi].status = 'loaded';
            orders[oi].shipTime = nowStr;
            orders[oi].shipNo = waybillNo;
            break;
          }
        }
      }
      localStorage.setItem('ht_gb_orders', JSON.stringify(orders));
      // 同步内存
      for (var gi = 0; gi < gbOrderData.length; gi++) {
        for (var gj = 0; gj < orderIds.length; gj++) {
          if (gbOrderData[gi].id === orderIds[gj]) {
            gbOrderData[gi].status = 'loaded';
            gbOrderData[gi].shipTime = nowStr;
            gbOrderData[gi].shipNo = waybillNo;
            break;
          }
        }
      }
    }
  } catch(e) {}

  alert('✅ 装车成功！\n\n站点：' + station + '\n商品：' + productName + '\n数量：' + totalQty + '件\n关联订单：' + orderIds.length + '笔\n运单号：' + waybillNo + '\n\n运单已同步到' + station + '管理员后台。');
  renderContent('groupbuy');
}
function updateGbOrderStatus(orderId, newStatus, shipTime, shipNo) {
  try {
    var raw = localStorage.getItem('ht_gb_orders');
    if (!raw) return;
    var orders = JSON.parse(raw);
    if (!Array.isArray(orders)) return;
    var changed = false;
    for (var i = 0; i < orders.length; i++) {
      if (orders[i].id === orderId) {
        orders[i].status = newStatus;
        orders[i].shipTime = shipTime;
        if (shipNo) orders[i].shipNo = shipNo;
        changed = true;
        break;
      }
    }
    if (changed) {
      localStorage.setItem('ht_gb_orders', JSON.stringify(orders));
    }
  } catch(e) {}
}

// 超级管理员 — 中奖管理
function renderWinners() {
  return `
    <div class="stat-row">
      <div class="stat-card c-blue"><div class="label">全平台累计中奖</div><div class="value">29</div><div class="change" style="color:#888">6个站点</div></div>
      <div class="stat-card c-green"><div class="label">累计免运费金额</div><div class="value">¥3,245</div><div class="change up">↑ 今日 ¥740</div></div>
      <div class="stat-card c-orange"><div class="label">今日中奖人次</div><div class="value">12</div><div class="change up">↑ 4人</div></div>
      <div class="stat-card c-purple"><div class="label">今日免运费金额</div><div class="value">¥740</div><div class="change up">↑ ¥180</div></div>
    </div>
    <div class="panel">
      <div class="panel-header">
        <div class="panel-title">各站点中奖统计</div>
        <button class="btn btn-primary">导出报表</button>
      </div>
      <div class="panel-body" style="padding:0">
        <table class="data-table">
          <thead><tr><th>站点</th><th>累计中奖人次</th><th>累计免运费金额</th><th>最高单笔</th><th>今日中奖</th><th>今日金额</th><th>操作</th></tr></thead>
          <tbody>
            ${[
              {station:'费县站',total:8,totalAmt:765,maxAmt:180,today:3,todayAmt:385},
              {station:'平邑站',total:5,totalAmt:530,maxAmt:180,today:2,todayAmt:155},
              {station:'蒙阴站',total:4,totalAmt:340,maxAmt:150,today:2,todayAmt:195},
              {station:'沂水站',total:5,totalAmt:575,maxAmt:180,today:2,todayAmt:300},
              {station:'莒南站',total:3,totalAmt:265,maxAmt:120,today:1,todayAmt:85},
              {station:'郯城站',total:4,totalAmt:470,maxAmt:180,today:2,todayAmt:225},
            ].map(s=>`<tr>
              <td style="font-weight:500">${s.station}</td>
              <td>${s.total}人</td>
              <td style="color:#d97706;font-weight:500">¥${s.totalAmt}</td>
              <td style="color:#dc2626">¥${s.maxAmt}</td>
              <td><span class="tag ${s.today>0?'tag-green':'tag-gray'}">${s.today}人</span></td>
              <td style="color:#16a34a">¥${s.todayAmt}</td>
              <td><button class="btn-sm btn-sm-blue" onclick="viewStationWinners('${s.station}')">查看明细</button></td>
            </tr>`).join('')}
          </tbody>
        </table>
      </div>
    </div>
    <div class="panel" id="stationWinnerDetail" style="display:none">
      <div class="panel-header">
        <div class="panel-title" id="swdTitle">站点中奖明细</div>
        <button class="btn" onclick="document.getElementById('stationWinnerDetail').style.display='none'">收起</button>
      </div>
      <div class="panel-body" style="padding:0">
        <table class="data-table">
          <thead><tr><th>排名</th><th>用户名</th><th>中奖金额</th><th>中奖时间</th></tr></thead>
          <tbody id="swdBody"></tbody>
        </table>
      </div>
    </div>
  `;
}

// 超级管理员 — 各站点签到统计
function renderCheckinStats() {
  return `
    <div class="stat-row">
      <div class="stat-card c-blue"><div class="label">全平台今日签到</div><div class="value">204</div><div class="change" style="color:#888">6个站点</div></div>
      <div class="stat-card c-green"><div class="label">全平台累计签到</div><div class="value">8,432</div><div class="change up">↑ 今日 204次</div></div>
      <div class="stat-card c-orange"><div class="label">今日发放积分</div><div class="value">¥102.00</div><div class="change up">↑ ¥12.50</div></div>
      <div class="stat-card c-purple"><div class="label">最长连续签到</div><div class="value">15天</div><div class="change" style="color:#888">张*明·费县站</div></div>
    </div>
    <div class="panel">
      <div class="panel-header">
        <div class="panel-title">各站点签到概况</div>
        <div style="display:flex;gap:8px">
          <select class="form-select" style="width:120px">
            <option>全部站点</option>
            <option>费县站</option>
            <option>平邑站</option>
            <option>蒙阴站</option>
            <option>沂水站</option>
            <option>莒南站</option>
            <option>郯城站</option>
          </select>
          <input class="form-input" type="date" style="width:140px">
          <span style="line-height:32px;color:#888">至</span>
          <input class="form-input" type="date" style="width:140px">
          <button class="btn btn-primary">查询</button>
          <button class="btn">导出报表</button>
        </div>
      </div>
      <div class="panel-body" style="padding:0">
        <table class="data-table">
          <thead><tr><th>站点</th><th>今日签到</th><th>今日新增签到</th><th>累计签到人次</th><th>最长连续签到</th><th>今日发放积分</th><th>操作</th></tr></thead>
          <tbody>
            ${[
              {station:'费县站',today:47,newUser:5,total:1456,max:15,pts:'¥23.50'},
              {station:'平邑站',today:38,newUser:3,total:1238,max:12,pts:'¥19.00'},
              {station:'蒙阴站',today:33,newUser:2,total:1089,max:11,pts:'¥16.50'},
              {station:'沂水站',today:35,newUser:4,total:1320,max:13,pts:'¥17.50'},
              {station:'莒南站',today:26,newUser:1,total:1145,max:10,pts:'¥13.00'},
              {station:'郯城站',today:25,newUser:2,total:1184,max:14,pts:'¥12.50'},
            ].map(s=>`<tr>
              <td style="font-weight:500">${s.station}</td>
              <td><span class="tag tag-blue">${s.today}人</span></td>
              <td style="color:#16a34a">+${s.newUser}人</td>
              <td>${s.total}次</td>
              <td>${s.max}天</td>
              <td style="color:#d97706;font-weight:500">${s.pts}</td>
              <td><button class="btn-sm btn-sm-blue" onclick="viewStationCheckin('${s.station}')">查看明细</button></td>
            </tr>`).join('')}
          </tbody>
        </table>
      </div>
    </div>
    <div class="panel" id="stationCheckinDetail" style="display:none">
      <div class="panel-header">
        <div class="panel-title" id="scdTitle">站点签到明细</div>
        <button class="btn" onclick="document.getElementById('stationCheckinDetail').style.display='none'">收起</button>
      </div>
      <div class="panel-body" style="padding:0">
        <table class="data-table">
          <thead><tr><th>日期</th><th>签到人数</th><th>新增签到</th><th>最长连续</th><th>发放积分</th></tr></thead>
          <tbody id="scdBody"></tbody>
        </table>
      </div>
    </div>
  `;
}

// 查看站点签到明细
function viewStationCheckin(station) {
  var panel = document.getElementById('stationCheckinDetail');
  var title = document.getElementById('scdTitle');
  var body = document.getElementById('scdBody');
  title.textContent = station + ' · 签到明细';
  var detailData = [
    {date:'2026-05-06',count:47,newU:5,max:15,pts:'¥23.50'},
    {date:'2026-05-05',count:43,newU:3,max:12,pts:'¥21.50'},
    {date:'2026-05-04',count:38,newU:2,max:11,pts:'¥19.00'},
    {date:'2026-05-03',count:41,newU:4,max:10,pts:'¥20.50'},
    {date:'2026-05-02',count:35,newU:1,max:9,pts:'¥17.50'},
    {date:'2026-05-01',count:42,newU:6,max:8,pts:'¥21.00'},
    {date:'2026-04-30',count:39,newU:3,max:7,pts:'¥19.50'},
  ];
  body.innerHTML = detailData.map(function(r) {
    return '<tr>' +
      '<td style="font-family:monospace;font-size:13px">' + r.date + '</td>' +
      '<td style="font-weight:500">' + r.count + '人</td>' +
      '<td style="color:#16a34a">+' + r.newU + '人</td>' +
      '<td>' + r.max + '天</td>' +
      '<td style="color:#d97706">' + r.pts + '</td>' +
    '</tr>';
  }).join('');
  panel.style.display = 'block';
}

// 站点管理员 — 每日签到配置
function renderSiteCheckin() {
  return `
    <div class="panel">
      <div class="panel-header"><div class="panel-title">每日签到规则</div></div>
      <div class="panel-body">
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">每次签到积分(元)</label>
            <input class="form-input" type="number" value="0.5" style="width:100%">
          </div>
          <div class="form-group">
            <label class="form-label">中断后积分清零</label>
            <select class="form-select" style="width:100%">
              <option selected>是（未使用积分全部清零）</option>
              <option>否</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">积分+余额 最多抵扣运费比例(%)</label>
            <input class="form-input" type="number" value="50" style="width:100%">
            <span style="font-size:12px;color:#888;margin-top:4px">其余必须微信支付</span>
          </div>
        </div>
        <button class="btn btn-primary">保存配置</button>
      </div>
    </div>
    <div class="panel">
      <div class="panel-header"><div class="panel-title">本站签到概况</div></div>
      <div class="panel-body" style="padding:0">
        <table class="data-table">
          <thead><tr><th>日期</th><th>签到人数</th><th>连续签到最多</th><th>发放积分合计</th></tr></thead>
          <tbody>
            ${[
              {date:'2026-05-06',count:47,max:12,pts:'¥23.50'},
              {date:'2026-05-05',count:43,max:11,pts:'¥21.50'},
              {date:'2026-05-04',count:38,max:10,pts:'¥19.00'},
              {date:'2026-05-03',count:41,max:9,pts:'¥20.50'},
              {date:'2026-05-02',count:35,max:8,pts:'¥17.50'},
            ].map(r=>`<tr>
              <td style="font-family:monospace;font-size:13px">${r.date}</td>
              <td style="font-weight:500">${r.count}人</td>
              <td>${r.max}天</td>
              <td style="color:#d97706">${r.pts}</td>
            </tr>`).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

// 站点管理员 — 每日抽奖配置
function renderSiteLottery() {
  return `
    <div class="panel">
      <div class="panel-header"><div class="panel-title">每日抽奖规则</div></div>
      <div class="panel-body">
        <div class="notice">抽奖规则：当日订单付款后，用户可参与抽奖，中奖后将当日运费自动充值到余额。</div>
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">中奖概率(%)</label>
            <input class="form-input" type="number" value="10" style="width:100%">
          </div>
          <div class="form-group">
            <label class="form-label">每日每用户最多抽奖次数</label>
            <input class="form-input" type="number" value="1" style="width:100%">
          </div>
          <div class="form-group">
            <label class="form-label">免运费中奖金额上限(元)</label>
            <input class="form-input" type="number" value="200" style="width:100%">
          </div>
        </div>
        <button class="btn btn-primary">保存配置</button>
      </div>
    </div>
    <div class="panel">
      <div class="panel-header"><div class="panel-title">本站中奖记录</div></div>
      <div class="panel-body" style="padding:0">
        <table class="data-table">
          <thead><tr><th>用户</th><th>中奖金额</th><th>对应运费</th><th>中奖时间</th></tr></thead>
          <tbody>
            ${[
              {name:'张*明',prize:180,freight:180,time:'2026-05-06 18:42'},
              {name:'王*强',prize:120,freight:120,time:'2026-05-06 14:08'},
              {name:'陈*伟',prize:85,freight:95,time:'2026-05-06 09:51'},
              {name:'刘*英',prize:45,freight:68,time:'2026-05-05 17:33'},
              {name:'孙*涛',prize:60,freight:60,time:'2026-05-05 11:20'},
              {name:'周*梅',prize:30,freight:45,time:'2026-05-04 16:45'},
            ].map(w=>`<tr>
              <td style="font-weight:500">${w.name}</td>
              <td style="color:#d97706;font-weight:500">¥${w.prize}</td>
              <td style="color:#888">¥${w.freight}</td>
              <td style="font-family:monospace;font-size:12px;color:#888">${w.time}</td>
            </tr>`).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function renderSettings() {
  return `
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:20px">
      <div class="panel">
        <div class="panel-header"><div class="panel-title">系统基本信息</div></div>
        <div class="panel-body">
          <div class="form-group" style="margin-bottom:16px">
            <label class="form-label">系统名称</label>
            <input class="form-input" value="亨通专线物流系统" style="width:100%">
          </div>
          <div class="form-group" style="margin-bottom:16px">
            <label class="form-label">主营路线</label>
            <input class="form-input" value="临沂 → 山东各县域" style="width:100%">
          </div>
          <div class="form-group" style="margin-bottom:16px">
            <label class="form-label">联系电话</label>
            <input class="form-input" value="0539-XXXXXXXX" style="width:100%">
          </div>
          <div class="form-group" style="margin-bottom:16px">
            <label class="form-label">微信支付商户ID</label>
            <input class="form-input" placeholder="请填写微信商户ID" style="width:100%">
          </div>
          <button class="btn btn-primary">保存设置</button>
        </div>
      </div>
      <div class="panel">
        <div class="panel-header"><div class="panel-title">默认运费规则</div></div>
        <div class="panel-body">
          <div class="form-group" style="margin-bottom:16px">
            <label class="form-label">首重计费(元/kg)</label>
            <input class="form-input" type="number" value="5.0" style="width:100%">
          </div>
          <div class="form-group" style="margin-bottom:16px">
            <label class="form-label">续重计费(元/kg)</label>
            <input class="form-input" type="number" value="2.0" style="width:100%">
          </div>
          <div class="form-group" style="margin-bottom:16px">
            <label class="form-label">体积重换算系数</label>
            <input class="form-input" type="number" value="6000" style="width:100%">
          </div>
          <div class="form-group" style="margin-bottom:16px">
            <label class="form-label">最低运费(元)</label>
            <input class="form-input" type="number" value="15" style="width:100%">
          </div>
          <button class="btn btn-primary">保存规则</button>
        </div>
      </div>
    </div>
  `;
}

function renderLogs() {
  return `
    <div class="panel">
      <div class="panel-header"><div class="panel-title">操作日志</div></div>
      <div class="panel-body" style="padding:0">
        <table class="data-table">
          <thead><tr><th>时间</th><th>操作人</th><th>角色</th><th>操作内容</th><th>IP</th></tr></thead>
          <tbody>
            ${[
              {time:'19:05:22',user:'超级管理员',role:'超管',op:'审核通过司机：赵晓东',ip:'192.168.1.1'},
              {time:'18:48:11',user:'费县站管理员',role:'站点',op:'新建运单 HT000148',ip:'192.168.1.22'},
              {time:'18:32:05',user:'超级管理员',role:'超管',op:'修改签到积分规则',ip:'192.168.1.1'},
              {time:'18:20:33',user:'超级管理员',role:'超管',op:'新增溯源商品：兰陵美酒·兰陵王',ip:'192.168.1.1'},
              {time:'17:55:43',user:'平邑站管理员',role:'站点',op:'派车：王大庆 鲁Q12345',ip:'192.168.1.33'},
              {time:'17:40:18',user:'费县站管理员',role:'站点',op:'溯源发货：张明 日照绿茶×2',ip:'192.168.1.22'},
              {time:'17:12:30',user:'超级管理员',role:'超管',op:'查看费县站中奖明细',ip:'192.168.1.1'},
              {time:'16:44:22',user:'蒙阴站管理员',role:'站点',op:'财务结算 ¥3,200',ip:'192.168.1.44'},
              {time:'16:10:05',user:'超级管理员',role:'超管',op:'修改溯源商品价格：蒙山蜂蜜 ¥58→¥55',ip:'192.168.1.1'},
              {time:'15:38:50',user:'沂水站管理员',role:'站点',op:'带货订单发货：孙涛 花生油×1',ip:'192.168.1.55'},
            ].map(l=>`<tr>
              <td style="font-family:monospace;color:#888;font-size:12px">2026-05-06 ${l.time}</td>
              <td style="font-weight:500">${l.user}</td>
              <td><span class="tag ${l.role==='超管'?'tag-blue':'tag-green'}">${l.role}</span></td>
              <td>${l.op}</td>
              <td style="color:#aaa;font-size:12px">${l.ip}</td>
            </tr>`).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function renderSiteDashboard() {
  return `
    <div class="stat-row">
      <div class="stat-card c-blue"><div class="label">今日收货</div><div class="value">32</div><div class="change up">↑ 4单</div></div>
      <div class="stat-card c-green"><div class="label">今日到货</div><div class="value">28</div><div class="change up">↑ 3单</div></div>
      <div class="stat-card c-orange"><div class="label">待派送</div><div class="value">12</div><div class="change" style="color:#888">待取件</div></div>
      <div class="stat-card c-purple"><div class="label">本月营收</div><div class="value">¥9,200</div><div class="change up">↑ 12%</div></div>
    </div>
    <div class="panel">
      <div class="panel-header"><div class="panel-title">本站待处理事项</div></div>
      <div class="panel-body">
        <div style="display:flex;flex-direction:column;gap:10px">
          <div style="display:flex;justify-content:space-between;align-items:center;padding:8px;background:#fef2f2;border-radius:6px">
            <span style="font-size:13px;color:#dc2626">待发货运单</span><span class="tag tag-red">5单</span>
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center;padding:8px;background:#fffbeb;border-radius:6px">
            <span style="font-size:13px;color:#d97706">待签收运单</span><span class="tag tag-orange">8单</span>
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center;padding:8px;background:#eff6ff;border-radius:6px">
            <span style="font-size:13px;color:#2563eb">待派送包裹</span><span class="tag tag-blue">12件</span>
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center;padding:8px;background:#f5f3ff;border-radius:6px">
            <span style="font-size:13px;color:#7c3aed">带货商品待发</span><span class="tag tag-purple">3单</span>
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderReceive() {
  return `
    <div class="panel">
      <div class="panel-header"><div class="panel-title">收货制单</div></div>
      <div class="panel-body">
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">发货方姓名 *</label>
            <input class="form-input" placeholder="请输入">
          </div>
          <div class="form-group">
            <label class="form-label">发货方手机 *</label>
            <input class="form-input" placeholder="手机号码">
          </div>
          <div class="form-group">
            <label class="form-label">始发地点</label>
            <input class="form-input" value="费县站" readonly>
          </div>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">收货方姓名 *</label>
            <input class="form-input" placeholder="请输入">
          </div>
          <div class="form-group">
            <label class="form-label">收货方手机 *</label>
            <input class="form-input" placeholder="手机号码">
          </div>
          <div class="form-group">
            <label class="form-label">目的站点 *</label>
            <select class="form-select">
              <option>平邑站</option>
              <option>蒙阴站</option>
              <option>沂水站</option>
              <option>莒南站</option>
              <option>郯城站</option>
              <option>临沭站</option>
              <option>兰陵站</option>
              <option>罗庄站</option>
            </select>
          </div>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">货物名称 *</label>
            <input class="form-input" placeholder="品类描述">
          </div>
          <div class="form-group">
            <label class="form-label">件数 *</label>
            <input class="form-input" type="number" placeholder="0">
          </div>
          <div class="form-group">
            <label class="form-label">运费(元) *</label>
            <input class="form-input" type="number" placeholder="0.00" style="border-color:#3b82f6">
          </div>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">付款方式</label>
            <select class="form-select">
              <option>到付</option><option>预付</option><option>月结</option>
            </select>
          </div>
        </div>
        <div class="form-group" style="margin-bottom:20px">
          <label class="form-label">备注</label>
          <input class="form-input" placeholder="易碎/贵重等特殊说明">
        </div>
        <div style="display:flex;gap:12px">
          <button class="btn btn-primary" style="padding:10px 28px">确认制单并打印</button>
          <button class="btn" style="padding:10px 28px">仅保存</button>
        </div>
      </div>
    </div>
  `;
}

// 制随车单页面数据
function getDefaultWaybillData() {
  return {
    '平邑站': [
      {id:'HT060701',sender:'张明',senderPhone:'13700137001',receiver:'李向东',phone:'139****2001',goods:'家具 × 3件',qty:3,freight:86,pay:'到付',origin:'费县站',dest:'平邑站',remark:'易碎品小心轻放',createdAt:'2026-05-07 09:30',status:'待装车'},
      {id:'HT060702',sender:'王强',senderPhone:'13900139003',receiver:'赵海燕',phone:'139****2002',goods:'建材 × 2件',qty:2,freight:52,pay:'到付',origin:'费县站',dest:'平邑站',remark:'',createdAt:'2026-05-07 10:15',status:'待装车'},
      {id:'HT060703',sender:'陈伟',senderPhone:'138****0010',receiver:'孙国平',phone:'139****2003',goods:'食品 × 5件',qty:5,freight:47,pay:'预付',origin:'费县站',dest:'平邑站',remark:'保质期注意',createdAt:'2026-05-07 11:00',status:'待装车'},
      {id:'HT060705',sender:'刘英',senderPhone:'135****0050',receiver:'周丽华',phone:'139****2005',goods:'服装 × 2件',qty:2,freight:35,pay:'到付',origin:'费县站',dest:'平邑站',remark:'',createdAt:'2026-05-07 14:20',status:'待装车'},
    ],
    '蒙阴站': [
      {id:'HT060706',sender:'孙涛',senderPhone:'139****0020',receiver:'王大勇',phone:'139****3001',goods:'电器 × 1件',qty:1,freight:128,pay:'预付',origin:'费县站',dest:'蒙阴站',remark:'贵重物品',createdAt:'2026-05-07 09:00',status:'待装车'},
      {id:'HT060707',sender:'周梅',senderPhone:'137****0030',receiver:'陈秀英',phone:'139****3002',goods:'日用品 × 4件',qty:4,freight:23,pay:'到付',origin:'费县站',dest:'蒙阴站',remark:'',createdAt:'2026-05-07 10:30',status:'待装车'},
      {id:'HT060709',sender:'赵磊',senderPhone:'136****0040',receiver:'郑学军',phone:'139****3004',goods:'建材 × 1件',qty:1,freight:95,pay:'到付',origin:'费县站',dest:'蒙阴站',remark:'',createdAt:'2026-05-07 11:45',status:'待装车'},
    ],
    '沂水站': [
      {id:'HT060710',sender:'钱芳',senderPhone:'138****0050',receiver:'吴德强',phone:'139****4001',goods:'家具 × 2件',qty:2,freight:76,pay:'预付',origin:'费县站',dest:'沂水站',remark:'',createdAt:'2026-05-06 09:00',status:'待装车'},
      {id:'HT060711',sender:'吴刚',senderPhone:'139****0060',receiver:'冯丽娟',phone:'139****4002',goods:'食品 × 3件',qty:3,freight:41,pay:'到付',origin:'费县站',dest:'沂水站',remark:'',createdAt:'2026-05-06 10:20',status:'待装车'},
      {id:'HT060712',sender:'郑伟',senderPhone:'135****0070',receiver:'杨光明',phone:'139****4003',goods:'电器 × 1件',qty:1,freight:110,pay:'预付',origin:'费县站',dest:'沂水站',remark:'需签收确认',createdAt:'2026-05-06 11:00',status:'待装车'},
      {id:'HT060714',sender:'冯娟',senderPhone:'136****0080',receiver:'蒋国庆',phone:'139****4005',goods:'服装 × 3件',qty:3,freight:38,pay:'到付',origin:'费县站',dest:'沂水站',remark:'',createdAt:'2026-05-06 14:30',status:'待装车'},
    ],
    '莒南站': [
      {id:'HT060715',sender:'杨光',senderPhone:'138****0090',receiver:'沈建军',phone:'139****5001',goods:'建材 × 2件',qty:2,freight:68,pay:'到付',origin:'费县站',dest:'莒南站',remark:'',createdAt:'2026-05-06 09:30',status:'待装车'},
      {id:'HT060716',sender:'蒋国',senderPhone:'137****0100',receiver:'韩志远',phone:'139****5002',goods:'日用品 × 6件',qty:6,freight:29,pay:'预付',origin:'费县站',dest:'莒南站',remark:'',createdAt:'2026-05-06 10:00',status:'待装车'},
    ],
    '郯城站': [
      {id:'HT060717',sender:'沈建',senderPhone:'135****0110',receiver:'唐文龙',phone:'139****6001',goods:'家具 × 1件',qty:1,freight:92,pay:'预付',origin:'费县站',dest:'郯城站',remark:'易碎',createdAt:'2026-05-05 09:00',status:'待装车'},
      {id:'HT060718',sender:'韩志',senderPhone:'136****0120',receiver:'曹明辉',phone:'139****6002',goods:'食品 × 4件',qty:4,freight:53,pay:'到付',origin:'费县站',dest:'郯城站',remark:'',createdAt:'2026-05-05 10:30',status:'待装车'},
      {id:'HT060719',sender:'唐文',senderPhone:'138****0130',receiver:'魏大鹏',phone:'139****6003',goods:'电器 × 2件',qty:2,freight:145,pay:'预付',origin:'费县站',dest:'郯城站',remark:'贵重',createdAt:'2026-05-05 11:15',status:'待装车'},
    ],
  };
}

function loadWaybillData() {
  try {
    var raw = localStorage.getItem('ht_waybill_data');
    if (raw) {
      var data = JSON.parse(raw);
      if (typeof data === 'object' && data !== null) return data;
    }
  } catch(e) {}
  var defaults = getDefaultWaybillData();
  try { localStorage.setItem('ht_waybill_data', JSON.stringify(defaults)); } catch(e) {}
  return defaults;
}

function saveWaybillData() {
  try { localStorage.setItem('ht_waybill_data', JSON.stringify(waybillData)); } catch(e) {}
}

var waybillData = loadWaybillData();

function renderMakeWaybill() {
  var stations = Object.keys(waybillData);
  var totalOrders = 0, totalQty = 0, totalFreight = 0;
  stations.forEach(function(st) {
    waybillData[st].forEach(function(o) {
      totalOrders++; totalQty += o.qty; totalFreight += o.freight;
    });
  });

  var cardsHtml = stations.map(function(st, si) {
    var orders = waybillData[st];
    var stQty = 0, stFreight = 0;
    orders.forEach(function(o) { stQty += o.qty; stFreight += o.freight; });
    var rowsHtml = orders.map(function(o, oi) {
      var stColor = o.status === '待装车' ? '#f59e0b' : (o.status === '已装车' ? '#2563eb' : '#16a34a');
      var stBg = o.status === '待装车' ? '#fffbeb' : (o.status === '已装车' ? '#eff6ff' : '#f0fdf4');
      return '<tr>' +
        '<td style="font-family:monospace;color:#2563eb;font-size:12px">' + o.id + '</td>' +
        '<td style="font-weight:500">' + (o.sender||'-') + '</td>' +
        '<td style="color:#888;font-size:12px">' + (o.senderPhone||'-') + '</td>' +
        '<td>' + o.receiver + '</td>' +
        '<td style="color:#888;font-size:12px">' + o.phone + '</td>' +
        '<td>' + o.goods + '</td>' +
        '<td style="text-align:center">' + o.qty + '</td>' +
        '<td style="color:#d97706;font-weight:500">¥' + o.freight + '</td>' +
        '<td><span class="tag ' + (o.pay==='到付'?'tag-orange':(o.pay==='月结'?'tag-gray':'tag-blue')) + '">' + o.pay + '</span></td>' +
        '<td style="font-size:11px;color:#888;max-width:120px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap" title="' + (o.remark||'') + '">' + (o.remark||'-') + '</td>' +
        '<td style="font-size:12px;color:#888">' + (o.createdAt||'-') + '</td>' +
        '<td><span style="display:inline-block;padding:2px 8px;background:' + stBg + ';color:' + stColor + ';border-radius:10px;font-size:11px">' + (o.status||'待装车') + '</span>' + (o.type==='gb' ? ' <span style="display:inline-block;padding:1px 6px;background:#ede9fe;color:#7c3aed;border-radius:8px;font-size:10px;margin-left:4px">带货</span>' : '') + '</td>' +
      '</tr>';
    }).join('');

    return '<div class="panel" style="margin-bottom:16px" data-station="' + st + '">' +
      '<div class="panel-header" style="display:flex;justify-content:space-between;align-items:center">' +
        '<div style="display:flex;align-items:center;gap:12px">' +
          '<div class="panel-title" style="margin:0">📦 ' + st + '</div>' +
          '<span style="font-size:12px;color:#888">' + orders.length + '单 · ' + stQty + '件 · ¥' + stFreight + '</span>' +
        '</div>' +
        '<div style="display:flex;gap:8px">' +
          '<button class="btn-sm btn-sm-blue" onclick="printStationWaybill(\'' + st + '\')">打印清单</button>' +
          '<button class="btn btn-primary" style="padding:4px 16px;font-size:13px" onclick="openDispatchModal(\'' + st + '\')">派车</button>' +
        '</div>' +
      '</div>' +
      '<div class="panel-body" style="padding:0;overflow-x:auto">' +
        '<table class="data-table">' +
          '<thead><tr><th>运单号</th><th>发货方</th><th>发货电话</th><th>收货方</th><th>收货电话</th><th>货物</th><th style="text-align:center">件数</th><th>运费</th><th>付款方式</th><th>备注</th><th>制单时间</th><th style="text-align:center">状态</th></tr></thead>' +
          '<tbody>' + rowsHtml + '</tbody>' +
          '<tfoot><tr style="background:#f8fafc;font-weight:500">' +
            '<td colspan="7" style="text-align:right;padding-right:12px">合计</td>' +
            '<td style="text-align:center">' + stQty + '件</td>' +
            '<td style="color:#d97706">¥' + stFreight + '</td>' +
            '<td colspan="4"></td>' +
          '</tr></tfoot>' +
        '</table>' +
      '</div>' +
    '</div>';
  }).join('');

  var optionsHtml = stations.map(function(st) {
    return '<option value="' + st + '">' + st + '</option>';
  }).join('');

  return '<div class="stat-row">' +
    '<div class="stat-card c-blue"><div class="label">未装车运单</div><div class="value">' + totalOrders + '</div><div class="change" style="color:#888">等待分配</div></div>' +
    '<div class="stat-card c-green"><div class="label">涉及站点</div><div class="value">' + stations.length + '</div><div class="change" style="color:#888">目的站点</div></div>' +
    '<div class="stat-card c-orange"><div class="label">总件数</div><div class="value">' + totalQty + '</div><div class="change" style="color:#888">合计件数</div></div>' +
    '<div class="stat-card c-purple"><div class="label">总运费</div><div class="value">¥' + totalFreight + '</div><div class="change" style="color:#888">待结算</div></div>' +
  '</div>' +
  '<div class="panel" style="margin-bottom:16px">' +
    '<div class="panel-header">' +
      '<div class="panel-title">未装车运单汇总</div>' +
      '<div style="display:flex;gap:8px;align-items:center">' +
        '<label style="font-size:13px;color:#666">筛选站点：</label>' +
        '<select class="form-select" style="width:120px" onchange="filterWaybillStation(this.value)">' +
          '<option value="all">全部站点</option>' +
          optionsHtml +
        '</select>' +
        '<button class="btn btn-primary" style="padding:4px 16px;font-size:13px" onclick="printAllWaybill()">打印全部</button>' +
      '</div>' +
    '</div>' +
  '</div>' +
  '<div id="waybillCardsContainer">' + cardsHtml + '</div>';
}

// 筛选站点
function filterWaybillStation(val) {
  var cards = document.querySelectorAll('[data-station]');
  cards.forEach(function(c) {
    c.style.display = (val === 'all' || c.getAttribute('data-station') === val) ? '' : 'none';
  });
}

// 打印某站点随车单
function printStationWaybill(station) {
  var orders = waybillData[station];
  var stQty = 0, stFreight = 0;
  orders.forEach(function(o) { stQty += o.qty; stFreight += o.freight; });
  var rows = orders.map(function(o, i) {
    return '<tr>' +
      '<td style="border:1px solid #ddd;padding:6px 10px">' + (i+1) + '</td>' +
      '<td style="border:1px solid #ddd;padding:6px 10px;font-family:monospace">' + o.id + '</td>' +
      '<td style="border:1px solid #ddd;padding:6px 10px">' + (o.sender||'-') + '</td>' +
      '<td style="border:1px solid #ddd;padding:6px 10px">' + (o.senderPhone||'-') + '</td>' +
      '<td style="border:1px solid #ddd;padding:6px 10px">' + o.receiver + '</td>' +
      '<td style="border:1px solid #ddd;padding:6px 10px">' + o.phone + '</td>' +
      '<td style="border:1px solid #ddd;padding:6px 10px">' + o.goods + '</td>' +
      '<td style="border:1px solid #ddd;padding:6px 10px;text-align:center">' + o.qty + '</td>' +
      '<td style="border:1px solid #ddd;padding:6px 10px">¥' + o.freight + '</td>' +
      '<td style="border:1px solid #ddd;padding:6px 10px">' + o.pay + '</td>' +
      '<td style="border:1px solid #ddd;padding:6px 10px;font-size:12px;color:#888">' + (o.remark||'-') + '</td>' +
    '</tr>';
  }).join('');
  var now = new Date();
  var dateStr = now.getFullYear() + '-' + String(now.getMonth()+1).padStart(2,'0') + '-' + String(now.getDate()).padStart(2,'0') + ' ' + String(now.getHours()).padStart(2,'0') + ':' + String(now.getMinutes()).padStart(2,'0');

  var w = window.open('', '_blank');
  w.document.write('<!DOCTYPE html><html><head><title>随车单 - ' + station + '</title><style>' +
    'body{font-family:sans-serif;padding:30px;color:#333}' +
    'h2{text-align:center;margin-bottom:4px}' +
    '.info{text-align:center;color:#888;font-size:13px;margin-bottom:20px}' +
    'table{width:100%;border-collapse:collapse;font-size:12px}' +
    'th{border:1px solid #ddd;padding:5px 8px;background:#f5f5f5;text-align:left;font-size:11px}' +
    'td{border:1px solid #ddd;padding:5px 8px}' +
    '.footer{margin-top:20px;display:flex;justify-content:space-between;font-size:12px;color:#888}' +
    '.total{margin-top:10px;text-align:right;font-weight:bold;font-size:14px}' +
    '</style></head><body>' +
    '<h2>随车运单清单</h2>' +
    '<div class="info">始发站：' + (orders[0]&&orders[0].origin||'费县站') + ' → 目的站：' + station + ' | 制单时间：' + dateStr + '</div>' +
    '<table><thead><tr><th>序号</th><th>运单号</th><th>发货方</th><th>发货电话</th><th>收货方</th><th>收货电话</th><th>货物</th><th>件数</th><th>运费</th><th>付款方式</th><th>备注</th></tr></thead>' +
    '<tbody>' + rows + '</tbody></table>' +
    '<div class="total">合计：' + orders.length + '单 / ' + stQty + '件 / ¥' + stFreight + '</div>' +
    '<div class="footer"><span>制单人：费县站管理员</span><span>司机签字：____________</span></div>' +
    '<scr' + 'ipt>window.print();</scr' + 'ipt></body></html>');
  w.document.close();
}

// 打印全部随车单
function printAllWaybill() {
  var stations = Object.keys(waybillData);
  var allRows = '';
  var grandQty = 0, grandFreight = 0, grandOrders = 0;
  stations.forEach(function(st) {
    var orders = waybillData[st];
    var stQty = 0, stFreight = 0;
    orders.forEach(function(o) { stQty += o.qty; stFreight += o.freight; });
    grandQty += stQty; grandFreight += stFreight; grandOrders += orders.length;
    allRows += '<tr style="background:#f0f7ff"><td colspan="10" style="border:1px solid #ddd;padding:6px 10px;font-weight:600;color:#2563eb">📦 ' + st + '（' + orders.length + '单 / ' + stQty + '件 / ¥' + stFreight + '）</td></tr>';
    orders.forEach(function(o) {
      allRows += '<tr><td style="border:1px solid #ddd;padding:5px 10px;font-family:monospace;font-size:12px">' + o.id + '</td>' +
        '<td style="border:1px solid #ddd;padding:5px 10px">' + (o.sender||'-') + '</td>' +
        '<td style="border:1px solid #ddd;padding:5px 10px;font-size:12px;color:#888">' + (o.senderPhone||'-') + '</td>' +
        '<td style="border:1px solid #ddd;padding:5px 10px">' + o.receiver + '</td>' +
        '<td style="border:1px solid #ddd;padding:5px 10px;font-size:12px;color:#888">' + o.phone + '</td>' +
        '<td style="border:1px solid #ddd;padding:5px 10px">' + o.goods + '</td>' +
        '<td style="border:1px solid #ddd;padding:5px 10px;text-align:center">' + o.qty + '</td>' +
        '<td style="border:1px solid #ddd;padding:5px 10px">¥' + o.freight + '</td>' +
        '<td style="border:1px solid #ddd;padding:5px 10px">' + o.pay + '</td>' +
        '<td style="border:1px solid #ddd;padding:5px 10px;font-size:12px;color:#888">' + (o.remark||'-') + '</td></tr>';
    });
  });
  var now = new Date();
  var dateStr = now.getFullYear() + '-' + String(now.getMonth()+1).padStart(2,'0') + '-' + String(now.getDate()).padStart(2,'0') + ' ' + String(now.getHours()).padStart(2,'0') + ':' + String(now.getMinutes()).padStart(2,'0');
  var w = window.open('', '_blank');
  w.document.write('<!DOCTYPE html><html><head><title>随车单汇总</title><style>' +
    'body{font-family:sans-serif;padding:30px;color:#333}' +
    'h2{text-align:center;margin-bottom:4px}' +
    '.info{text-align:center;color:#888;font-size:13px;margin-bottom:20px}' +
    'table{width:100%;border-collapse:collapse;font-size:13px}' +
    'th{border:1px solid #ddd;padding:6px 10px;background:#f5f5f5;text-align:left}' +
    '.total{margin-top:16px;text-align:right;font-weight:bold;font-size:15px;color:#d97706}' +
    '.footer{margin-top:20px;display:flex;justify-content:space-between;font-size:12px;color:#888}' +
    '</style></head><body>' +
    '<h2>随车运单汇总清单</h2>' +
    '<div class="info">始发站：费县站 | 制单时间：' + dateStr + '</div>' +
    '<table><thead><tr><th>运单号</th><th>发货方</th><th>发货电话</th><th>收货方</th><th>收货电话</th><th>货物</th><th>件数</th><th>运费</th><th>付款方式</th><th>备注</th></tr></thead>' +
    '<tbody>' + allRows + '</tbody></table>' +
    '<div class="total">总计：' + grandOrders + '单 / ' + grandQty + '件 / ¥' + grandFreight + '</div>' +
    '<div class="footer"><span>制单人：费县站管理员</span><span>审核人：____________</span></div>' +
    '<scr' + 'ipt>window.print();</scr' + 'ipt></body></html>');
  w.document.close();
}

// 当前派车目的站
var currentDispatchStation = '';

// 打开派车弹窗
function openDispatchModal(station) {
  currentDispatchStation = station;
  document.getElementById('dwStationTag').textContent = '目的地：' + station;

  // 过滤掉已有"待发车"任务的司机
  var dispatched = JSON.parse(localStorage.getItem('ht_dispatched') || '[]');
  var busyDrivers = {};
  dispatched.forEach(function(t) {
    if (t.status === '待发车') { busyDrivers[t.driver] = true; }
  });

  var allDrivers = [
    { name: '王大庆', car: '鲁Q12345' },
    { name: '刘建国', car: '鲁Q23456' },
    { name: '张富贵', car: '鲁Q34567' }
  ];
  var driverHtml = '<option value="">-- 请选择司机 --</option>';
  allDrivers.forEach(function(d) {
    if (!busyDrivers[d.name]) {
      driverHtml += '<option value="' + d.name + '">' + d.name + '（' + d.car + '）</option>';
    }
  });
  document.getElementById('dwDriver').innerHTML = driverHtml;

  var orders = waybillData[station];
  var listHtml = orders.map(function(o) {
    return '<div style="display:flex;justify-content:space-between;padding:3px 0;border-bottom:1px solid #f0f0f0">' +
      '<span style="font-family:monospace;color:#2563eb">' + o.id + '</span>' +
      '<span>' + o.receiver + '</span>' +
      '<span>' + o.goods + '</span>' +
    '</div>';
  }).join('');
  document.getElementById('dwOrderList').innerHTML = listHtml;
  openModal('dispatchWaybillModal');
}

// 确认派车
function submitDispatch() {
  var driver = document.getElementById('dwDriver').value;
  if (!driver) { alert('请选择司机'); return; }

  var orders = waybillData[currentDispatchStation];
  var stQty = 0, stFreight = 0;
  orders.forEach(function(o) { stQty += o.qty; stFreight += o.freight; });

  var time = new Date().toISOString().slice(0, 16);

  // 记录派车信息供司机端读取
  var dispatched = JSON.parse(localStorage.getItem('ht_dispatched') || '[]');
  dispatched.push({
    station: currentDispatchStation,
    driver: driver,
    time: time,
    orders: orders,
    qty: stQty,
    freight: stFreight,
    status: '待发车',
    createdAt: new Date().toISOString()
  });
  localStorage.setItem('ht_dispatched', JSON.stringify(dispatched));

  // 从未装车数据中移除
  delete waybillData[currentDispatchStation];
  saveWaybillData();

  closeModal('dispatchWaybillModal');
  alert('派车成功！\n\n目的站：' + currentDispatchStation + '\n司机：' + driver + '\n随车单：' + orders.length + '单 / ' + stQty + '件 / ¥' + stFreight + '\n\n司机端已同步。');
  renderContent('make-waybill');
}

function renderDispatch() {
  return `
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:20px">
      <div class="panel">
        <div class="panel-header"><div class="panel-title">发车安排（临沂→各站）</div><button class="btn btn-primary">+ 安排发车</button></div>
        <div class="panel-body" style="padding:0">
          <table class="data-table">
            <thead><tr><th>目的站</th><th>司机</th><th>车牌</th><th>计划发车</th><th>随车单量</th><th>状态</th></tr></thead>
            <tbody>
              ${[
                {dest:'费县站',driver:'王大庆',car:'鲁Q12345',time:'08:30',num:18,st:'已出发',stag:'tag-blue'},
                {dest:'平邑站',driver:'刘建国',car:'鲁Q23456',time:'09:00',num:12,st:'待出发',stag:'tag-orange'},
                {dest:'蒙阴站',driver:'张富贵',car:'鲁Q34567',time:'10:30',num:8,st:'配货中',stag:'tag-gray'},
              ].map(d=>`<tr>
                <td style="font-weight:500">${d.dest}</td>
                <td>${d.driver}</td>
                <td><span style="font-family:monospace">${d.car}</span></td>
                <td>${d.time}</td>
                <td>${d.num}单</td>
                <td><span class="tag ${d.stag}">${d.st}</span></td>
              </tr>`).join('')}
            </tbody>
          </table>
        </div>
      </div>
      <div class="panel">
        <div class="panel-header"><div class="panel-title">到货接收</div></div>
        <div class="panel-body" style="padding:0">
          <table class="data-table">
            <thead><tr><th>来源</th><th>司机</th><th>预计到达</th><th>货单量</th><th>状态</th><th>操作</th></tr></thead>
            <tbody>
              ${[
                {from:'临沂总站',driver:'李长征',arrive:'14:00',num:22,st:'在途',stag:'tag-blue'},
                {from:'临沂总站',driver:'赵晓东',arrive:'16:30',num:15,st:'待发车',stag:'tag-gray'},
              ].map(d=>`<tr>
                <td>${d.from}</td>
                <td>${d.driver}</td>
                <td>${d.arrive}</td>
                <td>${d.num}单</td>
                <td><span class="tag ${d.stag}">${d.st}</span></td>
                <td>${d.st==='在途'?`<button class="btn-sm btn-sm-green">确认到货</button>`:''}</td>
              </tr>`).join('')}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;
}

function renderDriverOrders() {
  var dispatched = JSON.parse(localStorage.getItem('ht_dispatched') || '[]');
  var myTasks = dispatched.filter(function(t) { return t.driver === '王大庆'; });

  if (myTasks.length === 0) {
    return '<div style="text-align:center;padding:60px;color:#aaa"><div style="font-size:40px;margin-bottom:12px">📭</div>暂无随车运单任务</div>';
  }

  var tasksHtml = myTasks.map(function(task, ti) {
    var timeStr = task.time ? task.time.replace('T', ' ') : '待定';
    var statusTag = task.status === '待发车' ? '<span class="tag tag-orange">待发车</span>' :
                    task.status === '已出发' ? '<span class="tag tag-blue">已出发</span>' :
                    '<span class="tag tag-green">已到达</span>';
    var rowsHtml = task.orders.map(function(o) {
      return '<tr>' +
        '<td style="font-family:monospace;color:#2563eb;font-size:12px">' + o.id + '</td>' +
        '<td>' + o.receiver + '</td>' +
        '<td style="color:#888;font-size:12px">' + o.phone + '</td>' +
        '<td>' + o.goods + '</td>' +
        '<td style="text-align:center">' + o.qty + '</td>' +
        '<td style="color:#d97706;font-weight:500">¥' + o.freight + '</td>' +
        '<td><span class="tag ' + (o.pay==='到付'?'tag-orange':'tag-blue') + '">' + o.pay + '</span></td>' +
        '<td><span class="tag tag-blue">在途</span></td>' +
      '</tr>';
    }).join('');

    return '<div class="panel" style="margin-bottom:16px">' +
      '<div class="panel-header" style="display:flex;justify-content:space-between;align-items:center">' +
        '<div style="display:flex;align-items:center;gap:12px">' +
          '<div class="panel-title" style="margin:0">📦 费县站 → ' + task.station + '</div>' +
          '<span style="font-size:12px;color:#888">' + task.orders.length + '单 · ' + task.qty + '件 · ¥' + task.freight + '</span>' +
        '</div>' +
        '<div style="display:flex;gap:8px;align-items:center">' +
          '<span style="font-size:12px;color:#888">发车：' + timeStr + '</span>' +
          statusTag +
        '</div>' +
      '</div>' +
      '<div class="panel-body" style="padding:0">' +
        '<table class="data-table">' +
          '<thead><tr><th>运单号</th><th>收货方</th><th>收货电话</th><th>货物</th><th style="text-align:center">件数</th><th>运费</th><th>付款方式</th><th>状态</th></tr></thead>' +
          '<tbody>' + rowsHtml + '</tbody>' +
          '<tfoot><tr style="background:#f8fafc;font-weight:500">' +
            '<td colspan="4" style="text-align:right;padding-right:12px">合计</td>' +
            '<td style="text-align:center">' + task.qty + '件</td>' +
            '<td style="color:#d97706">¥' + task.freight + '</td>' +
            '<td></td><td></td>' +
          '</tr></tfoot>' +
        '</table>' +
      '</div>' +
    '</div>';
  }).join('');

  var totalOrders = 0, totalQty = 0;
  myTasks.forEach(function(t) { totalOrders += t.orders.length; totalQty += t.qty; });

  return '<div class="notice">您有 <strong>' + totalOrders + '</strong> 票随车运单（' + myTasks.length + '个任务），共 <strong>' + totalQty + '</strong> 件货物，请核查货物后出发。</div>' +
    tasksHtml;
}

function renderAcceptOrder() {
  return `
    <div class="panel">
      <div class="panel-header"><div class="panel-title">可接单列表</div></div>
      <div class="panel-body" style="padding:0">
        <table class="data-table">
          <thead><tr><th>任务编号</th><th>路线</th><th>计划发车</th><th>票数</th><th>预计承运费</th><th>操作</th></tr></thead>
          <tbody>
            ${[
              {id:'TASK001',route:'临沂→平邑',time:'明日 08:30',num:15,fee:'¥450'},
              {id:'TASK002',route:'临沂→蒙阴',time:'明日 09:00',num:10,fee:'¥320'},
              {id:'TASK003',route:'临沂→沂水',time:'明日 10:00',num:8,fee:'¥280'},
            ].map(t=>`<tr>
              <td style="font-family:monospace;color:#888">${t.id}</td>
              <td style="font-weight:500">${t.route}</td>
              <td>${t.time}</td>
              <td>${t.num}票</td>
              <td style="color:#d97706;font-weight:500">${t.fee}</td>
              <td><button class="btn-sm btn-sm-green">接单</button></td>
            </tr>`).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function renderDriverSettle() {
  return `
    <div class="stat-row">
      <div class="stat-card c-orange"><div class="label">待结算承运费</div><div class="value">¥2,800</div><div class="change" style="color:#888">3次运输</div></div>
      <div class="stat-card c-green"><div class="label">本月已结算</div><div class="value">¥8,400</div><div class="change up">↑ 完成42单</div></div>
    </div>
    <div class="panel">
      <div class="panel-header"><div class="panel-title">承运结算记录</div></div>
      <div class="panel-body" style="padding:0">
        <table class="data-table">
          <thead><tr><th>结算日期</th><th>运输路线</th><th>票数</th><th>承运费</th><th>状态</th><th>操作</th></tr></thead>
          <tbody>
            ${[
              {date:'2026-05-06',route:'临沂→费县',num:18,fee:'¥1,200',st:'待结算',stag:'tag-orange'},
              {date:'2026-05-04',route:'临沂→费县',num:15,fee:'¥980',st:'待结算',stag:'tag-orange'},
              {date:'2026-05-02',route:'临沂→平邑',num:12,fee:'¥620',st:'待结算',stag:'tag-orange'},
              {date:'2026-04-30',route:'临沂→费县',num:20,fee:'¥1,400',st:'已结算',stag:'tag-green'},
            ].map(r=>`<tr>
              <td>${r.date}</td>
              <td>${r.route}</td>
              <td>${r.num}票</td>
              <td style="font-weight:500;color:#d97706">${r.fee}</td>
              <td><span class="tag ${r.stag}">${r.st}</span></td>
              <td>${r.st==='待结算'?`<button class="btn-sm btn-sm-blue">申请结算</button>`:''}</td>
            </tr>`).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function renderTrack() {
  return `
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:20px">
      <div class="panel">
        <div class="panel-header"><div class="panel-title">当前任务</div></div>
        <div class="panel-body">
          <div style="background:#f8faff;border-radius:8px;padding:16px;margin-bottom:16px">
            <div style="font-weight:500;margin-bottom:8px">临沂 → 费县站</div>
            <div style="font-size:13px;color:#888">出发时间：2026-05-06 08:30</div>
            <div style="font-size:13px;color:#888">预计到达：2026-05-06 10:30</div>
            <div style="font-size:13px;color:#888">随车货物：18票</div>
          </div>
          <ul class="timeline">
            <li><strong>08:30</strong> 临沂发货中心出发<br><span class="timeline-time">2026-05-06 08:30</span></li>
            <li><strong>09:15</strong> 途经104国道，正常行驶<br><span class="timeline-time">2026-05-06 09:15</span></li>
            <li><strong>运输中</strong> 预计10:30到达费县站<br><span class="timeline-time">实时更新中</span></li>
          </ul>
        </div>
      </div>
      <div class="panel">
        <div class="panel-header"><div class="panel-title">位置示意</div></div>
        <div class="panel-body">
          <div class="map-placeholder">
            <span style="font-size:32px">🗺️</span>
            <span>实际部署时集成高德地图SDK</span>
            <span style="font-size:12px;color:#8b5cf6">临沂 ──→ 费县</span>
          </div>
        </div>
      </div>
    </div>
  `;
}

function openModal(id) {
  document.getElementById(id).classList.add('open');
}
function closeModal(id) {
  document.getElementById(id).classList.remove('open');
}
function submitOrder() {
  closeModal('newOrderModal');
  alert('运单创建成功！运单号：HT' + String(Date.now()).slice(-6));
}

// ========== 团购商品 localStorage 同步 ==========

const GB_PRODUCTS_KEY = 'ht_gb_products';

// 默认商品种子数据（与小程序一致）
const defaultGbProducts = [
  { id:1, name:'日照绿茶·明前龙井', category:['茶叶','绿茶'], emoji:'🍵', desc:'山东日照核心产区，清明前采摘，汤色翠绿，回甘持久', price:68, origPrice:128, sold:356, target:500, specs:['100g/盒','250g/盒','500g/盒'], detail:'产自山东日照市岚山区核心产区，清明前后手工采摘一芽一叶，经传统杀青、揉捻、干燥工艺精制而成。汤色嫩绿明亮，香气清高持久，滋味鲜爽回甘。', imgs:['🍵','🌿','🍵'], endTime:'2026-05-28T23:59:59' },
  { id:2, name:'沂蒙红茶·金骏眉', category:['茶叶','红茶'], emoji:'🍵', desc:'临沂沂蒙山区高山红茶，蜜香浓郁，滋味醇厚', price:88, origPrice:168, sold:243, target:400, specs:['100g/罐','250g/罐'], detail:'精选沂蒙山区海拔600米以上茶园鲜叶，采用金骏眉工艺，经萎凋、揉捻、发酵、烘焙而成。干茶金毫显露，汤色金黄透亮，蜜香与花香交融。', imgs:['🍵','🍁','🍵'], endTime:'2026-05-28T23:59:59' },
  { id:3, name:'蒙山金银花茶', category:['茶叶','花茶'], emoji:'🌸', desc:'蒙山野生金银花，清热解暑，花香宜人', price:39, origPrice:68, sold:528, target:800, specs:['80g/袋','160g/袋'], detail:'选用蒙山野生金银花，清晨采摘未开放花蕾，自然晾干，保留最大有效成分。泡饮花香四溢，清热解暑，是夏日消暑佳品。', imgs:['🌸','🌼','🌸'], endTime:'2026-05-28T23:59:59' },
  { id:4, name:'平邑金银花·特级', category:['茶叶','花茶'], emoji:'🌼', desc:'中国金银花之乡，特级干花，朵大饱满', price:45, origPrice:88, sold:189, target:300, specs:['100g/罐','200g/罐','500g/罐'], detail:'平邑县素有"中国金银花之乡"美誉，本品选用特级金银花干品，花蕾饱满、色泽翠绿、香气浓郁。可泡饮、煲汤、煮粥。', imgs:['🌼','🌿','🌼'], endTime:'2026-05-28T23:59:59' },
  { id:5, name:'临沂煎饼礼盒装', category:['日用品'], emoji:'🥞', desc:'传统手工煎饼，薄脆酥香，山东特产', price:29, origPrice:52, sold:672, target:1000, specs:['5包/盒','10包/盒'], detail:'精选山东优质小米、大豆、玉米，传统石磨磨糊，手工摊烙而成。薄如纸、脆如酥、香浓可口，真空独立包装，送礼自用皆宜。', imgs:['🥞','🌽','🥞'], endTime:'2026-05-28T23:59:59' },
  { id:6, name:'蒙山蜂蜜·土蜂蜜', category:['日用品'], emoji:'🍯', desc:'蒙山深山土蜂蜜，天然纯正，回味悠长', price:58, origPrice:108, sold:167, target:300, specs:['500g/瓶','1000g/瓶'], detail:'蒙山深处养蜂基地，蜜蜂采集百花精华，一年只取蜜一次。色泽金黄、口感醇厚、回味悠长，无任何添加剂，天然原生态。', imgs:['🍯','🐝','🍯'], endTime:'2026-05-28T23:59:59' },
  { id:7, name:'沂蒙老区花生油', category:['日用品'], emoji:'🥜', desc:'沂蒙老区古法压榨花生油，香浓纯正', price:79, origPrice:138, sold:298, target:500, specs:['1L/桶','2.5L/桶','5L/桶'], detail:'选用沂蒙老区当季沙地大花生，传统炒籽、石磨碾碎、物理压榨工艺。油色清亮、花生浓香、营养健康，无勾兑无添加。', imgs:['🥜','🫒','🥜'], endTime:'2026-05-28T23:59:59' },
  { id:8, name:'兰陵美酒·兰陵王', category:['日用品'], emoji:'🍶', desc:'千年兰陵美酒，古法酿造，酒香醇厚', price:158, origPrice:268, sold:94, target:200, specs:['500ml/瓶','500ml×2瓶礼盒'], detail:'传承千年古法酿造工艺，以优质高粱、小麦为原料，老窖发酵、长期陈酿。酒体晶莹、窖香浓郁、绵甜爽净。李白曾赞"兰陵美酒郁金香"。', imgs:['🍶','🏺','🍶'], endTime:'2026-05-28T23:59:59' },
];

function getGbProducts() {
  try {
    const raw = localStorage.getItem(GB_PRODUCTS_KEY);
    if (raw) {
      var arr = JSON.parse(raw);
      // 确保每个商品都有 status 字段
      arr.forEach(function(p) { if (!p.status) p.status = 'active'; });
      return arr;
    }
  } catch(e) {}
  // 首次使用，用默认数据初始化
  var initialized = JSON.parse(JSON.stringify(defaultGbProducts));
  initialized.forEach(function(p) { p.status = 'active'; });
  localStorage.setItem(GB_PRODUCTS_KEY, JSON.stringify(initialized));
  return initialized;
}

function saveGbProducts(products) {
  try {
    var json = JSON.stringify(products);
    localStorage.setItem(GB_PRODUCTS_KEY, json);
  } catch(e) {
    alert('保存失败：localStorage 空间不足！\n建议删除部分商品图片或减小图片尺寸后重试。\n\n错误信息：' + e.message);
    throw e;
  }
}

// ========== 分类管理 ==========
const GB_CATEGORIES_KEY = 'ht_gb_categories';
const _defaultGbCategories = [
  { id: '茶叶,茶叶', name: '茶叶', parent: '茶叶' },
  { id: '茶叶,红茶', name: '红茶', parent: '茶叶' },
  { id: '茶叶,绿茶', name: '绿茶', parent: '茶叶' },
  { id: '茶叶,花茶', name: '花茶', parent: '茶叶' },
  { id: '日用品,日用品', name: '日用品', parent: '日用品' },
];

function getGbCategories() {
  try {
    var raw = localStorage.getItem(GB_CATEGORIES_KEY);
    if (!raw) return _defaultGbCategories.slice();
    var arr = JSON.parse(raw);
    return Array.isArray(arr) && arr.length > 0 ? arr : _defaultGbCategories.slice();
  } catch(e) { return _defaultGbCategories.slice(); }
}

function saveGbCategories(cats) {
  localStorage.setItem(GB_CATEGORIES_KEY, JSON.stringify(cats));
}

// 渲染所有分类下拉框
function renderCategoryDropdowns() {
  var cats = getGbCategories();
  // 去重父级分类
  var parents = [];
  var seen = {};
  cats.forEach(function(c) {
    if (!seen[c.parent]) { seen[c.parent] = true; parents.push(c.parent); }
  });

  // 更新筛选下拉框（gb-cat-filter class）
  var filters = document.querySelectorAll('.gb-cat-filter');
  filters.forEach(function(sel) {
    var html = '<option>全部分类</option>';
    parents.forEach(function(p) {
      html += '<option>' + p + '</option>';
    });
    sel.innerHTML = html;
  });

  // 更新新建商品弹窗的分类下拉框（npCategory）
  var npSel = document.getElementById('npCategory');
  if (npSel) {
    var html = '';
    cats.forEach(function(c) {
      html += '<option value="' + c.id + '">' + c.name + '</option>';
    });
    npSel.innerHTML = html;
  }

  // 渲染分类编辑弹窗的父级选择器和列表
  var parentSel = document.getElementById('catParent');
  if (parentSel) {
    var html = '<option value="">新增顶级分类</option>';
    parents.forEach(function(p) {
      html += '<option value="' + p + '">' + p + '</option>';
    });
    parentSel.innerHTML = html;
  }
}

// 打开分类编辑弹窗
function openCategoryEditor() {
  renderCategoryDropdowns();
  renderCatEditorList();
  openModal('catEditorModal');
}

// 渲染分类列表（带删除按钮）
function renderCatEditorList() {
  var cats = getGbCategories();
  var list = document.getElementById('catEditorList');
  if (!list) return;
  if (cats.length === 0) {
    list.innerHTML = '<div style="color:#aaa;text-align:center;padding:20px">暂无分类</div>';
    return;
  }
  var html = '';
  cats.forEach(function(c, idx) {
    html += '<div style="display:flex;align-items:center;justify-content:space-between;padding:10px 14px;border-bottom:1px solid #f5f5f5;font-size:14px">' +
      '<span><span class="tag tag-blue">' + c.parent + '</span> <span style="margin-left:6px">' + c.name + '</span>' +
      '<span style="color:#aaa;font-size:12px;margin-left:8px">(' + c.id + ')</span></span>' +
      '<button class="btn-sm btn-sm-red" onclick="deleteCategory(' + idx + ')">删除</button>' +
    '</div>';
  });
  list.innerHTML = html;
}

// 添加分类
function addCategory() {
  var parent = document.getElementById('catParent').value;
  var name = document.getElementById('catName').value.trim();
  if (!name) { alert('请输入分类名称'); return; }

  var cats = getGbCategories();
  var id;
  if (!parent) {
    // 新增顶级分类
    id = name + ',' + name;
    parent = name;
  } else {
    id = parent + ',' + name;
    name = name; // 保持用户输入的名称
  }

  // 检查是否已存在
  if (cats.some(function(c) { return c.id === id; })) {
    alert('该分类已存在：' + id);
    return;
  }

  cats.push({ id: id, name: name, parent: parent });
  saveGbCategories(cats);
  document.getElementById('catName').value = '';
  renderCategoryDropdowns();
  renderCatEditorList();
}

// 删除分类
function deleteCategory(idx) {
  var cats = getGbCategories();
  if (idx < 0 || idx >= cats.length) return;
  var cat = cats[idx];
  showAdminConfirm('确定删除分类「<b>' + cat.name + '</b>」吗？<br><small style="color:#dc2626">⚠ 已有商品不会受影响，但新建商品时将无法选择此分类</small>', function() {
    cats.splice(idx, 1);
    saveGbCategories(cats);
    renderCategoryDropdowns();
    renderCatEditorList();
  });
}

// ========== 团购批次订单（站点合并） ==========
// 重新加载带货订单（从 localStorage 刷新内存）
function reloadGbOrders() {
  try {
    var raw = localStorage.getItem('ht_gb_orders');
    if (raw) {
      var arr = JSON.parse(raw);
      if (Array.isArray(arr)) gbOrderData = arr;
    }
  } catch(e) {}
}

function saveGbOrders(orders) {
  try {
    localStorage.setItem('ht_gb_orders', JSON.stringify(orders));
    gbOrderData = orders;
  } catch(e) {
    alert('保存订单失败：' + e.message);
    throw e;
  }
}

// ===== 自定义确认弹窗（因 iframe 中 confirm 被拦截） =====
var _adminConfirmCallback = null;
function showAdminConfirm(msg, callback) {
  document.getElementById('confirm-admin-msg').innerHTML = msg;
  _adminConfirmCallback = callback;
  document.getElementById('customConfirm').style.display = 'block';
}
function hideAdminConfirm() {
  document.getElementById('customConfirm').style.display = 'none';
  _adminConfirmCallback = null;
}
function confirmAdminOK() {
  var cb = _adminConfirmCallback;
  hideAdminConfirm();
  if (cb) cb();
}

// ===== 自定义输入弹窗（因 iframe 中 prompt 被拦截） =====
var _promptCallback = null;
function showPrompt(title, msg, defaultValue, placeholder, callback) {
  document.getElementById('prompt-title').textContent = title;
  document.getElementById('prompt-msg').textContent = msg;
  document.getElementById('prompt-input').value = defaultValue || '';
  document.getElementById('prompt-input').placeholder = placeholder || '';
  _promptCallback = callback;
  document.getElementById('customPrompt').style.display = 'block';
  setTimeout(function() { document.getElementById('prompt-input').focus(); document.getElementById('prompt-input').select(); }, 100);
}
function hidePrompt() {
  document.getElementById('customPrompt').style.display = 'none';
  _promptCallback = null;
}
function confirmPrompt() {
  var val = document.getElementById('prompt-input').value;
  var cb = _promptCallback;
  hidePrompt();
  if (cb) cb(val);
}

// ===== 站点管理员确认单个订单发货 =====
function shipSingleOrder(orderId) {
  reloadGbOrders();
  var order = null;
  for (var i = 0; i < gbOrderData.length; i++) {
    if (gbOrderData[i].id === orderId) { order = gbOrderData[i]; break; }
  }
  if (!order) { alert('订单不存在'); return; }
  if (order.status !== 'loaded') { alert('该订单已处理'); return; }

  var now = new Date();
  var timeStr = now.getFullYear()+'-'+('0'+(now.getMonth()+1)).slice(-2)+'-'+('0'+now.getDate()).slice(-2)+' '+('0'+now.getHours()).slice(-2)+':'+('0'+now.getMinutes()).slice(-2);

  // 站点确认发货 → 状态改为 delivering（派送中）
  order.status = 'delivering';
  order.shipTime = timeStr;
  saveGbOrders(gbOrderData);

  alert('✅ 发货成功！\n\n订单号：' + orderId + '\n商品：' + order.name + ' ×' + order.qty + '\n用户：' + (order.userName||'-') + '\n\n🚚 同城派送员正在送货，注意签收！\n用户端将在48小时后自动签收。');
  // 重新渲染当前页面
  renderContent(currentSection);
}

function shipAllGbOrders() {
  reloadGbOrders();
  var myStation = '费县站';
  var toShip = [];
  for (var i = 0; i < gbOrderData.length; i++) {
    if (gbOrderData[i].userStation === myStation && gbOrderData[i].status === 'loaded') {
      toShip.push(gbOrderData[i]);
    }
  }
  if (toShip.length === 0) { alert('没有待发货的订单'); return; }

  var now = new Date();
  var timeStr = now.getFullYear()+'-'+('0'+(now.getMonth()+1)).slice(-2)+'-'+('0'+now.getDate()).slice(-2)+' '+('0'+now.getHours()).slice(-2)+':'+('0'+now.getMinutes()).slice(-2);

  for (var si = 0; si < toShip.length; si++) {
    toShip[si].status = 'delivering';
    toShip[si].shipTime = timeStr;
  }
  saveGbOrders(gbOrderData);

  alert('✅ 全部发货成功！\n\n共 ' + toShip.length + ' 笔订单\n\n🚚 同城派送员正在送货，注意签收！\n用户端将在48小时后自动签收。');
  renderContent(currentSection);
}

// 站点管理员 — 带货订单发货
function renderSiteGbOrders() {
  // 站点管理员所属站点（当前模拟为费县站）
  var myStation = '费县站';
  reloadGbOrders();

  // 过滤本站订单
  var myOrders = [];
  for (var i = 0; i < gbOrderData.length; i++) {
    if (gbOrderData[i].userStation === myStation) myOrders.push(gbOrderData[i]);
  }

  // 按下单时间倒序（最新在前）── 用时间戳解析，兼容各种日期格式
  myOrders.sort(function(a, b) {
    var ta = new Date((a.orderTime || '').replace(/\//g, '-')).getTime() || 0;
    var tb = new Date((b.orderTime || '').replace(/\//g, '-')).getTime() || 0;
    return tb - ta;
  });

  var pendingCount = 0, loadedCount = 0, deliveringCount = 0, doneCount = 0;
  for (var j = 0; j < myOrders.length; j++) {
    if (myOrders[j].status === 'pending') pendingCount++;
    else if (myOrders[j].status === 'loaded') loadedCount++;
    else if (myOrders[j].status === 'delivering') deliveringCount++;
    else doneCount++;
  }

  var orderRows = '';
  if (myOrders.length === 0) {
    orderRows = '<tr><td colspan="8" style="text-align:center;color:#aaa;padding:24px">暂无带货订单<br><small>有用户下单后将自动同步到此页面</small></td></tr>';
  } else {
    for (var oi = 0; oi < myOrders.length; oi++) {
      var o = myOrders[oi];
      var stLabel = o.status === 'pending' ? '待发货' : (o.status === 'loaded' ? '已装车' : (o.status === 'delivering' ? '派送中' : '已完成'));
      var stColor = o.status === 'pending' ? '#f59e0b' : (o.status === 'loaded' ? '#2563eb' : (o.status === 'delivering' ? '#7c3aed' : '#16a34a'));
      var stBg = o.status === 'pending' ? '#fffbeb' : (o.status === 'loaded' ? '#eff6ff' : (o.status === 'delivering' ? '#f5f3ff' : '#f0fdf4'));

      var actionHtml = '';
      if (o.status === 'pending') {
        actionHtml = '<span style="font-size:12px;color:#f97316">⏳ 等待超管合并发货</span>';
      } else if (o.status === 'loaded') {
        actionHtml = '<button class="btn-sm btn-sm-green" onclick="shipSingleOrder(\'' + o.id + '\')">📦 确认发货</button>';
      } else if (o.status === 'delivering') {
        actionHtml = '<span style="font-size:12px;color:#7c3aed">🚚 派送中...</span>';
      } else {
        var doneInfo = '';
        if (o.receiveTime) {
          var recvLabel = o.receiveType === 'auto' ? '系统自动签收' : '主动签收';
          doneInfo = '<span style="font-size:11px;color:#16a34a">' + recvLabel + '</span><br><span style="font-size:11px;color:#888">' + o.receiveTime + '</span>';
        } else {
          doneInfo = '<span style="font-size:12px;color:#888">' + (o.shipTime||'') + '</span>';
        }
        actionHtml = doneInfo;
      }

      orderRows += '<tr>' +
        '<td style="font-family:monospace;color:#2563eb;font-size:12px">' + o.id + '</td>' +
        '<td style="font-weight:500">' + (o.userName||'-') + '</td>' +
        '<td>' + o.name + '</td>' +
        '<td style="color:#888;font-size:12px">' + (o.spec||'-') + '</td>' +
        '<td style="text-align:center">' + o.qty + '</td>' +
        '<td style="color:#d97706;font-weight:500">¥' + (o.price * o.qty).toFixed(2) + '</td>' +
        '<td style="font-size:11px;font-family:monospace;color:#2563eb">' + (o.shipNo||'-') + '</td>' +
        '<td><span style="display:inline-block;padding:2px 8px;background:' + stBg + ';color:' + stColor + ';border-radius:10px;font-size:11px">' + stLabel + '</span></td>' +
        '<td>' + actionHtml + '</td>' +
      '</tr>';
    }
  }

  return `
    <div class="stat-row">
      <div class="stat-card c-blue"><div class="label">本站带货订单</div><div class="value">${myOrders.length}</div><div class="change" style="color:#888">${myStation}</div></div>
      <div class="stat-card c-orange"><div class="label">待超管发货</div><div class="value">${pendingCount}</div><div class="change" style="color:#888">等待处理</div></div>
      <div class="stat-card c-green"><div class="label">已装车待发</div><div class="value">${loadedCount}</div><div class="change" style="color:#888">超管已合并</div></div>
      <div class="stat-card c-purple"><div class="label">派送/完成</div><div class="value">${deliveringCount + doneCount}</div><div class="change" style="color:#888">派送${deliveringCount}笔</div></div>
    </div>
    <div class="panel">
      <div class="panel-header">
        <div class="panel-title">🛒 带货订单</div>
        <div style="display:flex;gap:8px;align-items:center">
          <span style="font-size:12px;color:#888">已装车订单确认发货后，用户端将收到派送提醒</span>
          <button class="btn btn-primary" onclick="shipAllGbOrders()" style="padding:4px 16px">🚚 全部发货</button>
        </div>
      </div>
      <div class="panel-body" style="padding:0">
        <table class="data-table">
          <thead><tr><th>订单号</th><th>用户</th><th>商品</th><th>规格</th><th style="text-align:center">数量</th><th>金额</th><th>运单号</th><th>状态</th><th>操作</th></tr></thead>
          <tbody>${orderRows}</tbody>
        </table>
      </div>
    </div>
    <div style="background:#fff7ed;border:1px solid #fed7aa;border-radius:10px;padding:12px 16px;font-size:13px;color:#92400e;margin-top:8px">
      💡 <b>操作说明：</b>超管合并发货后订单状态变为<b>"已装车"</b>。点击<b>"确认发货"</b>后订单状态变为<b>"派送中"</b>，用户端将收到<b>"同城派送员正在送货"</b>提示，48小时后自动签收。
    </div>
  `;
}

// 当前编辑的商品ID（null=新建模式）
let editingProductId = null;

// Emoji快捷选择
function pickEmoji(emoji, inputId, previewId) {
  document.getElementById(inputId).value = emoji;
  document.getElementById(previewId).textContent = emoji;
}

// ===== 图片自动压缩 + 裁剪 =====
function processImage(file, maxW, maxH, callback) {
  var img = new Image();
  var url = URL.createObjectURL(file);
  img.onload = function() {
    URL.revokeObjectURL(url);
    var srcW = img.width, srcH = img.height;
    var targetRatio = maxW / maxH;
    var srcRatio = srcW / srcH;

    // 计算裁剪区域（居中裁剪到目标比例）
    var cropW, cropH, sx, sy;
    if (srcRatio > targetRatio) {
      // 原图偏宽：裁左右
      cropH = srcH;
      cropW = srcH * targetRatio;
      sx = (srcW - cropW) / 2;
      sy = 0;
    } else {
      // 原图偏高：裁上下
      cropW = srcW;
      cropH = srcW / targetRatio;
      sx = 0;
      sy = (srcH - cropH) / 2;
    }

    // 如果裁剪后仍大于目标尺寸，等比缩小
    var outW = cropW, outH = cropH;
    if (cropW > maxW) { outW = maxW; outH = cropH / cropW * maxW; }
    if (outH > maxH) { outH = maxH; outW = outW / outH * maxH; }

    var canvas = document.createElement('canvas');
    canvas.width = Math.round(outW);
    canvas.height = Math.round(outH);
    var ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, sx, sy, cropW, cropH, 0, 0, outW, outH);

    // 尝试 quality=0.75，如果仍过大则降到 0.5
    var base64 = canvas.toDataURL('image/jpeg', 0.75);
    if (base64.length > 350 * 1024) {
      base64 = canvas.toDataURL('image/jpeg', 0.5);
    }
    if (base64.length > 350 * 1024) {
      base64 = canvas.toDataURL('image/jpeg', 0.35);
    }

    callback(base64, Math.round(outW), Math.round(outH));

    // 释放 canvas
    canvas.width = 0;
    canvas.height = 0;
  };
  img.onerror = function() {
    URL.revokeObjectURL(url);
    callback(null, 0, 0);
  };
  img.src = url;
}

// 图片文件上传 → 自动压缩裁剪 → base64
function handleImgUpload(fileInput, previewId, dataInputId) {
  var file = fileInput.files[0];
  if (!file) return;
  if (!file.type.match(/^image\//)) {
    alert('请选择图片文件（JPG/PNG）');
    return;
  }

  // 显示处理中
  var preview = document.getElementById(previewId);
  var oldContent = preview.innerHTML;
  preview.textContent = '⏳';
  preview.style.fontSize = '24px';

  // 轮播图 750×500，详情图 750×500
  processImage(file, 750, 500, function(dataUrl, w, h) {
    if (!dataUrl) {
      alert('图片处理失败，请重试');
      preview.textContent = '📦';
      preview.style.fontSize = '';
      return;
    }

    document.getElementById(dataInputId).value = dataUrl;
    preview.style.backgroundImage = 'url("' + dataUrl + '")';
    preview.style.fontSize = '0';
    preview.textContent = '';

    // 刷新实时预览（切换 Tab 后生效）
    try { refreshGbTabPreview(); } catch(e) {}
  });
}

// 重置弹窗表单
function resetProductForm() {
  editingProductId = null;
  document.getElementById('npModalTitle').textContent = '新建溯源商品';
  document.getElementById('npSubmitBtn').textContent = '确认添加';
  document.getElementById('npName').value = '';
  document.getElementById('npCategory').value = '茶叶,茶叶';
  document.getElementById('npDesc').value = '';
  document.getElementById('npPrice').value = '';
  document.getElementById('npOrigPrice').value = '';
  document.getElementById('npSpecs').value = '';
  document.getElementById('npDetail').value = '';
  // 清除隐藏 base64 字段
  document.getElementById('npEmojiData').value = '';
  document.getElementById('npImg0Data').value = '';
  document.getElementById('npImg1Data').value = '';
  document.getElementById('npImg2Data').value = '';
  // 清除文件输入
  try { document.getElementById('npEmojiFile').value = ''; } catch(e){}
  try { document.getElementById('npImg0File').value = ''; } catch(e){}
  try { document.getElementById('npImg1File').value = ''; } catch(e){}
  try { document.getElementById('npImg2File').value = ''; } catch(e){}
  // 重置预览区为 emoji 占位符
  var pe = document.getElementById('npEmojiPreview');
  pe.style.backgroundImage = ''; pe.textContent = '📦'; pe.style.fontSize = '';
  var p0 = document.getElementById('npImg0Preview');
  p0.style.backgroundImage = ''; p0.textContent = '📦'; p0.style.fontSize = '';
  var p1 = document.getElementById('npImg1Preview');
  p1.style.backgroundImage = ''; p1.textContent = '🌿'; p1.style.fontSize = '';
  var p2 = document.getElementById('npImg2Preview');
  p2.style.backgroundImage = ''; p2.textContent = '📦'; p2.style.fontSize = '';
}

// 新建商品按钮（在后台Tab中）
function openNewProduct() {
  resetProductForm();
  openModal('newProductModal');
}

// 编辑商品
function editProduct(id) {
  const products = getGbProducts();
  const p = products.find(x => x.id === id);
  if (!p) return;

  editingProductId = id;
  document.getElementById('npModalTitle').textContent = '编辑商品';
  document.getElementById('npSubmitBtn').textContent = '保存修改';
  document.getElementById('npName').value = p.name;
  document.getElementById('npCategory').value = p.category.join(',');
  document.getElementById('npDesc').value = p.desc;
  document.getElementById('npPrice').value = p.price;
  document.getElementById('npOrigPrice').value = p.origPrice;
  document.getElementById('npSpecs').value = (p.specs || []).join(',');
  document.getElementById('npDetail').value = p.detail || '';

  // 轮播图片回显
  var emojiVal = p.emoji || '';
  document.getElementById('npEmojiData').value = emojiVal;
  var pe = document.getElementById('npEmojiPreview');
  if (emojiVal && emojiVal.startsWith('data:image')) {
    pe.style.backgroundImage = 'url("' + emojiVal + '")';
    pe.textContent = ''; pe.style.fontSize = '0';
  } else {
    pe.style.backgroundImage = '';
    pe.textContent = emojiVal || '📦'; pe.style.fontSize = '';
  }

  // 详情图片回显
  ['0','1','2'].forEach(function(i) {
    var val = (p.imgs && p.imgs[i]) || '';
    document.getElementById('npImg' + i + 'Data').value = val;
    var pv = document.getElementById('npImg' + i + 'Preview');
    if (val && val.startsWith('data:image')) {
      pv.style.backgroundImage = 'url("' + val + '")';
      pv.textContent = ''; pv.style.fontSize = '0';
    } else {
      pv.style.backgroundImage = '';
      pv.textContent = val || (i === 1 ? '🌿' : '📦');
      pv.style.fontSize = '';
    }
  });

  openModal('newProductModal');
}

// 提交新建/编辑
function submitProduct() {
  const name = document.getElementById('npName').value.trim();
  const catVal = document.getElementById('npCategory').value;
  const emoji = document.getElementById('npEmojiData').value || '📦';
  const desc = document.getElementById('npDesc').value.trim();
  const price = parseFloat(document.getElementById('npPrice').value);
  const origPrice = parseFloat(document.getElementById('npOrigPrice').value);
  const specsStr = document.getElementById('npSpecs').value.trim();
  const detail = document.getElementById('npDetail').value.trim();
  const img0 = document.getElementById('npImg0Data').value || '📦';
  const img1 = document.getElementById('npImg1Data').value || '📦';
  const img2 = document.getElementById('npImg2Data').value || '📦';

  if (!name) { alert('请填写商品名称'); return; }
  if (!desc) { alert('请填写商品描述'); return; }
  if (!price || price <= 0) { alert('请填写正确的价格'); return; }
  if (!origPrice || origPrice <= 0) { alert('请填写正确的原价'); return; }
  if (origPrice <= price) { alert('原价必须大于溯源价'); return; }
  if (!specsStr) { alert('请填写至少一个规格'); return; }

  const category = catVal.split(',');
  const specs = specsStr.split(/[,，]/).map(s => s.trim()).filter(Boolean);

  const products = getGbProducts();

  if (editingProductId !== null) {
    // 编辑模式
    const idx = products.findIndex(x => x.id === editingProductId);
    if (idx === -1) { alert('商品不存在'); return; }
    products[idx] = { ...products[idx], name, category, emoji, desc, price, origPrice, specs, detail: detail || desc, imgs: [img0, img1, img2] };
    saveGbProducts(products);
    closeModal('newProductModal');
    refreshAdminGbTable();
    alert('商品修改成功！已同步到小程序端。');
  } else {
    // 新建模式
    const maxId = products.reduce((m, p) => Math.max(m, p.id), 0);
    const newProduct = {
      id: maxId + 1,
      name, category, emoji, desc, price, origPrice,
      sold: 0, specs,
      detail: detail || desc,
      imgs: [img0, img1, img2],
      status: 'active',
    };
    products.push(newProduct);
    saveGbProducts(products);
    resetProductForm();
    closeModal('newProductModal');
    refreshAdminGbTable();
    alert('商品添加成功！已同步到小程序端。');
  }
}

// 库存调整
function openStockModal(id) {
  const products = getGbProducts();
  const p = products.find(x => x.id === id);
  if (!p) return;
  document.getElementById('stockProductId').value = id;
  document.getElementById('stockProductName').textContent = p.name;
  document.getElementById('stockCurrentInfo').textContent = '当前已售 ' + p.sold + ' 件';
  document.getElementById('stockSold').value = p.sold;
  openModal('stockModal');
}

function submitStock() {
  const id = parseInt(document.getElementById('stockProductId').value);
  const sold = parseInt(document.getElementById('stockSold').value);

  if (isNaN(sold) || sold < 0) { alert('请输入正确的已售数量'); return; }

  const products = getGbProducts();
  const idx = products.findIndex(x => x.id === id);
  if (idx === -1) { alert('商品不存在'); return; }

  products[idx].sold = sold;
  saveGbProducts(products);
  closeModal('stockModal');
  refreshAdminGbTable();
  alert('已售数量更新成功！已同步到小程序端。');
}

// 上架/下架
function toggleProductStatus(id) {
  try {
    var products = getGbProducts();
    var p = products.find(function(x) { return x.id === id; });
    if (!p) { alert('未找到该商品（ID:' + id + '）'); return; }

    var currentStatus = p.status || 'active';
    if (currentStatus === 'active') {
      showAdminConfirm('确定要下架「<b>' + p.name + '</b>」吗？<br><small style="color:#888">下架后小程序端将不再显示该商品</small>', function() {
        p.status = 'offline';
        saveGbProducts(products);
        refreshAdminGbTable();
        alert('「' + p.name + '」已下架');
      });
      return;
    } else {
      showAdminConfirm('确定要重新上架「<b>' + p.name + '</b>」吗？', function() {
        p.status = 'active';
        saveGbProducts(products);
        refreshAdminGbTable();
        alert('「' + p.name + '」已上架');
      });
      return;
    }
  } catch(e) {
    alert('操作失败：' + e.message);
  }
}

// 删除商品
function deleteProduct(id) {
  try {
    var products = getGbProducts();
    var p = products.find(function(x) { return x.id === id; });
    if (!p) { alert('未找到该商品（ID:' + id + '）'); return; }

    showAdminConfirm('确定要<b>永久删除</b>「<b>' + p.name + '</b>」吗？<br><small style="color:#dc2626">⚠ 删除后不可恢复，小程序端也将同步移除</small>', function() {
      var idx = products.findIndex(function(x) { return x.id === id; });
      products.splice(idx, 1);
      saveGbProducts(products);
      refreshAdminGbTable();
    });
  } catch(e) {
    alert('删除失败：' + e.message);
  }
}

function refreshAdminGbTable() {
  const products = getGbProducts();
  const tbody = document.getElementById('adminGbTableBody');
  if (!tbody) return;

  tbody.innerHTML = products.map(p => {
    const cat = p.category[p.category.length - 1];
    const status = p.status || 'active';
    const statusTag = status === 'active'
      ? '<span class="tag tag-green">在售</span>'
      : '<span class="tag tag-gray">已下架</span>';
    const statusBtnText = status === 'active' ? '下架' : '上架';
    const statusBtnClass = status === 'active' ? 'btn-sm-red' : 'btn-sm-green';
    const emojiImg = (p.emoji && p.emoji.indexOf('data:image') === 0)
      ? '<img src="' + p.emoji + '" style="width:24px;height:24px;object-fit:cover;vertical-align:middle;margin-right:6px;border-radius:4px">'
      : (p.emoji || '');
    return '<tr' + (status !== 'active' ? ' style="opacity:0.5"' : '') + '>' +
      '<td style="font-weight:500">' + emojiImg + ' ' + p.name + '</td>' +
      '<td><span class="tag tag-blue">' + cat + '</span></td>' +
      '<td style="color:#dc2626;font-weight:500">¥' + p.price + '</td>' +
      '<td style="color:#888;text-decoration:line-through">¥' + p.origPrice + '</td>' +
      '<td>' + p.sold + ' 件</td>' +
      '<td>' +
        '<button class="btn-sm btn-sm-blue" onclick="editProduct(' + p.id + ')">编辑</button> ' +
        '<button class="btn-sm btn-sm-orange" onclick="openStockModal(' + p.id + ')">库存</button> ' +
        '<button class="btn-sm ' + statusBtnClass + '" onclick="toggleProductStatus(' + p.id + ')">' + statusBtnText + '</button> ' +
        '<button class="btn-sm btn-sm-red" onclick="deleteProduct(' + p.id + ')">删除</button>' +
      '</td>' +
      '<td>' + statusTag + '</td>' +
    '</tr>';
  }).join('');
}

// Activity tab switching
function switchActivityTab(el, tabId) {
  document.querySelectorAll('.activity-panel').forEach(p => p.style.display = 'none');
  document.getElementById(tabId).style.display = 'block';
  el.parentElement.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  el.classList.add('active');
  // 切换到充值配置时加载当前配置
  if (tabId === 'tab-recharge') {
    loadRechargeConfigUI();
  }
  // 切换到带货配置时加载当前配置
  if (tabId === 'tab-decoration') {
    try { loadDecoConfig(); } catch(e) { console.error('loadDecoConfig error:', e); }
  }
  // 切换到轮播配置时加载当前配置
  if (tabId === 'tab-carousel') {
    try { loadCarouselConfigUI(); } catch(e) { console.error('loadCarouselConfigUI error:', e); }
  }
}

// ===== 充值配置读写 =====
function loadRechargeConfigUI() {
  try {
    var cfg = JSON.parse(localStorage.getItem('recharge_config') || '{}');
    var rate    = typeof cfg.rate === 'number' ? cfg.rate : 0.10;
    var enabled = cfg.enabled !== false;
    var presets = Array.isArray(cfg.presets) ? cfg.presets.join(',') : '30,50,100,200,500';
    var rateEl    = document.getElementById('admin-recharge-rate');
    var enableEl  = document.getElementById('admin-recharge-enabled');
    var presetsEl = document.getElementById('admin-recharge-presets');
    if (rateEl)    rateEl.value    = Math.round(rate * 100);
    if (enableEl)  enableEl.value  = enabled ? '1' : '0';
    if (presetsEl) presetsEl.value = presets;
    updateRatePreview();
  } catch(e) {}
}

function updateRatePreview() {
  var rateEl   = document.getElementById('admin-recharge-rate');
  var preview  = document.getElementById('admin-rate-preview');
  if (!rateEl || !preview) return;
  var pct  = parseFloat(rateEl.value) || 0;
  preview.textContent = (100 + pct) + '元';
}

function saveRechargeConfig() {
  var rateEl    = document.getElementById('admin-recharge-rate');
  var enableEl  = document.getElementById('admin-recharge-enabled');
  var presetsEl = document.getElementById('admin-recharge-presets');
  if (!rateEl) return;
  var rate    = (parseFloat(rateEl.value) || 0) / 100;
  var enabled = enableEl.value === '1';
  var presetsRaw = (presetsEl ? presetsEl.value : '30,50,100,200,500').split(',');
  var presets = presetsRaw.map(function(s) { return parseFloat(s.trim()); }).filter(function(n) { return !isNaN(n) && n > 0; });
  var cfg = { rate: rate, enabled: enabled, presets: presets };
  localStorage.setItem('recharge_config', JSON.stringify(cfg));
  var tip = document.getElementById('admin-recharge-save-tip');
  if (tip) { tip.style.display = 'inline'; setTimeout(function(){ tip.style.display = 'none'; }, 2500); }
}

// ===== 带货配置 =====
const DECO_KEY = 'ht_gb_page_config';

function getDefaultDecoConfig() {
  return {
    categories: {
      tags: ['茶叶', '红茶', '绿茶', '花茶', '日用品'],
      activeColor: '#e8521a',
      textColor: '#666666',
      badges: ['包邮', '正品保障'],
      badgeColor: '#16a34a'
    },
    detailStyle: {
      sectionTitles: ['选择规格', '商品详情', '购买须知'],
      themeColor: '#e8521a',
      showInfo: true,
      showAddr: true,
      showSpec: true,
      showDetail: true,
      showNotes: true
    },
    purchaseNotes: [
      '溯源商品均为正品，由产地直发或本地仓配。',
      '下单后由站点管理员确认发货，请留意订单状态。',
      '发货地址默认使用注册时填写的收货地址。',
      '如需修改收货地址，请在「我的」页面中更新。',
      '溯源商品不支持运费抵扣，需全额微信支付。',
      '收到商品如有质量问题，请联系客服处理。'
    ],
    specStyle: {
      activeColor: '#e8521a',
      activeBg: '#fef3ee',
      borderColor: '#e2e8f0',
      borderRadius: '6px'
    }
  };
}

function getDecoConfig() {
  try {
    var raw = localStorage.getItem(DECO_KEY);
    if (!raw) return getDefaultDecoConfig();
    var cfg = JSON.parse(raw);
    // 深度合并默认值，防止缺少字段
    var def = getDefaultDecoConfig();
    function merge(target, source) {
      for (var k in source) {
        if (typeof source[k] === 'object' && !Array.isArray(source[k]) && target[k] && typeof target[k] === 'object' && !Array.isArray(target[k])) {
          merge(target[k], source[k]);
        } else if (!(k in target)) {
          target[k] = source[k];
        }
      }
    }
    merge(cfg, def);
    return cfg;
  } catch(e) { return getDefaultDecoConfig(); }
}

function saveDecoConfig() {
  var cfg = getDecoConfig();
  // 分类标签
  var tagItems = document.querySelectorAll('#decoTagList .deco-tag-item');
  cfg.categories.tags = [];
  tagItems.forEach(function(item) {
    cfg.categories.tags.push(item.getAttribute('data-tag'));
  });
  cfg.categories.activeColor = document.getElementById('decoTagActiveColor').value;
  cfg.categories.textColor = document.getElementById('decoTagTextColor').value;
  cfg.categories.badges = document.getElementById('decoBadges').value.split(',').map(function(s) { return s.trim(); }).filter(Boolean);
  cfg.categories.badgeColor = document.getElementById('decoBadgeColor').value;

  // 详情样式
  cfg.detailStyle.sectionTitles = document.getElementById('decoSectionTitles').value.split(',').map(function(s) { return s.trim(); }).filter(Boolean);
  if (cfg.detailStyle.sectionTitles.length < 3) cfg.detailStyle.sectionTitles = ['选择规格', '商品详情', '购买须知'];
  cfg.detailStyle.themeColor = document.getElementById('decoDetailTheme').value;
  cfg.detailStyle.showInfo = document.getElementById('decoShowInfo').checked;
  cfg.detailStyle.showAddr = document.getElementById('decoShowAddr').checked;
  cfg.detailStyle.showSpec = document.getElementById('decoShowSpec').checked;
  cfg.detailStyle.showDetail = document.getElementById('decoShowDetail').checked;
  cfg.detailStyle.showNotes = document.getElementById('decoShowNotes').checked;

  // 购买须知
  cfg.purchaseNotes = document.getElementById('decoPurchaseNotes').value.split('\n').map(function(s) { return s.trim(); }).filter(Boolean);

  // 规格样式
  cfg.specStyle.activeColor = document.getElementById('decoSpecActiveColor').value;
  cfg.specStyle.activeBg = document.getElementById('decoSpecActiveBg').value;
  cfg.specStyle.borderColor = document.getElementById('decoSpecBorder').value;
  cfg.specStyle.borderRadius = document.getElementById('decoSpecRadius').value;

  localStorage.setItem(DECO_KEY, JSON.stringify(cfg));
  showAdminConfirm('✅ 带货配置已保存！刷新小程序即可看到最新效果。', function(){ hideAdminConfirm(); });
}

function autoSaveDeco() {
  // 实时预览：只更新颜色等视觉相关的值，不弹出提示
  saveDecoConfigSilent();
}

function saveDecoConfigSilent() {
  var cfg = getDecoConfig();
  var tagItems = document.querySelectorAll('#decoTagList .deco-tag-item');
  cfg.categories.tags = [];
  tagItems.forEach(function(item) {
    cfg.categories.tags.push(item.getAttribute('data-tag'));
  });
  try { cfg.categories.activeColor = document.getElementById('decoTagActiveColor').value; } catch(e) {}
  try { cfg.categories.textColor = document.getElementById('decoTagTextColor').value; } catch(e) {}
  try { cfg.categories.badges = document.getElementById('decoBadges').value.split(',').map(function(s) { return s.trim(); }).filter(Boolean); } catch(e) {}
  try { cfg.categories.badgeColor = document.getElementById('decoBadgeColor').value; } catch(e) {}
  try { cfg.detailStyle.sectionTitles = document.getElementById('decoSectionTitles').value.split(',').map(function(s) { return s.trim(); }).filter(Boolean); } catch(e) {}
  try { cfg.detailStyle.themeColor = document.getElementById('decoDetailTheme').value; } catch(e) {}
  try { cfg.detailStyle.showInfo = document.getElementById('decoShowInfo').checked; } catch(e) {}
  try { cfg.detailStyle.showAddr = document.getElementById('decoShowAddr').checked; } catch(e) {}
  try { cfg.detailStyle.showSpec = document.getElementById('decoShowSpec').checked; } catch(e) {}
  try { cfg.detailStyle.showDetail = document.getElementById('decoShowDetail').checked; } catch(e) {}
  try { cfg.detailStyle.showNotes = document.getElementById('decoShowNotes').checked; } catch(e) {}
  try { cfg.purchaseNotes = document.getElementById('decoPurchaseNotes').value.split('\n').map(function(s) { return s.trim(); }).filter(Boolean); } catch(e) {}
  try { cfg.specStyle.activeColor = document.getElementById('decoSpecActiveColor').value; } catch(e) {}
  try { cfg.specStyle.activeBg = document.getElementById('decoSpecActiveBg').value; } catch(e) {}
  try { cfg.specStyle.borderColor = document.getElementById('decoSpecBorder').value; } catch(e) {}
  try { cfg.specStyle.borderRadius = document.getElementById('decoSpecRadius').value; } catch(e) {}
  localStorage.setItem(DECO_KEY, JSON.stringify(cfg));
}

function loadDecoConfig() {
  var cfg = getDecoConfig();
  renderDecoTagList(cfg);
  document.getElementById('decoTagActiveColor').value = cfg.categories.activeColor;
  document.getElementById('decoTagTextColor').value = cfg.categories.textColor;
  document.getElementById('decoBadges').value = cfg.categories.badges.join(',');
  document.getElementById('decoBadgeColor').value = cfg.categories.badgeColor;
  document.getElementById('decoSectionTitles').value = cfg.detailStyle.sectionTitles.join(',');
  document.getElementById('decoDetailTheme').value = cfg.detailStyle.themeColor;
  document.getElementById('decoShowInfo').checked = cfg.detailStyle.showInfo;
  document.getElementById('decoShowAddr').checked = cfg.detailStyle.showAddr;
  document.getElementById('decoShowSpec').checked = cfg.detailStyle.showSpec;
  document.getElementById('decoShowDetail').checked = cfg.detailStyle.showDetail;
  document.getElementById('decoShowNotes').checked = cfg.detailStyle.showNotes;
  document.getElementById('decoPurchaseNotes').value = cfg.purchaseNotes.join('\n');
  document.getElementById('decoSpecActiveColor').value = cfg.specStyle.activeColor;
  document.getElementById('decoSpecActiveBg').value = cfg.specStyle.activeBg;
  document.getElementById('decoSpecBorder').value = cfg.specStyle.borderColor;
  document.getElementById('decoSpecRadius').value = cfg.specStyle.borderRadius;
}

function renderDecoTagList(cfg) {
  var list = document.getElementById('decoTagList');
  if (!list) return;
  var tags = cfg.categories.tags;
  var html = '';
  tags.forEach(function(tag, idx) {
    html += '<div class="deco-tag-item" data-tag="' + tag + '" style="display:flex;align-items:center;gap:6px;background:#f9fafb;border:1px solid #e5e7eb;border-radius:6px;padding:6px 10px">' +
      '<span style="flex:1;font-size:13px;color:#333">' + tag + '</span>' +
      '<button onclick="moveDecoTag(' + idx + ',-1)" style="background:none;border:none;cursor:pointer;font-size:14px;color:#888;padding:0 4px" title="上移">↑</button>' +
      '<button onclick="moveDecoTag(' + idx + ',1)" style="background:none;border:none;cursor:pointer;font-size:14px;color:#888;padding:0 4px" title="下移">↓</button>' +
      '<button onclick="removeDecoTag(' + idx + ')" style="background:none;border:none;cursor:pointer;font-size:14px;color:#ef4444;padding:0 4px" title="删除">✕</button>' +
      '</div>';
  });
  list.innerHTML = html || '<div style="font-size:12px;color:#aaa;padding:8px">暂无标签，请添加</div>';
}

function addDecoTag() {
  var input = document.getElementById('decoNewTag');
  var name = input.value.trim();
  if (!name) return;
  var cfg = getDecoConfig();
  cfg.categories.tags.push(name);
  localStorage.setItem(DECO_KEY, JSON.stringify(cfg));
  renderDecoTagList(cfg);
  input.value = '';
}

function removeDecoTag(idx) {
  var cfg = getDecoConfig();
  cfg.categories.tags.splice(idx, 1);
  localStorage.setItem(DECO_KEY, JSON.stringify(cfg));
  renderDecoTagList(cfg);
}

function moveDecoTag(idx, dir) {
  var cfg = getDecoConfig();
  var newIdx = idx + dir;
  if (newIdx < 0 || newIdx >= cfg.categories.tags.length) return;
  var tmp = cfg.categories.tags[idx];
  cfg.categories.tags[idx] = cfg.categories.tags[newIdx];
  cfg.categories.tags[newIdx] = tmp;
  localStorage.setItem(DECO_KEY, JSON.stringify(cfg));
  renderDecoTagList(cfg);
}

function resetDecoConfig() {
  showAdminConfirm('⚠️ 确定要恢复默认带货配置吗？这将覆盖所有自定义配置。', function() {
    hideAdminConfirm();
    localStorage.removeItem(DECO_KEY);
    loadDecoConfig();
    showAdminConfirm('✅ 已恢复默认设置！', function(){ hideAdminConfirm(); });
  });
}

// ===== 轮播配置管理 =====
var CAROUSEL_KEY = 'ht_carousel_config';

function getDefaultCarouselConfig() {
  return {
    enabled: true,
    interval: 3,
    slides: [
      { id: 1, title: '🚚 极速专线，当日达', sub: '临沂直达山东各县域，安全快捷', bg1: '#e8521a', bg2: '#c23d10' },
      { id: 2, title: '🎰 每日抽奖免运费', sub: '当日付款后参与，中奖自动充值余额', bg1: '#7c3aed', bg2: '#5b21b6' },
      { id: 3, title: '🛒 溯源带货 产地直供', sub: '茶叶、特产、日用品，溯源带货品质保障', bg1: '#0f6e56', bg2: '#1d9e75' },
      { id: 4, title: '✅ 每日签到送积分', sub: '连续签到每天得 ¥0.5 积分，可抵运费', bg1: '#c23d10', bg2: '#ba7517' }
    ]
  };
}

function loadCarouselConfig() {
  try {
    var raw = localStorage.getItem(CAROUSEL_KEY);
    if (raw) { var cfg = JSON.parse(raw); if (cfg && cfg.slides) return cfg; }
  } catch(e) {}
  var def = getDefaultCarouselConfig();
  localStorage.setItem(CAROUSEL_KEY, JSON.stringify(def));
  return def;
}

function loadCarouselConfigUI() {
  var cfg = loadCarouselConfig();
  var enableCb = document.getElementById('carouselEnabled');
  var intervalInput = document.getElementById('carouselInterval');
  if (enableCb) enableCb.checked = cfg.enabled !== false;
  if (intervalInput) intervalInput.value = cfg.interval || 3;
  renderCarouselSlides(cfg);
}

function renderCarouselSlides(cfg) {
  var list = document.getElementById('carouselSlidesList');
  if (!list) return;
  var slides = cfg.slides || [];
  var html = '';
  for (var i = 0; i < slides.length; i++) {
    var s = slides[i];
    html += '<div class="carousel-slide-editor" style="background:#fafafa;border:1px solid #e2e8f0;border-radius:8px;padding:14px;display:flex;gap:12px;align-items:flex-start">' +
      '<div style="display:flex;flex-direction:column;gap:4px;padding-top:4px">' +
        '<button onclick="moveCarouselSlide(' + i + ',-1)" title="上移" style="border:none;background:none;cursor:pointer;font-size:14px;color:#888;padding:2px" ' + (i===0?'disabled':'') + '>▲</button>' +
        '<button onclick="moveCarouselSlide(' + i + ',1)" title="下移" style="border:none;background:none;cursor:pointer;font-size:14px;color:#888;padding:2px" ' + (i===slides.length-1?'disabled':'') + '>▼</button>' +
      '</div>' +
      '<div style="flex:1;display:flex;flex-direction:column;gap:8px">' +
        '<div style="display:flex;gap:8px;align-items:center">' +
          '<input value="' + escapeHtml(s.title||'') + '" onchange="autoSaveCarousel()" data-slide="' + i + '" data-field="title" placeholder="标题" style="flex:1;padding:4px 8px;border:1px solid #e2e8f0;border-radius:4px;font-size:13px">' +
        '</div>' +
        '<input value="' + escapeHtml(s.sub||'') + '" onchange="autoSaveCarousel()" data-slide="' + i + '" data-field="sub" placeholder="副标题" style="padding:4px 8px;border:1px solid #e2e8f0;border-radius:4px;font-size:12px">' +
        '<div style="display:flex;gap:8px;align-items:center">' +
          '<label style="font-size:11px;color:#888;white-space:nowrap">起始色</label>' +
          '<input type="color" value="' + (s.bg1||'#e8521a') + '" onchange="autoSaveCarousel()" data-slide="' + i + '" data-field="bg1" style="width:32px;height:24px;border:none;cursor:pointer">' +
          '<label style="font-size:11px;color:#888;white-space:nowrap">结束色</label>' +
          '<input type="color" value="' + (s.bg2||'#c23d10') + '" onchange="autoSaveCarousel()" data-slide="' + i + '" data-field="bg2" style="width:32px;height:24px;border:none;cursor:pointer">' +
          '<div style="flex:1;height:28px;border-radius:4px;background:linear-gradient(135deg,' + (s.bg1||'#e8521a') + ',' + (s.bg2||'#c23d10') + ');margin-left:4px" title="预览"></div>' +
          '<button onclick="removeCarouselSlide(' + i + ')" style="border:none;background:none;cursor:pointer;font-size:16px;color:#ef4444;padding:2px 4px" title="删除">✕</button>' +
        '</div>' +
      '</div>' +
    '</div>';
  }
  if (!html) html = '<div style="text-align:center;color:#aaa;padding:20px;border:1px dashed #e2e8f0;border-radius:6px">暂无轮播图，点击下方按钮添加</div>';
  list.innerHTML = html;
  // 禁用已失效的排序按钮
  var btns = list.querySelectorAll('[onclick*="moveCarouselSlide"]');
  for (var j = 0; j < btns.length; j++) {
    var onclick = btns[j].getAttribute('onclick') || '';
    var m = onclick.match(/moveCarouselSlide\((\d+),(-?\d+)\)/);
    if (m) {
      var idx = parseInt(m[1]), dir = parseInt(m[2]);
      if (dir < 0 && idx === 0) btns[j].disabled = true;
      if (dir > 0 && idx === slides.length - 1) btns[j].disabled = true;
    }
  }
}

function escapeHtml(str) { return (str||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }

function readCarouselForm() {
  var cfg = loadCarouselConfig();
  var inputs = document.querySelectorAll('#carouselSlidesList [data-slide]');
  inputs.forEach(function(el) {
    var idx = parseInt(el.getAttribute('data-slide'));
    var field = el.getAttribute('data-field');
    if (!isNaN(idx) && cfg.slides[idx] && field) {
      cfg.slides[idx][field] = el.type === 'checkbox' ? el.checked : el.value;
    }
  });
  var enableCb = document.getElementById('carouselEnabled');
  var intervalInput = document.getElementById('carouselInterval');
  cfg.enabled = enableCb ? enableCb.checked : cfg.enabled;
  cfg.interval = intervalInput ? (parseInt(intervalInput.value) || 3) : cfg.interval;
  return cfg;
}

function autoSaveCarousel() {
  var cfg = readCarouselForm();
  localStorage.setItem(CAROUSEL_KEY, JSON.stringify(cfg));
  renderCarouselSlides(cfg);
}

function addCarouselSlide() {
  var cfg = loadCarouselConfig();
  var maxId = 0;
  cfg.slides.forEach(function(s) { if (s.id > maxId) maxId = s.id; });
  cfg.slides.push({ id: maxId + 1, title: '', sub: '', bg1: '#3b82f6', bg2: '#1d4ed8' });
  localStorage.setItem(CAROUSEL_KEY, JSON.stringify(cfg));
  renderCarouselSlides(cfg);
}

function removeCarouselSlide(idx) {
  var cfg = loadCarouselConfig();
  if (idx < 0 || idx >= cfg.slides.length) return;
  cfg.slides.splice(idx, 1);
  localStorage.setItem(CAROUSEL_KEY, JSON.stringify(cfg));
  renderCarouselSlides(cfg);
}

function moveCarouselSlide(idx, dir) {
  var cfg = loadCarouselConfig();
  var newIdx = idx + dir;
  if (newIdx < 0 || newIdx >= cfg.slides.length) return;
  var tmp = cfg.slides[idx];
  cfg.slides[idx] = cfg.slides[newIdx];
  cfg.slides[newIdx] = tmp;
  localStorage.setItem(CAROUSEL_KEY, JSON.stringify(cfg));
  renderCarouselSlides(cfg);
}

function saveCarouselConfig() {
  var cfg = readCarouselForm();
  localStorage.setItem(CAROUSEL_KEY, JSON.stringify(cfg));
  var tip = document.getElementById('carouselSaveTip');
  if (tip) { tip.style.display = 'inline'; setTimeout(function(){ tip.style.display = 'none'; }, 2500); }
}

function resetCarouselConfig() {
  showAdminConfirm('⚠️ 确定要恢复默认轮播图吗？当前配置将丢失。', function(){
    var def = getDefaultCarouselConfig();
    localStorage.setItem(CAROUSEL_KEY, JSON.stringify(def));
    loadCarouselConfigUI();
    showAdminConfirm('✅ 已恢复默认轮播图！', function(){ hideAdminConfirm(); });
  });
}

// Station winners data (mirrors miniapp)
const adminStationWinners = {
  '费县站': [
    { name: '张*明', prize: 180, time: '2026-05-06 18:42' },
    { name: '王*强', prize: 120, time: '2026-05-06 14:08' },
    { name: '陈*伟', prize: 85,  time: '2026-05-06 09:51' },
    { name: '刘*英', prize: 45,  time: '2026-05-05 17:33' },
    { name: '孙*涛', prize: 60,  time: '2026-05-05 11:20' },
    { name: '周*梅', prize: 30,  time: '2026-05-04 16:45' },
    { name: '马*国', prize: 95,  time: '2026-05-04 10:12' },
    { name: '吴*兰', prize: 150, time: '2026-05-03 15:30' },
  ],
  '平邑站': [
    { name: '李*华', prize: 95,  time: '2026-05-06 16:15' },
    { name: '赵*丽', prize: 60,  time: '2026-05-06 11:30' },
    { name: '郑*刚', prize: 180, time: '2026-05-05 14:55' },
    { name: '黄*敏', prize: 75,  time: '2026-05-05 09:10' },
    { name: '徐*龙', prize: 120, time: '2026-05-04 18:20' },
  ],
  '蒙阴站': [
    { name: '杨*磊', prize: 150, time: '2026-05-06 13:28' },
    { name: '何*芳', prize: 45,  time: '2026-05-06 08:50' },
    { name: '罗*建', prize: 85,  time: '2026-05-05 16:40' },
    { name: '邓*雪', prize: 60,  time: '2026-05-04 12:15' },
  ],
  '沂水站': [
    { name: '冯*飞', prize: 120, time: '2026-05-06 15:55' },
    { name: '朱*云', prize: 180, time: '2026-05-06 10:20' },
    { name: '蒋*涛', prize: 30,  time: '2026-05-05 17:08' },
    { name: '沈*娟', prize: 95,  time: '2026-05-04 14:32' },
    { name: '韩*勇', prize: 150, time: '2026-05-03 11:45' },
  ],
  '莒南站': [
    { name: '唐*军', prize: 85,  time: '2026-05-06 12:40' },
    { name: '曹*莉', prize: 60,  time: '2026-05-05 15:18' },
    { name: '彭*宇', prize: 120, time: '2026-05-04 09:55' },
  ],
  '郯城站': [
    { name: '潘*峰', prize: 45,  time: '2026-05-06 17:05' },
    { name: '田*红', prize: 150, time: '2026-05-05 13:42' },
    { name: '余*杰', prize: 95,  time: '2026-05-04 16:30' },
    { name: '叶*霞', prize: 180, time: '2026-05-03 10:08' },
  ],
};

function viewStationWinners(station) {
  const panel = document.getElementById('stationWinnerDetail');
  const title = document.getElementById('swdTitle');
  const body = document.getElementById('swdBody');
  title.textContent = station + ' · 中奖明细';
  const winners = adminStationWinners[station] || [];
  body.innerHTML = winners.map((w, i) => {
    const rankClass = i === 0 ? 'tag-red' : i === 1 ? 'tag-orange' : i === 2 ? 'tag-blue' : 'tag-gray';
    return `<tr>
      <td><span class="tag ${rankClass}" style="min-width:32px;text-align:center">第${i+1}名</span></td>
      <td style="font-weight:500">${w.name}</td>
      <td style="color:#d97706;font-weight:500">¥${w.prize}</td>
      <td style="color:#888;font-size:12px;font-family:monospace">${w.time}</td>
    </tr>`;
  }).join('');
  panel.style.display = 'block';
}

// ===== 站点用户管理 =====
function renderSiteUsers() {
  var users = JSON.parse(localStorage.getItem('ht_users') || '[]');
  var currentStation = getCurrentStation();
  var siteUsers = [];
  for (var i = 0; i < users.length; i++) {
    if (users[i].station === currentStation) siteUsers.push(users[i]);
  }

  var keyword = '';
  var kwEl = document.getElementById('suKeyword');
  if (kwEl) keyword = kwEl.value;
  if (keyword) {
    keyword = keyword.toLowerCase();
    var filtered = [];
    for (var j = 0; j < siteUsers.length; j++) {
      var u = siteUsers[j];
      if (u.name.toLowerCase().indexOf(keyword) !== -1 || u.phone.indexOf(keyword) !== -1) {
        filtered.push(u);
      }
    }
    siteUsers = filtered;
  }

  var ym = new Date().getFullYear() + '-' + ('0' + (new Date().getMonth()+1)).slice(-2);
  var totalUsers = siteUsers.length;
  var newThisMonth = 0;
  var blacklistedCount = 0;
  for (var k = 0; k < siteUsers.length; k++) {
    if (siteUsers[k].registeredAt && siteUsers[k].registeredAt.slice(0,7) === ym) newThisMonth++;
    if (siteUsers[k].blacklisted) blacklistedCount++;
  }

  var rows = '';
  for (var m = 0; m < siteUsers.length; m++) {
    var u = siteUsers[m];
    var regDate = u.registeredAt ? u.registeredAt.slice(0,10) : '-';
    var isBlack = !!u.blacklisted;
    var statusBadge = isBlack
      ? '<span style="display:inline-block;padding:2px 8px;background:#fee2e2;color:#dc2626;border-radius:10px;font-size:11px">已拉黑</span>'
      : '<span style="display:inline-block;padding:2px 8px;background:#d1fae5;color:#059669;border-radius:10px;font-size:11px">正常</span>';
    var blackBtn = isBlack
      ? '<button class="btn-sm" style="background:#e5e7eb;color:#374151;border:none;cursor:pointer;padding:3px 8px;border-radius:4px;font-size:12px" onclick="unblacklistUser(this.getAttribute(&quot;data-id&quot;))" data-id="' + u.id + '">解黑</button>'
      : '<button class="btn-sm" style="background:#fee2e2;color:#dc2626;border:none;cursor:pointer;padding:3px 8px;border-radius:4px;font-size:12px" onclick="blacklistUser(this.getAttribute(&quot;data-id&quot;))" data-id="' + u.id + '">拉黑</button>';
    rows += '<tr' + (isBlack ? ' style="opacity:0.6"' : '') + '>' +
      '<td>' + (m+1) + '</td>' +
      '<td style="font-weight:500">' + u.name + '</td>' +
      '<td>' + u.phone + '</td>' +
      '<td style="font-size:12px;color:#666;max-width:150px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap" title="' + (u.addr||'') + '">' + (u.addr||'-') + '</td>' +
      '<td style="text-align:right;padding-right:8px">' + (u.balance||0) + '</td>' +
      '<td style="text-align:center">' + (u.points||0) + '</td>' +
      '<td style="font-size:12px;color:#888">' + regDate + '</td>' +
      '<td style="text-align:center">' + statusBadge + '</td>' +
      '<td style="white-space:nowrap">' +
        '<button class="btn-sm btn-sm-blue" style="margin-right:3px" onclick="editSiteUser(this.getAttribute(&quot;data-id&quot;))" data-id="' + u.id + '">修改</button>' +
        '<button class="btn-sm" style="background:#fef3c7;color:#92400e;border:none;cursor:pointer;padding:3px 6px;border-radius:4px;font-size:11px;margin-right:2px" onclick="viewUserBalanceLogs(this.getAttribute(&quot;data-id&quot;))" data-id="' + u.id + '" title="余额明细">余额</button>' +
        '<button class="btn-sm" style="background:#dbeafe;color:#1e40af;border:none;cursor:pointer;padding:3px 6px;border-radius:4px;font-size:11px;margin-right:2px" onclick="viewUserPointLogs(this.getAttribute(&quot;data-id&quot;))" data-id="' + u.id + '" title="积分明细">积分</button>' +
        '<button class="btn-sm" style="background:#d1fae5;color:#065f46;border:none;cursor:pointer;padding:3px 6px;border-radius:4px;font-size:11px;margin-right:2px" onclick="viewUserWaybills(this.getAttribute(&quot;data-id&quot;))" data-id="' + u.id + '" title="运单">运单</button>' +
        '<button class="btn-sm" style="background:#ede9fe;color:#5b21b6;border:none;cursor:pointer;padding:3px 6px;border-radius:4px;font-size:11px;margin-right:2px" onclick="viewUserGbOrders(this.getAttribute(&quot;data-id&quot;))" data-id="' + u.id + '" title="带货订单">订单</button>' +
        blackBtn +
      '</td>' +
    '</tr>';
  }
  if (!rows) rows = '<tr><td colspan="9" style="text-align:center;color:#aaa;padding:20px">暂无用户数据</td></tr>';

  var html =
    '<div class="stat-row">' +
      '<div class="stat-card c-blue"><div class="label">本站用户</div><div class="value">' + totalUsers + '</div></div>' +
      '<div class="stat-card c-green"><div class="label">本月新增</div><div class="value">' + newThisMonth + '</div></div>' +
      '<div class="stat-card c-orange"><div class="label">已拉黑</div><div class="value">' + blacklistedCount + '</div></div>' +
    '</div>' +
    '<div class="panel">' +
      '<div class="panel-header" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">' +
        '<div class="panel-title">用户管理（' + currentStation + '）</div>' +
        '<div style="display:flex;gap:8px;align-items:center">' +
          '<input class="form-input" id="suKeyword" value="' + keyword + '" placeholder="搜索姓名/电话" style="width:160px;padding:5px 8px;font-size:13px">' +
          '<button class="btn btn-sm" onclick="renderContent(&quot;site-users&quot;)">搜索</button>' +
        '</div>' +
      '</div>' +
      '<div class="panel-body" style="padding:0">' +
        '<table class="data-table">' +
          '<thead><tr><th>#</th><th>姓名</th><th>电话</th><th>收货地址</th><th style="text-align:right">余额</th><th style="text-align:center">积分</th><th>注册时间</th><th style="text-align:center">状态</th><th>操作</th></tr></thead>' +
          '<tbody>' + rows + '</tbody>' +
        '</table>' +
      '</div>' +
    '</div>' +
    '<div class="modal-overlay" id="siteUserModal">' +
      '<div class="modal" style="max-width:480px">' +
        '<div class="modal-title" id="siteUserModalTitle">修改用户信息</div>' +
        '<div class="modal-body" id="siteUserModalBody"></div>' +
        '<div class="modal-footer">' +
          '<button class="btn btn-primary" onclick="saveSiteUser()">保存</button>' +
          '<button class="btn" onclick="closeModal(&quot;siteUserModal&quot;)" style="margin-left:8px">取消</button>' +
        '</div>' +
      '</div>' +
    '</div>' +
    '<div class="modal-overlay" id="userDetailModal">' +
      '<div class="modal" style="max-width:720px;width:90vw">' +
        '<div class="modal-title" id="userDetailModalTitle">明细</div>' +
        '<div class="modal-body" id="userDetailModalBody" style="max-height:60vh;overflow-y:auto"></div>' +
        '<div class="modal-footer">' +
          '<button class="btn" onclick="closeModal(&quot;userDetailModal&quot;)">关闭</button>' +
        '</div>' +
      '</div>' +
    '</div>';
  return html;
}

// ===== 站点联系方式配置 =====
function renderSiteContact() {
  var station = getCurrentStation();
  var contacts = JSON.parse(localStorage.getItem('station_contacts') || '{}');
  var cfg = contacts[station] || { qrcode: '', phone: '' };
  var isUploaded = cfg.qrcode && cfg.qrcode.indexOf('data:image/') === 0;

  var uploadAreaHtml = isUploaded
    ? '<div style="font-size:28px;margin-bottom:8px">✅</div>' +
      '<div style="font-size:13px;color:#16a34a;font-weight:600">已设置二维码图片</div>' +
      '<div style="font-size:11px;color:#aaa;margin-top:4px">点击重新上传</div>'
    : '<div style="font-size:36px;margin-bottom:8px">📤</div>' +
      '<div style="font-size:13px;color:#555">点击上传二维码图片</div>' +
      '<div style="font-size:11px;color:#aaa;margin-top:4px">支持 jpg / png / webp，建议尺寸 200×200 以上</div>';

  var urlInputVal = isUploaded ? '' : (cfg.qrcode || '');
  var urlPlaceholder = isUploaded ? '已使用本地上传图片，无需填写' : '输入图片URL地址（如 https://example.com/qr.png）';

  return '<div>' +
    '<div style="display:flex;gap:24px;flex-wrap:wrap">' +

      // 左侧：配置表单
      '<div style="flex:1;min-width:360px;background:#fff;border-radius:12px;padding:24px;box-shadow:0 1px 4px rgba(0,0,0,0.06)">' +
        '<div style="font-size:16px;font-weight:600;color:#1a1a2e;margin-bottom:4px">' + station + ' — 联系方式设置</div>' +
        '<div style="font-size:12px;color:#999;margin-bottom:20px">设置后，小程序用户可在"我的-联系客服"中查看</div>' +

        // 上传二维码图片
        '<div class="form-group" style="margin-bottom:16px">' +
          '<label class="form-label">上传微信二维码</label>' +
          '<div id="contactQrUpload" style="border:2px dashed #d0d0d0;border-radius:12px;padding:20px;text-align:center;cursor:pointer;background:#fafafa;transition:all 0.2s" ' +
               'onclick="document.getElementById(\'contactQrFile\').click()" ' +
               'onmouseover="this.style.borderColor=\'#e8521a\';this.style.background=\'#fff5f0\'" ' +
               'onmouseout="this.style.borderColor=\'#d0d0d0\';this.style.background=\'#fafafa\'">' +
            uploadAreaHtml +
          '</div>' +
          '<input type="file" id="contactQrFile" accept="image/*" style="display:none" onchange="handleContactQrUpload(event)">' +
          '<div style="font-size:11px;color:#aaa;margin-top:4px">点击上方区域选择本地二维码图片上传，自动转换存储</div>' +
        '</div>' +

        // 或粘贴图片地址
        '<div class="form-group" style="margin-bottom:20px">' +
          '<label class="form-label">或粘贴图片地址</label>' +
          '<input type="text" id="contactQrcode" class="form-input" value="' + urlInputVal + '" placeholder="' + urlPlaceholder + '" oninput="previewSiteContactQr()">' +
          '<div style="font-size:11px;color:#aaa;margin-top:4px">也可直接粘贴图片链接地址（上传和链接二选一即可）</div>' +
        '</div>' +

        // 二维码预览
        '<div style="margin-bottom:20px">' +
          '<div style="font-size:13px;color:#666;margin-bottom:8px">二维码预览</div>' +
          '<div style="width:180px;height:180px;border:2px dashed #e5e5e5;border-radius:12px;display:flex;align-items:center;justify-content:center;overflow:hidden;background:#fafafa">' +
            '<div id="contactQrPreviewPlaceholder" style="text-align:center;color:#ccc;' + (cfg.qrcode ? 'display:none' : '') + '">' +
              '<div style="font-size:40px;margin-bottom:4px">📷</div>' +
              '<div style="font-size:12px">预览区域</div>' +
            '</div>' +
            '<img id="contactQrPreview" src="' + (cfg.qrcode || '') + '" alt="预览" style="width:100%;height:100%;object-fit:cover;' + (cfg.qrcode ? '' : 'display:none') + '">' +
          '</div>' +
        '</div>' +

        // 电话号码
        '<div class="form-group" style="margin-bottom:20px">' +
          '<label class="form-label">联系电话</label>' +
          '<input type="text" id="contactPhone" class="form-input" value="' + (cfg.phone || '') + '" placeholder="输入联系电话（如 0539-1234567 或手机号）">' +
        '</div>' +

        // 保存按钮
        '<button class="btn btn-primary" style="padding:10px 32px;font-size:14px" onclick="saveSiteContact()">💾 保存配置</button>' +
        '<span style="margin-left:12px;font-size:12px;color:#16a34a;display:none" id="contactSaveTip">✅ 已保存</span>' +
      '</div>' +

      // 右侧：手机预览
      '<div style="width:320px;flex-shrink:0">' +
        '<div style="font-size:14px;font-weight:600;color:#1a1a2e;margin-bottom:12px">📱 小程序端预览效果</div>' +
        '<div style="background:#fff;border-radius:16px;padding:0;box-shadow:0 2px 12px rgba(0,0,0,0.1);overflow:hidden;border:1px solid #e5e5e5">' +
          // 模拟 header
          '<div style="background:linear-gradient(135deg,#e8521a,#ff6b35);padding:20px 16px;text-align:center">' +
            '<div style="font-size:20px;color:#fff;font-weight:600">📞 联系客服</div>' +
            '<div style="font-size:11px;color:rgba(255,255,255,0.7);margin-top:2px">站点管理员联系方式</div>' +
          '</div>' +
          '<div style="padding:16px">' +
            // QR 区域
            '<div style="text-align:center;margin-bottom:16px">' +
              '<div style="font-size:12px;color:#666;margin-bottom:8px">微信扫码联系</div>' +
              '<div style="width:140px;height:140px;margin:0 auto;border-radius:8px;background:#f7f7f7;display:flex;align-items:center;justify-content:center;overflow:hidden">' +
                '<img id="contactMobileQr" src="' + (cfg.qrcode || '') + '" alt="" style="width:100%;height:100%;object-fit:cover;' + (cfg.qrcode ? '' : 'display:none') + '">' +
                '<div id="contactMobileQrPlaceholder" style="text-align:center;color:#ccc;' + (cfg.qrcode ? 'display:none' : '') + '">' +
                  '<div style="font-size:32px">📷</div>' +
                  '<div style="font-size:11px">暂未设置</div>' +
                '</div>' +
              '</div>' +
            '</div>' +
            // 电话区域
            '<div style="text-align:center">' +
              '<div style="font-size:12px;color:#666;margin-bottom:8px">电话联系</div>' +
              '<div style="background:linear-gradient(135deg,#e8521a,#ff6b35);color:#fff;padding:10px;border-radius:8px;font-size:14px;font-weight:600" id="contactMobilePhone">' + (cfg.phone || '暂未设置') + '</div>' +
            '</div>' +
          '</div>' +
          '<div style="background:#f7f7f7;padding:8px;text-align:center;font-size:10px;color:#aaa">' + station + '</div>' +
        '</div>' +
      '</div>' +

    '</div>' +
  '</div>';
}

function handleContactQrUpload(e) {
  var file = e.target.files[0];
  if (!file) return;
  var reader = new FileReader();
  reader.onload = function(ev) {
    var dataUrl = ev.target.result;
    // 保存到临时变量，供 saveSiteContact 使用
    window._contactQrDataUrl = dataUrl;

    // 更新所有预览
    var preview = document.getElementById('contactQrPreview');
    var placeholder = document.getElementById('contactQrPreviewPlaceholder');
    var mobileQr = document.getElementById('contactMobileQr');
    var mobilePlaceholder = document.getElementById('contactMobileQrPlaceholder');
    if (preview) { preview.src = dataUrl; preview.style.display = 'block'; }
    if (placeholder) placeholder.style.display = 'none';
    if (mobileQr) { mobileQr.src = dataUrl; mobileQr.style.display = 'block'; }
    if (mobilePlaceholder) mobilePlaceholder.style.display = 'none';

    // 清空 URL 输入框（上传优先）
    var urlInput = document.getElementById('contactQrcode');
    if (urlInput) { urlInput.value = ''; urlInput.placeholder = '已使用本地上传图片，无需填写'; }

    // 更新上传区域显示
    var upload = document.getElementById('contactQrUpload');
    if (upload) {
      upload.innerHTML = '<div style="font-size:28px;margin-bottom:8px">✅</div>' +
        '<div style="font-size:13px;color:#16a34a;font-weight:600">已选择：' + file.name + '</div>' +
        '<div style="font-size:11px;color:#aaa;margin-top:4px">点击重新上传</div>';
    }
  };
  reader.readAsDataURL(file);
}

function previewSiteContactQr() {
  var url = document.getElementById('contactQrcode').value.trim();
  var preview = document.getElementById('contactQrPreview');
  var placeholder = document.getElementById('contactQrPreviewPlaceholder');
  var mobileQr = document.getElementById('contactMobileQr');
  var mobilePlaceholder = document.getElementById('contactMobileQrPlaceholder');
  if (url) {
    // 使用URL时，清除上传的临时数据
    window._contactQrDataUrl = null;
    if (preview) { preview.src = url; preview.style.display = 'block'; }
    if (placeholder) placeholder.style.display = 'none';
    if (mobileQr) { mobileQr.src = url; mobileQr.style.display = 'block'; }
    if (mobilePlaceholder) mobilePlaceholder.style.display = 'none';
  } else {
    // 检查是否有上传的图片
    if (window._contactQrDataUrl) {
      if (preview) { preview.src = window._contactQrDataUrl; preview.style.display = 'block'; }
      if (placeholder) placeholder.style.display = 'none';
      if (mobileQr) { mobileQr.src = window._contactQrDataUrl; mobileQr.style.display = 'block'; }
      if (mobilePlaceholder) mobilePlaceholder.style.display = 'none';
    } else {
      if (preview) preview.style.display = 'none';
      if (placeholder) placeholder.style.display = 'block';
      if (mobileQr) mobileQr.style.display = 'none';
      if (mobilePlaceholder) mobilePlaceholder.style.display = 'block';
    }
  }
}

function saveSiteContact() {
  var station = getCurrentStation();
  // 优先使用上传的 base64 图片，其次使用 URL 输入
  var qrcode = window._contactQrDataUrl || document.getElementById('contactQrcode').value.trim();
  var phone = document.getElementById('contactPhone').value.trim();
  var contacts = JSON.parse(localStorage.getItem('station_contacts') || '{}');
  contacts[station] = { qrcode: qrcode, phone: phone };
  localStorage.setItem('station_contacts', JSON.stringify(contacts));

  // 清除上传临时数据
  window._contactQrDataUrl = null;

  // 更新右侧预览
  var mobileQr = document.getElementById('contactMobileQr');
  var mobilePlaceholder = document.getElementById('contactMobileQrPlaceholder');
  var mobilePhone = document.getElementById('contactMobilePhone');
  if (qrcode) {
    if (mobileQr) { mobileQr.src = qrcode; mobileQr.style.display = 'block'; }
    if (mobilePlaceholder) mobilePlaceholder.style.display = 'none';
  } else {
    if (mobileQr) mobileQr.style.display = 'none';
    if (mobilePlaceholder) mobilePlaceholder.style.display = 'block';
  }
  if (mobilePhone) mobilePhone.textContent = phone || '暂未设置';

  // 保存后更新上传区域状态
  if (qrcode) {
    var upload = document.getElementById('contactQrUpload');
    if (upload && qrcode.indexOf('data:image/') === 0) {
      upload.innerHTML = '<div style="font-size:28px;margin-bottom:8px">✅</div>' +
        '<div style="font-size:13px;color:#16a34a;font-weight:600">已设置二维码图片</div>' +
        '<div style="font-size:11px;color:#aaa;margin-top:4px">点击重新上传</div>';
    }
  }

  // 显示保存成功提示
  var tip = document.getElementById('contactSaveTip');
  if (tip) { tip.style.display = 'inline'; setTimeout(function() { tip.style.display = 'none'; }, 2000); }
}

function getCurrentStation() {
  var sel = document.getElementById('roleSelect');
  if (!sel) return '费县站';
  if (sel.value === 'site') return '费县站';
  return '费县站';
}

// 编辑用户弹窗
function editSiteUser(id) {
  var users = JSON.parse(localStorage.getItem('ht_users') || '[]');
  var u = null;
  for (var i = 0; i < users.length; i++) {
    if (users[i].id === id) { u = users[i]; break; }
  }
  if (!u) return;
  var regDate = u.registeredAt ? u.registeredAt.replace('T',' ').slice(0,16) : '-';
  var isBlack = !!u.blacklisted;
  document.getElementById('siteUserModalBody').innerHTML =
    '<input type="hidden" id="editUserId" value="' + u.id + '">' +
    '<div style="display:grid;grid-template-columns:80px 1fr;gap:10px 12px;align-items:center">' +
      '<label style="font-size:13px;color:#555;text-align:right">姓名</label>' +
      '<input class="form-input" id="editUserName" value="' + (u.name||'') + '" style="padding:6px 10px;font-size:14px">' +
      '<label style="font-size:13px;color:#555;text-align:right">电话</label>' +
      '<input class="form-input" id="editUserPhone" value="' + (u.phone||'') + '" style="padding:6px 10px;font-size:14px">' +
      '<label style="font-size:13px;color:#555;text-align:right">收货地址</label>' +
      '<textarea class="form-input" id="editUserAddr" rows="2" style="padding:6px 10px;font-size:14px;resize:vertical">' + (u.addr||'') + '</textarea>' +
      '<label style="font-size:13px;color:#555;text-align:right">账户余额</label>' +
      '<input class="form-input" id="editUserBalance" type="number" min="0" value="' + (u.balance||0) + '" style="padding:6px 10px;font-size:14px">' +
      '<label style="font-size:13px;color:#555;text-align:right">积分</label>' +
      '<input class="form-input" id="editUserPoints" type="number" min="0" value="' + (u.points||0) + '" style="padding:6px 10px;font-size:14px">' +
      '<label style="font-size:13px;color:#555;text-align:right">所属站点</label>' +
      '<input class="form-input" id="editUserStation" value="' + (u.station||'') + '" style="padding:6px 10px;font-size:14px">' +
      '<label style="font-size:13px;color:#555;text-align:right">注册时间</label>' +
      '<div style="font-size:13px;color:#888;padding:6px 0">' + regDate + '</div>' +
      '<label style="font-size:13px;color:#555;text-align:right">账号状态</label>' +
      '<div style="display:flex;align-items:center;gap:8px;padding:4px 0">' +
        (isBlack
          ? '<span style="display:inline-block;padding:2px 10px;background:#fee2e2;color:#dc2626;border-radius:10px;font-size:12px">已拉黑</span>' +
            '<button class="btn-sm" style="background:#e5e7eb;color:#374151;border:none;cursor:pointer;padding:4px 10px;border-radius:4px;font-size:12px" onclick="unblacklistUser(&quot;' + u.id + '&quot;)">解除拉黑</button>'
          : '<span style="display:inline-block;padding:2px 10px;background:#d1fae5;color:#059669;border-radius:10px;font-size:12px">正常</span>' +
            '<button class="btn-sm" style="background:#fee2e2;color:#dc2626;border:none;cursor:pointer;padding:4px 10px;border-radius:4px;font-size:12px" onclick="blacklistUser(&quot;' + u.id + '&quot;)">拉黑此用户</button>') +
      '</div>' +
    '</div>';
  openModal('siteUserModal');
}

// 保存用户修改
function saveSiteUser() {
  var id = document.getElementById('editUserId').value;
  var name = document.getElementById('editUserName').value.trim();
  var phone = document.getElementById('editUserPhone').value.trim();
  var addr = document.getElementById('editUserAddr').value.trim();
  var balance = parseFloat(document.getElementById('editUserBalance').value) || 0;
  var points = parseInt(document.getElementById('editUserPoints').value) || 0;
  var station = document.getElementById('editUserStation').value.trim();
  if (!name || !phone) { alert('姓名和电话不能为空'); return; }
  var users = JSON.parse(localStorage.getItem('ht_users') || '[]');
  for (var i = 0; i < users.length; i++) {
    if (users[i].id === id) {
      users[i].name = name;
      users[i].phone = phone;
      users[i].addr = addr;
      users[i].balance = balance;
      users[i].points = points;
      users[i].station = station;
      break;
    }
  }
  localStorage.setItem('ht_users', JSON.stringify(users));
  closeModal('siteUserModal');
  renderContent('site-users');
}

// 拉黑用户
function blacklistUser(id) {
  showAdminConfirm('确定要拉黑该用户吗？<br><small style="color:#e8521a">拉黑后该用户将无法进入小程序</small>', function() {
    var users = JSON.parse(localStorage.getItem('ht_users') || '[]');
    for (var i = 0; i < users.length; i++) {
      if (users[i].id === id) { users[i].blacklisted = true; break; }
    }
    localStorage.setItem('ht_users', JSON.stringify(users));
    closeModal('siteUserModal');
    renderContent('site-users');
  });
}

// 解除拉黑
function unblacklistUser(id) {
  showAdminConfirm('确定要解除该用户的拉黑状态吗？', function() {
    var users = JSON.parse(localStorage.getItem('ht_users') || '[]');
    for (var i = 0; i < users.length; i++) {
      if (users[i].id === id) { users[i].blacklisted = false; break; }
    }
    localStorage.setItem('ht_users', JSON.stringify(users));
    closeModal('siteUserModal');
    renderContent('site-users');
  });
}

// ===== 用户明细数据（模拟） =====
var balanceLogData = {
  'U001': [
    {time:'2026-05-08 09:30', type:'充值', amount:'+200.00', balance:700, remark:'微信充值'},
    {time:'2026-05-07 14:20', type:'运费抵扣', amount:'-47.50', balance:500, remark:'运单HT060701运费抵扣'},
    {time:'2026-05-06 11:00', type:'中奖', amount:'+86.00', balance:547.50, remark:'运单HT060703中奖充入余额'},
    {time:'2026-05-05 08:30', type:'运费抵扣', amount:'-35.00', balance:461.50, remark:'运单HT060705运费抵扣'},
    {time:'2026-05-04 16:00', type:'充值', amount:'+300.00', balance:496.50, remark:'微信充值'},
    {time:'2026-05-01 10:00', type:'注册赠送', amount:'+100.00', balance:196.50, remark:'新用户注册赠送'},
  ],
  'U002': [
    {time:'2026-05-07 09:00', type:'运费抵扣', amount:'-52.00', balance:200, remark:'运单HT060702运费抵扣'},
    {time:'2026-05-05 15:00', type:'充值', amount:'+252.00', balance:252, remark:'微信充值'},
    {time:'2026-05-03 11:00', type:'中奖', amount:'+0.00', balance:0, remark:'未中奖'},
    {time:'2026-05-02 08:00', type:'充值', amount:'+200.00', balance:0, remark:'微信充值'},
  ],
  'U003': [
    {time:'2026-05-08 10:00', type:'充值', amount:'+500.00', balance:1000, remark:'微信充值'},
    {time:'2026-05-07 16:00', type:'运费抵扣', amount:'-47.00', balance:500, remark:'运单HT060703运费抵扣'},
    {time:'2026-05-06 09:00', type:'中奖', amount:'+86.00', balance:547, remark:'运单HT060701中奖充入余额'},
    {time:'2026-05-05 14:00', type:'运费抵扣', amount:'-35.00', balance:461, remark:'运单HT060705运费抵扣'},
    {time:'2026-05-04 08:00', type:'充值', amount:'+300.00', balance:496, remark:'微信充值'},
    {time:'2026-05-03 10:00', type:'中奖', amount:'+128.00', balance:196, remark:'运单HT060706中奖'},
    {time:'2026-05-01 08:00', type:'注册赠送', amount:'+100.00', balance:68, remark:'新用户注册赠送'},
  ],
  'U004': [
    {time:'2026-05-06 10:00', type:'充值', amount:'+300.00', balance:300, remark:'微信充值'},
  ],
  'U005': [
    {time:'2026-05-07 09:00', type:'运费抵扣', amount:'-86.00', balance:450, remark:'运单HT060701运费抵扣'},
    {time:'2026-05-05 14:00', type:'充值', amount:'+536.00', balance:536, remark:'微信充值'},
    {time:'2026-05-03 10:00', type:'中奖', amount:'+52.00', balance:0, remark:'运单HT060702中奖'},
    {time:'2026-05-01 08:00', type:'充值', amount:'+200.00', balance:0, remark:'微信充值'},
  ],
  'U006': [
    {time:'2026-05-05 11:00', type:'充值', amount:'+150.00', balance:150, remark:'微信充值'},
  ],
};

var pointLogData = {
  'U001': [
    {time:'2026-05-08 08:30', change:'+0.50', points:120, remark:'每日签到'},
    {time:'2026-05-07 09:00', change:'+0.50', points:119.50, remark:'每日签到'},
    {time:'2026-05-06 08:30', change:'+0.50', points:119, remark:'每日签到'},
    {time:'2026-05-05 10:00', change:'-12.50', points:118.50, remark:'运单HT060701积分抵扣，中断签到积分清零'},
    {time:'2026-05-04 08:30', change:'+0.50', points:131, remark:'每日签到'},
    {time:'2026-05-03 08:30', change:'+0.50', points:130.50, remark:'每日签到'},
    {time:'2026-05-02 08:30', change:'+0.50', points:130, remark:'每日签到'},
    {time:'2026-05-01 08:30', change:'+0.50', points:129.50, remark:'每日签到'},
  ],
  'U002': [
    {time:'2026-05-07 08:30', change:'+0.50', points:80, remark:'每日签到'},
    {time:'2026-05-06 08:30', change:'+0.50', points:79.50, remark:'每日签到'},
    {time:'2026-05-05 08:30', change:'+0.50', points:79, remark:'每日签到'},
    {time:'2026-05-04 08:30', change:'+0.50', points:78.50, remark:'每日签到'},
  ],
  'U003': [
    {time:'2026-05-08 08:30', change:'+0.50', points:210, remark:'每日签到'},
    {time:'2026-05-07 08:30', change:'+0.50', points:209.50, remark:'每日签到'},
    {time:'2026-05-06 08:30', change:'+0.50', points:209, remark:'每日签到'},
    {time:'2026-05-05 08:30', change:'+0.50', points:208.50, remark:'每日签到'},
    {time:'2026-05-04 08:30', change:'+0.50', points:208, remark:'每日签到'},
    {time:'2026-05-03 08:30', change:'+0.50', points:207.50, remark:'每日签到'},
    {time:'2026-05-02 08:30', change:'+0.50', points:207, remark:'每日签到'},
    {time:'2026-05-01 08:30', change:'+0.50', points:206.50, remark:'每日签到'},
  ],
  'U004': [
    {time:'2026-05-06 08:30', change:'+0.50', points:50, remark:'每日签到'},
    {time:'2026-05-05 08:30', change:'+0.50', points:49.50, remark:'每日签到'},
  ],
  'U005': [
    {time:'2026-05-07 08:30', change:'+0.50', points:95, remark:'每日签到'},
    {time:'2026-05-06 08:30', change:'+0.50', points:94.50, remark:'每日签到'},
    {time:'2026-05-05 08:30', change:'+0.50', points:94, remark:'每日签到'},
  ],
  'U006': [
    {time:'2026-05-04 08:30', change:'+0.50', points:40, remark:'每日签到'},
  ],
};

// 带货订单数据 — 从 localStorage 读取（与小程序共享 ht_gb_orders）
var gbOrderData = (function() {
  try {
    var raw = localStorage.getItem('ht_gb_orders');
    if (raw) {
      var arr = JSON.parse(raw);
      if (Array.isArray(arr) && arr.length > 0) {
        // 数据迁移：为已完成的订单补齐签收时间
        var _migrated = false;
        for (var _mi = 0; _mi < arr.length; _mi++) {
          if (arr[_mi].status === 'done' && !arr[_mi].receiveTime) {
            arr[_mi].receiveTime = arr[_mi].shipTime || new Date().toLocaleString('zh-CN', {hour12:false});
            arr[_mi].receiveType = 'auto';
            _migrated = true;
          }
        }
        if (_migrated) {
          try { localStorage.setItem('ht_gb_orders', JSON.stringify(arr)); } catch(e) {}
        }
        return arr;
      }
    }
  } catch(e) {}
  // 首次使用：写入种子数据
  var defaults = [
    { id:'GBO20260510001', productId:1, name:'日照绿茶·明前龙井', emoji:'🍵', spec:'250g/盒', qty:2, price:68, status:'done', orderTime:'2026-05-10 09:22', shipTime:'2026-05-13 14:00', shipNo:'SF1234567890', receiveTime:'2026/5/14 10:35:12', receiveType:'manual', addr:'费县建设路88号亨通物流园', userName:'张明', userStation:'费县站' },
    { id:'GBO20260504003', productId:7, name:'沂蒙老区花生油',     emoji:'🥜', spec:'2.5L/桶', qty:1, price:79, status:'done', orderTime:'2026-05-04 09:15', shipTime:'2026-05-06 10:00', shipNo:'SF9876543210', receiveTime:'2026/5/8 06:30:00', receiveType:'auto', addr:'费县建设路88号亨通物流园', userName:'张明', userStation:'费县站' },
    { id:'GBO20260502008', productId:8, name:'兰陵美酒·兰陵王',   emoji:'🍶', spec:'500ml/瓶', qty:1, price:158, status:'done', orderTime:'2026-05-02 14:20', shipTime:'2026-05-04 16:00', shipNo:'YT1122334455', receiveTime:'2026/5/6 08:12:35', receiveType:'manual', addr:'费县建设路88号亨通物流园', userName:'张明', userStation:'费县站' },
    { id:'GBO20260507001', productId:6, name:'蒙山蜂蜜·土蜂蜜',   emoji:'🍯', spec:'500g/罐', qty:2, price:58, status:'pending', orderTime:'2026-05-07 11:00', shipTime:null, shipNo:null, addr:'兰山区沂蒙路45号', userName:'王强', userStation:'费县站' },
    { id:'GBO20260505010', productId:1, name:'日照绿茶·明前龙井', emoji:'🍵', spec:'100g/盒', qty:3, price:68, status:'loaded', orderTime:'2026-05-05 16:30', shipTime:'2026-05-08 09:00', shipNo:'ZT9988776655', addr:'兰山区沂蒙路45号', userName:'王强', userStation:'费县站' },
    { id:'GBO20260506005', productId:5, name:'临沂煎饼礼盒装',     emoji:'🥞', spec:'10包/盒', qty:3, price:29, status:'pending', orderTime:'2026-05-06 15:40', shipTime:null, shipNo:null, addr:'费县建设路12号', userName:'赵丽', userStation:'费县站' },
  ];
  localStorage.setItem('ht_gb_orders', JSON.stringify(defaults));
  return defaults;
})();

// ===== 用户明细查看函数 =====
function _getUserInfo(id) {
  var users = JSON.parse(localStorage.getItem('ht_users') || '[]');
  for (var i = 0; i < users.length; i++) {
    if (users[i].id === id) return users[i];
  }
  return null;
}

function _showDetailModal(title, bodyHtml) {
  var modal = document.getElementById('userDetailModal');
  if (!modal) return;
  document.getElementById('userDetailModalTitle').textContent = title;
  document.getElementById('userDetailModalBody').innerHTML = bodyHtml;
  openModal('userDetailModal');
}

// 余额明细
function viewUserBalanceLogs(id) {
  var u = _getUserInfo(id);
  if (!u) return;
  var logs = balanceLogData[id] || [];
  var rows = '';
  for (var i = 0; i < logs.length; i++) {
    var l = logs[i];
    var amtColor = l.amount.indexOf('+') === 0 ? '#16a34a' : '#dc2626';
    rows += '<tr>' +
      '<td style="font-size:12px;color:#888">' + l.time + '</td>' +
      '<td>' + l.type + '</td>' +
      '<td style="color:' + amtColor + ';font-weight:500">' + l.amount + '</td>' +
      '<td style="color:#666">¥' + l.balance.toFixed(2) + '</td>' +
      '<td style="font-size:12px;color:#888;max-width:180px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + l.remark + '</td>' +
    '</tr>';
  }
  if (!rows) rows = '<tr><td colspan="5" style="text-align:center;color:#aaa;padding:16px">暂无余额变动记录</td></tr>';
  var html =
    '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;padding:10px 14px;background:#f0fdf4;border-radius:8px">' +
      '<span style="font-size:13px;color:#555">当前余额</span>' +
      '<span style="font-size:20px;font-weight:600;color:#d97706">¥' + (u.balance||0).toFixed(2) + '</span>' +
    '</div>' +
    '<table class="data-table">' +
      '<thead><tr><th>时间</th><th>类型</th><th>变动</th><th>余额</th><th>备注</th></tr></thead>' +
      '<tbody>' + rows + '</tbody>' +
    '</table>';
  _showDetailModal(u.name + ' — 余额明细', html);
}

// 积分明细
function viewUserPointLogs(id) {
  var u = _getUserInfo(id);
  if (!u) return;
  var logs = pointLogData[id] || [];
  var rows = '';
  for (var i = 0; i < logs.length; i++) {
    var l = logs[i];
    var chgColor = l.change.indexOf('+') === 0 ? '#16a34a' : '#dc2626';
    rows += '<tr>' +
      '<td style="font-size:12px;color:#888">' + l.time + '</td>' +
      '<td style="color:' + chgColor + ';font-weight:500">' + l.change + '</td>' +
      '<td style="color:#2563eb">¥' + l.points.toFixed(2) + '</td>' +
      '<td style="font-size:12px;color:#888">' + l.remark + '</td>' +
    '</tr>';
  }
  if (!rows) rows = '<tr><td colspan="4" style="text-align:center;color:#aaa;padding:16px">暂无积分变动记录</td></tr>';
  var html =
    '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;padding:10px 14px;background:#eff6ff;border-radius:8px">' +
      '<span style="font-size:13px;color:#555">当前积分</span>' +
      '<span style="font-size:20px;font-weight:600;color:#2563eb">¥' + (u.points||0).toFixed(2) + '</span>' +
    '</div>' +
    '<table class="data-table">' +
      '<thead><tr><th>时间</th><th>变动</th><th>积分余额</th><th>备注</th></tr></thead>' +
      '<tbody>' + rows + '</tbody>' +
    '</table>';
  _showDetailModal(u.name + ' — 积分明细', html);
}

// 运单记录
function viewUserWaybills(id) {
  var u = _getUserInfo(id);
  if (!u) return;
  // 从 waybillData 中筛选该用户作为发货人的运单
  var found = [];
  var stations = Object.keys(waybillData);
  for (var s = 0; s < stations.length; s++) {
    var orders = waybillData[stations[s]];
    for (var j = 0; j < orders.length; j++) {
      if (orders[j].sender === u.name) found.push({waybill: orders[j], station: stations[s]});
    }
  }
  var rows = '';
  for (var i = 0; i < found.length; i++) {
    var f = found[i];
    var o = f.waybill;
    var stColor = o.status === '待装车' ? '#f59e0b' : (o.status === '已装车' ? '#2563eb' : '#16a34a');
    var stBg = o.status === '待装车' ? '#fffbeb' : (o.status === '已装车' ? '#eff6ff' : '#f0fdf4');
    rows += '<tr>' +
      '<td style="font-family:monospace;color:#2563eb;font-size:12px">' + o.id + '</td>' +
      '<td><span class="tag tag-gray">' + f.station + '</span></td>' +
      '<td>' + o.receiver + '</td>' +
      '<td style="color:#888;font-size:12px">' + o.phone + '</td>' +
      '<td>' + o.goods + '</td>' +
      '<td style="text-align:center">' + o.qty + '</td>' +
      '<td style="color:#d97706;font-weight:500">¥' + o.freight + '</td>' +
      '<td><span class="tag ' + (o.pay === '到付' ? 'tag-orange' : (o.pay === '月结' ? 'tag-gray' : 'tag-blue')) + '">' + o.pay + '</span></td>' +
      '<td style="font-size:11px;color:#888;max-width:100px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap" title="' + (o.remark||'') + '">' + (o.remark||'-') + '</td>' +
      '<td style="font-size:12px;color:#888">' + (o.createdAt||'-') + '</td>' +
      '<td><span style="display:inline-block;padding:2px 8px;background:' + stBg + ';color:' + stColor + ';border-radius:10px;font-size:11px">' + (o.status||'待装车') + '</span></td>' +
    '</tr>';
  }
  if (!rows) rows = '<tr><td colspan="11" style="text-align:center;color:#aaa;padding:16px">暂无运单记录</td></tr>';
  var totalFreight = 0, totalQty = 0;
  for (var k = 0; k < found.length; k++) {
    totalFreight += found[k].waybill.freight;
    totalQty += found[k].waybill.qty;
  }
  var html =
    '<div style="display:flex;gap:12px;margin-bottom:12px">' +
      '<div style="flex:1;padding:10px 14px;background:#f0fdf4;border-radius:8px">' +
        '<div style="font-size:12px;color:#888">运单数</div>' +
        '<div style="font-size:20px;font-weight:600;color:#16a34a">' + found.length + '</div>' +
      '</div>' +
      '<div style="flex:1;padding:10px 14px;background:#fffbeb;border-radius:8px">' +
        '<div style="font-size:12px;color:#888">总件数</div>' +
        '<div style="font-size:20px;font-weight:600;color:#d97706">' + totalQty + '</div>' +
      '</div>' +
      '<div style="flex:1;padding:10px 14px;background:#eff6ff;border-radius:8px">' +
        '<div style="font-size:12px;color:#888">总运费</div>' +
        '<div style="font-size:20px;font-weight:600;color:#2563eb">¥' + totalFreight + '</div>' +
      '</div>' +
    '</div>' +
    '<div class="panel-body" style="padding:0;overflow-x:auto">' +
    '<table class="data-table">' +
      '<thead><tr><th>运单号</th><th>站点</th><th>收货方</th><th>收货电话</th><th>货物</th><th style="text-align:center">件数</th><th>运费</th><th>付款</th><th>备注</th><th>制单时间</th><th>状态</th></tr></thead>' +
      '<tbody>' + rows + '</tbody>' +
    '</table>' +
    '</div>';
  _showDetailModal(u.name + ' — 运单记录', html);
}

// 带货订单
function viewUserGbOrders(id) {
  var u = _getUserInfo(id);
  if (!u) return;
  // 按用户名过滤（gbOrderData 是数组，含 userName 字段）
  var orders = [];
  for (var i = 0; i < gbOrderData.length; i++) {
    if (gbOrderData[i].userName === u.name) orders.push(gbOrderData[i]);
  }
  var rows = '';
  for (var i = 0; i < orders.length; i++) {
    var o = orders[i];
    var statusLabel = o.status === 'pending' ? '待发货' : (o.status === 'loaded' ? '已装车' : (o.status === 'delivering' ? '派送中' : '已完成'));
    var stColor = o.status === 'pending' ? '#f59e0b' : (o.status === 'loaded' ? '#2563eb' : (o.status === 'delivering' ? '#7c3aed' : '#16a34a'));
    var stBg = o.status === 'pending' ? '#fffbeb' : (o.status === 'loaded' ? '#eff6ff' : (o.status === 'delivering' ? '#f5f3ff' : '#f0fdf4'));
    rows += '<tr>' +
      '<td style="font-family:monospace;color:#7c3aed;font-size:12px">' + o.id + '</td>' +
      '<td>' + o.name + '</td>' +
      '<td style="color:#888;font-size:12px">' + (o.spec||'-') + '</td>' +
      '<td style="text-align:center">' + o.qty + '</td>' +
      '<td style="color:#d97706;font-weight:500">¥' + (o.price * o.qty).toFixed(2) + '</td>' +
      '<td><span style="display:inline-block;padding:2px 8px;background:' + stBg + ';color:' + stColor + ';border-radius:10px;font-size:11px">' + statusLabel + '</span></td>' +
      '<td style="font-size:12px;color:#888">' + o.orderTime + '</td>' +
    '</tr>';
  }
  if (!rows) rows = '<tr><td colspan="7" style="text-align:center;color:#aaa;padding:16px">暂无带货订单</td></tr>';
  var totalAmt = 0;
  for (var k = 0; k < orders.length; k++) totalAmt += orders[k].price * orders[k].qty;
  var html =
    '<div style="display:flex;gap:12px;margin-bottom:12px">' +
      '<div style="flex:1;padding:10px 14px;background:#f5f3ff;border-radius:8px">' +
        '<div style="font-size:12px;color:#888">订单数</div>' +
        '<div style="font-size:20px;font-weight:600;color:#7c3aed">' + orders.length + '</div>' +
      '</div>' +
      '<div style="flex:1;padding:10px 14px;background:#fffbeb;border-radius:8px">' +
        '<div style="font-size:12px;color:#888">订单总额</div>' +
        '<div style="font-size:20px;font-weight:600;color:#d97706">¥' + totalAmt.toFixed(2) + '</div>' +
      '</div>' +
    '</div>' +
    '<table class="data-table">' +
      '<thead><tr><th>订单号</th><th>商品</th><th>规格</th><th style="text-align:center">数量</th><th>金额</th><th>状态</th><th>下单时间</th></tr></thead>' +
      '<tbody>' + rows + '</tbody>' +
    '</table>';
  _showDetailModal(u.name + ' — 带货订单', html);
}


// Init
// Init
renderNav();
renderContent('dashboard');
// 初始化 ht_users（模拟本站及其他站点用户数据）
(function initUsers() {
  // 强制重置（开发阶段，后续可删除此行）
  localStorage.removeItem('ht_users');
  var users = [
    { id:'U001', name:'张明', phone:'13700137001', station:'费县站', addr:'山东省临沂市兰山区商城路88号亨通物流园3号楼', balance:500, points:120, registeredAt:'2026-04-10T08:30:00.000Z', blacklisted:false },
    { id:'U002', name:'李芳', phone:'13800138002', station:'费县站', addr:'山东省临沂市兰山区解放路162号', balance:200, points:80, registeredAt:'2026-04-15T10:15:00.000Z', blacklisted:true },
    { id:'U003', name:'王强', phone:'13900139003', station:'费县站', addr:'山东省临沂市兰山区沂蒙路45号', balance:1000, points:210, registeredAt:'2026-05-01T09:00:00.000Z', blacklisted:false },
    { id:'U004', name:'赵丽', phone:'13500135004', station:'费县站', addr:'山东省临沂市费县建设路12号', balance:300, points:50, registeredAt:'2026-05-05T14:20:00.000Z', blacklisted:false },
    { id:'U005', name:'刘伟', phone:'13600136005', station:'平邑站', addr:'山东省临沂市平邑县蒙山大道8号', balance:450, points:95, registeredAt:'2026-04-20T11:00:00.000Z', blacklisted:false },
    { id:'U006', name:'孙娜', phone:'13700137006', station:'蒙阴站', addr:'山东省临沂市蒙阴县新城路33号', balance:150, points:40, registeredAt:'2026-05-03T16:45:00.000Z', blacklisted:false },
  ];
  localStorage.setItem('ht_users', JSON.stringify(users));
})();

// 初始化团购商品数据到 localStorage 并渲染表格
getGbProducts();
refreshAdminGbTable();
renderCategoryDropdowns();

// 商品表格按钮：已在 refreshAdminGbTable() 中通过 onclick 内联绑定

