// The HUD: top bar (day, season calendar, coins, beds), inventory panels,
// seed shop, tool belt and toasts. All DOM — kept separate from the 3D.

import { CROPS, CROP_ORDER, SEASONS, SEASON_DAYS, isInSeason } from './crops.js';
import { plantedCount, seasonName } from './state.js';

const TOOLS = [
  { id: 'can', icon: '🪣', name: 'Watering Can', sub: 'Water crops', key: 'W' },
  ...CROP_ORDER.map((id, i) => ({
    id: `seed-${id}`,
    icon: CROPS[id].icon,
    name: `${CROPS[id].name} Seed`,
    sub: `${CROPS[id].growDays} days · 🪙${CROPS[id].sellPrice}`,
    key: String(i + 1),
  })),
  { id: 'harvest', icon: '🧺', name: 'Harvest', sub: 'Pick ripe crops', key: 'H' },
];

export class Hud {
  constructor(state, callbacks) {
    this.state = state;
    this.cb = callbacks;
    this.el = {
      day: document.getElementById('statDay'),
      coins: document.getElementById('statCoins'),
      crops: document.getElementById('statCrops'),
      cal: document.getElementById('calendar'),
      calLabel: document.getElementById('calLabel'),
      seeds: document.getElementById('seedList'),
      harvest: document.getElementById('harvestList'),
      toolName: document.getElementById('toolName'),
      toolIcon: document.getElementById('toolIcon'),
      shop: document.getElementById('shopList'),
      toolbar: document.getElementById('toolbar'),
      toast: document.getElementById('toast'),
      banner: document.getElementById('seasonBanner'),
      endday: document.getElementById('endday'),
    };
    this.buildToolbar();
    this.buildShop();
    this.el.endday.addEventListener('click', () => this.cb.onEndDay());
    this.toastTimer = null;
  }

  buildToolbar() {
    for (const tool of TOOLS) {
      const b = document.createElement('div');
      b.className = 'tool';
      b.dataset.tool = tool.id;
      b.innerHTML = `<div class="ico">${tool.icon}</div><div class="nm">${tool.name}</div><div class="sub">${tool.sub}</div><div><span class="key">${tool.key}</span></div>`;
      b.addEventListener('click', () => this.cb.onTool(tool.id));
      this.el.toolbar.appendChild(b);
    }
  }

  buildShop() {
    for (const id of CROP_ORDER) {
      const crop = CROPS[id];
      const row = document.createElement('div');
      row.className = 'shop-row';
      row.innerHTML = `<span>${crop.icon} ${crop.name} <span style="color:#7a5a22;font-size:12px">${crop.blurb}</span></span>`;
      const btn = document.createElement('button');
      btn.className = 'buy';
      btn.dataset.crop = id;
      btn.textContent = `Buy 🪙${crop.seedCost}`;
      btn.addEventListener('click', () => this.cb.onBuy(id));
      row.appendChild(btn);
      this.el.shop.appendChild(row);
    }
  }

  render() {
    const s = this.state;
    this.el.day.textContent = `Day ${s.day}`;
    this.el.day.nextElementSibling.textContent = `${seasonName(s).toUpperCase()} · YEAR 1`;
    this.el.coins.textContent = `🪙 ${s.coins}`;
    this.el.crops.textContent = `${plantedCount(s)} / 12`;
    // Season calendar: 30 day cells, done days green, today orange.
    this.el.calLabel.textContent = seasonName(s).toUpperCase();
    let html = `<span class="cal-lbl">${seasonName(s).toUpperCase()}</span>`;
    for (let d = 1; d <= SEASON_DAYS; d++) {
      const cls = d < s.seasonDay ? 'done' : d === s.seasonDay ? 'today' : '';
      html += `<div class="cal-day ${cls}" title="Day ${d}"></div>`;
    }
    this.el.cal.innerHTML = html;
    // Seed pouch + harvest basket.
    this.el.seeds.innerHTML = CROP_ORDER.map((id) => {
      const c = CROPS[id];
      const tag = isInSeason(c, seasonName(s)) ? ' ⭐ in season!' : '';
      return `<div class="inv-row"><span>${c.icon} ${c.name}</span><span class="n">× ${s.seeds[id]}</span></div><div style="font-size:11px;color:#7a5a22">${c.blurb}${tag}</div>`;
    }).join('');
    this.el.harvest.innerHTML = CROP_ORDER.map((id) => {
      const c = CROPS[id];
      return `<div class="inv-row"><span>${c.icon} ${c.name}</span><span class="n">× ${s.harvest[id]}</span></div>`;
    }).join('');
    // Tool in hand.
    const tool = TOOLS.find((t) => t.id === s.tool) ?? TOOLS[0];
    this.el.toolName.textContent = tool.name;
    this.el.toolIcon.textContent = tool.icon;
    for (const b of this.el.toolbar.children) {
      b.classList.toggle('sel', b.dataset.tool === s.tool);
    }
    // Shop affordability.
    for (const btn of this.el.shop.querySelectorAll('.buy')) {
      btn.disabled = s.coins < CROPS[btn.dataset.crop].seedCost;
    }
  }

  toast(msg) {
    this.el.toast.textContent = msg;
    this.el.toast.style.opacity = '1';
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => { this.el.toast.style.opacity = '0'; }, 2400);
  }

  seasonBanner(season) {
    this.el.banner.innerHTML = `${season.toUpperCase()}! <small>A new season dawns in Sunnypatch Valley</small>`;
    this.el.banner.style.opacity = '1';
    setTimeout(() => { this.el.banner.style.opacity = '0'; }, 2600);
  }
}
