// Fyers API Automated Trading System Mockup - Interactive Logic

// Initial mock positions
let positions = [
  {
    id: 1,
    symbol: 'RELIANCE-EQ',
    exchange: 'NSE',
    type: 'BUY',
    product: 'INTRADAY',
    qty: 100,
    entryPrice: 2450.50,
    ltp: 2465.30,
    sl: 2430.00,
    tp: 2490.00,
    mode: 'PAPER'
  },
  {
    id: 2,
    symbol: 'TCS-EQ',
    exchange: 'NSE',
    type: 'SELL',
    product: 'INTRADAY',
    qty: 50,
    entryPrice: 3820.00,
    ltp: 3804.10,
    sl: 3850.00,
    tp: 3750.00,
    mode: 'PAPER'
  },
  {
    id: 3,
    symbol: 'INFY-EQ',
    exchange: 'NSE',
    type: 'BUY',
    product: 'INTRADAY',
    qty: 150,
    entryPrice: 1480.00,
    ltp: 1493.45,
    sl: 1465.00,
    tp: 1515.00,
    mode: 'PAPER'
  }
];

// Current trade direction
let currentDirection = 'BUY';
// Current trading mode (LIVE or PAPER)
let currentTradingMode = 'paper';

// Tab switching mechanism
function switchTab(tabName) {
  // Hide all tab content
  document.querySelectorAll('.tab-content').forEach(tab => {
    tab.classList.remove('active');
  });
  
  // Show active tab
  const activeTab = document.getElementById(`tab-${tabName}`);
  if (activeTab) {
    activeTab.classList.add('active');
  }
  
  // Update nav item highlights
  document.querySelectorAll('.sidebar .nav-item').forEach(item => {
    item.classList.remove('active');
  });
  
  const activeNavItem = document.getElementById(`nav-${tabName}`);
  if (activeNavItem) {
    activeNavItem.classList.add('active');
  }
  
  // Customize page header text based on active tab
  const titleMap = {
    'dashboard': 'Day Trading Dashboard',
    'positions': 'Active Positions Manager',
    'console': 'Live System Log Terminal',
    'settings': 'Fyers API Configurations'
  };
  document.getElementById('page-title').innerText = titleMap[tabName] || 'Dashboard';
  
  addLog(`Switched view to: ${tabName.toUpperCase()}`, 'system');
}

// Adjust direction (BUY / SELL)
function setDirection(dir) {
  currentDirection = dir;
  const buyBtn = document.getElementById('dir-buy-btn');
  const sellBtn = document.getElementById('dir-sell-btn');
  
  if (dir === 'BUY') {
    buyBtn.classList.add('active');
    sellBtn.classList.remove('active');
  } else {
    sellBtn.classList.add('active');
    buyBtn.classList.remove('active');
  }
  
  addLog(`Direction toggled to ${dir}`, 'info');
}

// Limit Order vs Market fields toggle
function toggleLimitFields() {
  const type = document.getElementById('order-type').value;
  const limitField = document.getElementById('price-fields');
  const triggerGroup = document.getElementById('trigger-price-group');
  
  if (type === 'MARKET') {
    limitField.style.display = 'none';
  } else {
    limitField.style.display = 'grid';
    if (type.includes('SL')) {
      triggerGroup.style.display = 'block';
    } else {
      triggerGroup.style.display = 'none';
    }
  }
}

// Quick adjust price pills
function adjustPrice(amount) {
  const priceInput = document.getElementById('order-limit-price');
  let currentVal = parseFloat(priceInput.value);
  if (!isNaN(currentVal)) {
    priceInput.value = (currentVal + amount).toFixed(2);
  }
}

// Toggle Live / Paper Trading Mode
function toggleTradingMode(mode) {
  currentTradingMode = mode;
  const paperBtn = document.getElementById('paper-btn');
  const liveBtn = document.getElementById('live-btn');
  const formModeBadge = document.getElementById('form-mode-badge');
  
  if (mode === 'live') {
    document.body.classList.add('live-mode');
    liveBtn.classList.add('active');
    paperBtn.classList.remove('active');
    formModeBadge.className = 'badge badge-live';
    formModeBadge.innerText = 'LIVE EXECUTION';
    
    addLog('WARNING: Live trading mode enabled! Order execution is bound to real capital.', 'warn');
    alert('⚠️ Live Mode Activated: Real-time orders will route to Fyers API. Please verify risk limits.');
  } else {
    document.body.classList.remove('live-mode');
    paperBtn.classList.add('active');
    liveBtn.classList.remove('active');
    formModeBadge.className = 'badge badge-paper';
    formModeBadge.innerText = 'PAPER MODE';
    
    addLog('Paper trading mode enabled. Simulation engine active.', 'system');
  }
}

// Order Form Submission Handler
function handleOrderSubmit(event) {
  event.preventDefault();
  
  const symbol = document.getElementById('order-symbol').value.toUpperCase();
  const exchange = document.getElementById('order-exchange').value;
  const product = document.getElementById('order-product').value;
  const qty = parseInt(document.getElementById('order-qty').value);
  const type = document.getElementById('order-type').value;
  
  let entryPrice = parseFloat(document.getElementById('order-limit-price').value);
  if (type === 'MARKET') {
    // Simulate entry price for market order
    entryPrice = 2450.00; 
  }
  
  const slVal = document.getElementById('order-sl').value;
  const tpVal = document.getElementById('order-tp').value;
  const sl = slVal ? parseFloat(slVal) : null;
  const tp = tpVal ? parseFloat(tpVal) : null;
  
  addLog(`[Order Dispatch] Symbol: ${symbol}, Direction: ${currentDirection}, Qty: ${qty}, Type: ${type}, Product: ${product}`, 'system');
  
  // Simulate delay API response
  setTimeout(() => {
    const orderId = `FY${Date.now().toString().slice(-8)}`;
    addLog(`[Fyers API] Order SUCCESS. OrderID: ${orderId}, Transacted Avg: ₹${entryPrice}`, 'info');
    
    const newPos = {
      id: Date.now(),
      symbol,
      exchange,
      type: currentDirection,
      product,
      qty,
      entryPrice,
      ltp: entryPrice,
      sl,
      tp,
      mode: currentTradingMode.toUpperCase()
    };
    
    positions.unshift(newPos);
    updateTables();
    updateStats();
    
    addLog(`[Risk Manager] Bracket targets set: SL @ ₹${sl || 'None'}, TP @ ₹${tp || 'None'}`, 'info');
  }, 400);
}

// Square off position
function squareOff(posId) {
  const pos = positions.find(p => p.id === posId);
  if (!pos) return;
  
  const profitLoss = pos.type === 'BUY' 
    ? (pos.ltp - pos.entryPrice) * pos.qty 
    : (pos.entryPrice - pos.ltp) * pos.qty;
    
  addLog(`[Square-Off Initiated] Exiting ${pos.symbol} position of ${pos.qty} shares.`, 'warn');
  
  setTimeout(() => {
    addLog(`[Fyers API] Order Completed. Square-off P&L: ₹${profitLoss.toFixed(2)}`, profitLoss >= 0 ? 'info' : 'error');
    
    positions = positions.filter(p => p.id !== posId);
    updateTables();
    updateStats();
  }, 300);
}

// Add system console logs
const logsBox = document.getElementById('console-logs-container');
function addLog(text, type = 'info') {
  const timestamp = new Date().toLocaleTimeString();
  const line = document.createElement('div');
  line.className = 'console-line';
  
  line.innerHTML = `
    <span class="console-timestamp">[${timestamp}]</span>
    <span class="console-text ${type}">${text}</span>
  `;
  
  if (logsBox) {
    logsBox.appendChild(line);
    // Auto scroll to bottom
    logsBox.scrollTop = logsBox.scrollHeight;
  }
}

// Clear all console logs
function clearLogs() {
  if (logsBox) {
    logsBox.innerHTML = '<div class="console-line"><span class="console-text system">Logs cleared by user. Terminal active.<span class="console-cursor"></span></span></div>';
  }
}

// Update table contents
function updateTables() {
  const tbody = document.querySelector('#positions-table tbody');
  const expandedTbody = document.querySelector('#expanded-positions-table tbody');
  
  if (tbody) {
    tbody.innerHTML = '';
    positions.forEach(pos => {
      const pnl = pos.type === 'BUY' 
        ? (pos.ltp - pos.entryPrice) * pos.qty 
        : (pos.entryPrice - pos.ltp) * pos.qty;
        
      const pnlClass = pnl >= 0 ? 'text-profit' : 'text-loss';
      const pnlSign = pnl >= 0 ? '+' : '';
      
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td><strong>${pos.symbol}</strong> <span style="font-size:0.75rem; color:var(--text-muted);">${pos.exchange}</span></td>
        <td><span class="badge ${pos.type === 'BUY' ? 'badge-buy' : 'badge-sell'}">${pos.type}</span></td>
        <td>${pos.qty}</td>
        <td>₹${pos.entryPrice.toFixed(2)}</td>
        <td class="pos-ltp" id="ltp-${pos.id}">₹${pos.ltp.toFixed(2)}</td>
        <td style="font-size:0.8rem; color:var(--text-secondary);">
          SL: ${pos.sl ? '₹' + pos.sl.toFixed(2) : 'N/A'}<br>
          TP: ${pos.tp ? '₹' + pos.tp.toFixed(2) : 'N/A'}
        </td>
        <td class="${pnlClass} pos-pnl" id="pnl-${pos.id}">${pnlSign}₹${pnl.toFixed(2)}</td>
        <td><span class="badge ${pos.mode === 'LIVE' ? 'badge-live' : 'badge-paper'}">${pos.mode}</span></td>
        <td>
          <div class="action-btn-group">
            <button class="action-btn action-btn-danger" onclick="squareOff(${pos.id})">Exit</button>
            <button class="action-btn" onclick="modifyTargets(${pos.id})">Modify</button>
          </div>
        </td>
      `;
      tbody.appendChild(tr);
    });
  }
  
  if (expandedTbody) {
    expandedTbody.innerHTML = '';
    positions.forEach(pos => {
      const pnl = pos.type === 'BUY' 
        ? (pos.ltp - pos.entryPrice) * pos.qty 
        : (pos.entryPrice - pos.ltp) * pos.qty;
        
      const pnlClass = pnl >= 0 ? 'text-profit' : 'text-loss';
      const pnlSign = pnl >= 0 ? '+' : '';
      
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td><strong>${pos.symbol}</strong></td>
        <td>${pos.exchange}</td>
        <td><span class="badge ${pos.type === 'BUY' ? 'badge-buy' : 'badge-sell'}">${pos.type}</span></td>
        <td>${pos.product}</td>
        <td>${pos.qty}</td>
        <td>₹${pos.entryPrice.toFixed(2)}</td>
        <td>₹${pos.ltp.toFixed(2)}</td>
        <td>${pos.sl ? '₹' + pos.sl.toFixed(2) : 'None'}</td>
        <td>${pos.tp ? '₹' + pos.tp.toFixed(2) : 'None'}</td>
        <td class="${pnlClass}">${pnlSign}₹${pnl.toFixed(2)}</td>
        <td>
          <button class="action-btn action-btn-danger" onclick="squareOff(${pos.id})">Square Off</button>
        </td>
      `;
      expandedTbody.appendChild(tr);
    });
  }
  
  // Update count labels
  const rowCount = document.getElementById('table-row-count');
  if (rowCount) {
    rowCount.innerText = `Active Rows: ${positions.length}`;
  }
}

// Modify SL/TP simulation dialog
function modifyTargets(posId) {
  const pos = positions.find(p => p.id === posId);
  if (!pos) return;
  
  const newSL = prompt(`Enter new Stop Loss price for ${pos.symbol} (Current: ${pos.sl || 'None'}):`, pos.sl || '');
  const newTP = prompt(`Enter new Take Profit target for ${pos.symbol} (Current: ${pos.tp || 'None'}):`, pos.tp || '');
  
  if (newSL !== null) pos.sl = parseFloat(newSL) || null;
  if (newTP !== null) pos.tp = parseFloat(newTP) || null;
  
  addLog(`[Order Modify] Target changes sent for ${pos.symbol}. SL: ${pos.sl || 'None'}, TP: ${pos.tp || 'None'}`, 'system');
  updateTables();
}

// Update stats card values based on live position totals
function updateStats() {
  const activeOrdersCount = document.getElementById('stats-active-orders');
  if (activeOrdersCount) {
    activeOrdersCount.innerText = positions.length;
  }
  
  // Calculate total positions P&L and adjust daily stats
  let totalOpenPnl = 0;
  positions.forEach(pos => {
    const pnl = pos.type === 'BUY' 
      ? (pos.ltp - pos.entryPrice) * pos.qty 
      : (pos.entryPrice - pos.ltp) * pos.qty;
    totalOpenPnl += pnl;
  });
  
  const dailyPnlText = document.getElementById('stats-pnl');
  if (dailyPnlText) {
    const finalPnl = 14250.00 + totalOpenPnl; // Mock baseline realized + dynamic open PnL
    const pnlSign = finalPnl >= 0 ? '+' : '';
    dailyPnlText.className = `stat-value ${finalPnl >= 0 ? 'up' : 'down'}`;
    dailyPnlText.innerText = `${pnlSign}₹${finalPnl.toLocaleString('en-IN', {minimumFractionDigits: 2, maximumFractionDigits: 2})}`;
  }
}

// Simulate real-time stock price fluctuations (LTP ticker simulation)
function startTickerSimulation() {
  setInterval(() => {
    if (positions.length === 0) return;
    
    // Choose a random position to tick
    const randomIndex = Math.floor(Math.random() * positions.length);
    const pos = positions[randomIndex];
    
    // Tiny price change
    const deltaPercent = (Math.random() * 0.2 - 0.1) / 100; // -0.1% to +0.1%
    const oldLtp = pos.ltp;
    pos.ltp = parseFloat((pos.ltp * (1 + deltaPercent)).toFixed(2));
    
    // Dynamic updates
    const ltpCell = document.getElementById(`ltp-${pos.id}`);
    const pnlCell = document.getElementById(`pnl-${pos.id}`);
    
    if (ltpCell) {
      ltpCell.innerText = `₹${pos.ltp.toFixed(2)}`;
      // Add quick flash color highlight
      ltpCell.style.color = pos.ltp >= oldLtp ? '#34d399' : '#f87171';
      setTimeout(() => {
        ltpCell.style.color = 'var(--text-primary)';
      }, 300);
    }
    
    // Update PnL
    const pnl = pos.type === 'BUY' 
      ? (pos.ltp - pos.entryPrice) * pos.qty 
      : (pos.entryPrice - pos.ltp) * pos.qty;
      
    if (pnlCell) {
      const pnlSign = pnl >= 0 ? '+' : '';
      pnlCell.innerText = `${pnlSign}₹${pnl.toFixed(2)}`;
      pnlCell.className = `pos-pnl ${pnl >= 0 ? 'text-profit' : 'text-loss'}`;
    }
    
    updateStats();
    
    // Periodically log check
    if (Math.random() > 0.8) {
      const formattedDiff = (pos.ltp - pos.entryPrice).toFixed(2);
      addLog(`[WebSocket Ticker] ${pos.symbol} price ticked to ₹${pos.ltp.toFixed(2)} (diff: ${formattedDiff})`, 'info');
    }
    
    // Simulate auto-trigger matches (bracket order triggers)
    checkTriggerConditions(pos);
  }, 1000);
}

// Auto SL/TP hit checking simulation
function checkTriggerConditions(pos) {
  if (pos.sl && ((pos.type === 'BUY' && pos.ltp <= pos.sl) || (pos.type === 'SELL' && pos.ltp >= pos.sl))) {
    addLog(`[ALERT] Stop Loss triggered for ${pos.symbol} at ₹${pos.ltp.toFixed(2)}`, 'error');
    triggerAutoExit(pos.id, 'SL HIT');
  } else if (pos.tp && ((pos.type === 'BUY' && pos.ltp >= pos.tp) || (pos.type === 'SELL' && pos.ltp <= pos.tp))) {
    addLog(`[ALERT] Take Profit target hit for ${pos.symbol} at ₹${pos.ltp.toFixed(2)}`, 'system');
    triggerAutoExit(pos.id, 'TP HIT');
  }
}

// Auto exit order execution
function triggerAutoExit(posId, reason) {
  const pos = positions.find(p => p.id === posId);
  if (!pos) return;
  
  const profitLoss = pos.type === 'BUY' 
    ? (pos.ltp - pos.entryPrice) * pos.qty 
    : (pos.entryPrice - pos.ltp) * pos.qty;
    
  addLog(`[Risk Automation] Auto-Exiting ${pos.symbol} due to ${reason}. Selling ${pos.qty} shares.`, 'warn');
  
  // Remove position
  positions = positions.filter(p => p.id !== posId);
  updateTables();
  updateStats();
}

// System Logs periodically
function startLogSimulation() {
  const logs = [
    'Checking WebSocket heartbeat... OK (latency: 12.1ms)',
    'Fyers API v3 WebSocket streaming active on channel: nse_fo',
    'Updating local position caches... 3 active positions fetched',
    'System status check: Margin Available: ₹4,52,800.00, Margin Required: ₹1,12,000.00',
    'Trailing stop active. Auto-trailing triggers calibrated.',
    'Risk limits verified. Max daily drawdown shield: ENABLED.'
  ];
  
  setInterval(() => {
    const randomLog = logs[Math.floor(Math.random() * logs.length)];
    addLog(randomLog, 'system');
  }, 8000);
}

// Live clock update
function updateClock() {
  const clock = document.getElementById('clock');
  if (clock) {
    setInterval(() => {
      const now = new Date();
      clock.innerText = now.toLocaleTimeString('en-IN');
    }, 1000);
  }
}

// Initialize Dashboard
document.addEventListener('DOMContentLoaded', () => {
  // Initial build
  updateTables();
  updateStats();
  
  // Initial Logs
  addLog('Fyers Auto-Execution Server Version 3.4.1 initialized.', 'system');
  addLog('Connecting to Fyers API endpoints...', 'system');
  addLog('Access token generated successfully. Valid for 24 hours.', 'info');
  addLog('WebSocket connection established. Port: 443', 'info');
  addLog('Paper trading engine active. Simulating with high-fidelity spreads.', 'system');
  
  // Start simulations
  startTickerSimulation();
  startLogSimulation();
  updateClock();
});
