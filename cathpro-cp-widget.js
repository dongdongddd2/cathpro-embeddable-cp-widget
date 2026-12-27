/*!
 * CathPro Embeddable Cathodic Protection Sizing Web Component (<cathpro-cp-calculator>)
 * Zero-dependency Shadow DOM Custom Element (Faraday Charge + H.B. Dwight Resistance).
 * Standards: DNV-RP-B401, ASTM B843, ASTM B418, IMPA Ch. 67, API RP 651, ISO 15589.
 * Official Specifications: https://www.cathprocp.com/products.html
 */
(function () {
  if (typeof window === "undefined" || !window.customElements || window.customElements.get("cathpro-cp-calculator")) {
    return;
  }

  const MODES = {
    offshore: {
      label: "Offshore Jacket / Wind / Jetty — HYAL Al-Zn-In (DNV-RP-B401)",
      sku: "CP-AS-183",
      role: "Manufacturer (Direct Foundry)",
      unitGrossKg: 202.5,
      unitKah: 365.2,
      L: 1.60,
      rEq: 0.115,
      dV: 0.25,
      area: 4200,
      fc: 16,
      jBare: 85,
      rho: 25,
      years: 25,
      url: "https://www.cathprocp.com/aluminum-sacrificial-anodes.html"
    },
    pipeline: {
      label: "Buried Pipeline — Prepackaged Magnesium 75/20/5 (ASTM B843 M1C)",
      sku: "PKG-HP-32D5",
      role: "Manufacturer (Direct Foundry)",
      unitGrossKg: 33.6,
      unitKah: 15.95,
      L: 0.75,
      rEq: 0.105,
      dV: 0.90,
      area: 12500,
      fc: 2.5,
      jBare: 15,
      rho: 2200,
      years: 20,
      url: "https://www.cathprocp.com/prepackaged-magnesium-anodes.html"
    },
    ship: {
      label: "Ship Hull & Ballast Tank — Cadmium-Free HYAL (IMPA Ch. 67)",
      sku: "AL16-003",
      role: "Manufacturer (Direct Foundry)",
      unitGrossKg: 17.8,
      unitKah: 32.0,
      L: 0.80,
      rEq: 0.068,
      dV: 0.25,
      area: 5400,
      fc: 18,
      jBare: 90,
      rho: 26,
      years: 5,
      url: "https://www.cathprocp.com/models/al16-003-hull-flush-aluminum-anode.html"
    },
    ac_ribbon: {
      label: "HV Corridor AC Mitigation — ASTM B418 Type II Zinc Ribbon",
      sku: "ZR-PLS-15.9x22.2",
      role: "Manufacturer (Direct Foundry & Extrusion)",
      unitGrossKg: 231.0,
      unitKah: 151.0,
      L: 152.0,
      rEq: 0.010,
      dV: 0.20,
      area: 3800,
      fc: 2.0,
      jBare: 18,
      rho: 1800,
      years: 25,
      url: "https://www.cathprocp.com/zinc_ribbon_anodes/zinc.html"
    }
  };

  class CathProCpCalculator extends HTMLElement {
    static get observedAttributes() {
      return ["mode", "theme"];
    }

    constructor() {
      super();
      this.attachShadow({ mode: "open" });
    }

    connectedCallback() {
      this.render();
    }

    attributeChangedCallback() {
      if (this.isConnected) this.render();
    }

    render() {
      const initMode = MODES[this.getAttribute("mode")] ? this.getAttribute("mode") : "offshore";
      const dark = this.getAttribute("theme") === "dark";
      const m0 = MODES[initMode];

      this.shadowRoot.innerHTML = `
        <style>
          :host {
            display: block;
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif;
            color: ${dark ? "#f1f5f9" : "#0f172a"};
            max-inline-size: 100%;
          }
          *, *::before, *::after { box-sizing: border-box; }
          .box {
            background: ${dark ? "#0f172a" : "#ffffff"};
            border: 1.5px solid ${dark ? "#334155" : "#cbd5e1"};
            border-radius: 10px;
            padding: 1rem;
            box-shadow: 0 2px 10px rgba(15, 23, 42, 0.06);
          }
          .hdr {
            display: flex;
            flex-wrap: wrap;
            gap: 0.45rem;
            justify-content: space-between;
            align-items: center;
            padding-block-end: 0.65rem;
            margin-block-end: 0.8rem;
            border-block-end: 1px solid ${dark ? "#1e293b" : "#e2e8f0"};
          }
          .hdr strong { font-size: 0.98rem; }
          .tag {
            font-size: 0.72rem;
            font-weight: 700;
            padding: 0.2rem 0.55rem;
            border-radius: 999px;
            background: ${dark ? "#1e3a8a" : "#e0f2fe"};
            color: ${dark ? "#bae6fd" : "#075985"};
          }
          .grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(135px, 1fr));
            gap: 0.6rem;
            margin-block-end: 0.85rem;
          }
          .fld { display: flex; flex-direction: column; gap: 0.22rem; min-inline-size: 0; }
          .fld.full { grid-column: 1 / -1; }
          label { font-size: 0.77rem; font-weight: 600; color: ${dark ? "#cbd5e1" : "#334155"}; }
          input, select {
            inline-size: 100%;
            min-block-size: 36px;
            padding: 0.4rem 0.55rem;
            font-size: 0.92rem;
            border-radius: 6px;
            border: 1px solid ${dark ? "#475569" : "#94a3b8"};
            background: ${dark ? "#1e293b" : "#fff"};
            color: inherit;
          }
          .kpis {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(125px, 1fr));
            gap: 0.55rem;
            margin-block-end: 0.8rem;
          }
          .kpi {
            background: ${dark ? "#1e293b" : "#f8fafc"};
            border: 1px solid ${dark ? "#334155" : "#e2e8f0"};
            border-radius: 8px;
            padding: 0.55rem 0.65rem;
          }
          .kpi.gov {
            background: ${dark ? "#064e3b" : "#dcfce7"};
            border-color: ${dark ? "#10b981" : "#86efac"};
          }
          .kl { font-size: 0.69rem; font-weight: 700; text-transform: uppercase; opacity: 0.82; }
          .kv { font-size: 1.18rem; font-weight: 800; font-variant-numeric: tabular-nums; margin-block: 0.15rem; }
          .ks { font-size: 0.72rem; opacity: 0.85; }
          .actions { display: flex; flex-wrap: wrap; gap: 0.5rem; margin-block-end: 0.55rem; }
          .btn {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            min-block-size: 38px;
            padding: 0.45rem 0.85rem;
            border-radius: 7px;
            font-size: 0.84rem;
            font-weight: 700;
            text-decoration: none;
          }
          .wa { background: #15803d; color: #fff; flex: 1 1 210px; }
          .cp { background: #0284c7; color: #fff; flex: 1 1 150px; }
          .note { font-size: 0.71rem; opacity: 0.78; line-height: 1.4; }
          .note a { color: #38bdf8; }
        </style>
        <div class="box">
          <div class="hdr">
            <strong>CathPro Dual-Criterion CP Anode Sizing Widget</strong>
            <span class="tag">Faraday + H.B. Dwight</span>
          </div>
          <div class="grid">
            <div class="fld full">
              <label for="wMode">Application &amp; Governing International Standard</label>
              <select id="wMode">
                ${Object.entries(MODES).map(([k, v]) => `<option value="${k}" ${k === initMode ? "selected" : ""}>${v.label}</option>`).join("")}
              </select>
            </div>
            <div class="fld">
              <label for="wArea">Steel Area (m²)</label>
              <input id="wArea" type="number" min="1" step="10" value="${m0.area}">
            </div>
            <div class="fld">
              <label for="wFc">Breakdown (%)</label>
              <input id="wFc" type="number" min="0.5" max="100" step="0.5" value="${m0.fc}">
            </div>
            <div class="fld">
              <label for="wJ">Bare j (mA/m²)</label>
              <input id="wJ" type="number" min="1" max="500" step="1" value="${m0.jBare}">
            </div>
            <div class="fld">
              <label for="wRho">Resistivity (Ω·cm)</label>
              <input id="wRho" type="number" min="15" max="50000" step="5" value="${m0.rho}">
            </div>
            <div class="fld">
              <label for="wYr">Design Life (yr)</label>
              <input id="wYr" type="number" min="1" max="50" step="1" value="${m0.years}">
            </div>
          </div>
          <div class="kpis">
            <div class="kpi gov"><div class="kl">Governing Qty</div><div class="kv" id="oQty">—</div><div class="ks" id="oSku">—</div></div>
            <div class="kpi"><div class="kl">Total Gross Mass</div><div class="kv" id="oGross">—</div><div class="ks" id="oCrates">—</div></div>
            <div class="kpi"><div class="kl">Current &amp; Charge</div><div class="kv" id="oCur">—</div><div class="ks" id="oKah">—</div></div>
            <div class="kpi"><div class="kl">Dwight R / Output</div><div class="kv" id="oR">—</div><div class="ks" id="oI1">—</div></div>
          </div>
          <div class="actions">
            <a id="oWa" class="btn wa" href="https://wa.me/8615978781890?text=Hello" target="_blank" rel="noopener">1-Click WhatsApp Quote (+86 159 7878 1890)</a>
            <a id="oSpec" class="btn cp" href="${m0.url}" target="_blank" rel="noopener">Official CathPro Spec</a>
          </div>
          <div class="note">
            Finished unit assembly gross-weight basis in fumigation-free plywood crates (&le;1,500 kg). DNV <code>TAS0000505</code> covers HYAL Al-Zn-In alloy material only. US Mg: FOB Qingdao / EXW Jiaozuo.
          </div>
        </div>
      `;

      const $ = (id) => this.shadowRoot.getElementById(id);
      const recalc = () => {
        const m = MODES[$("wMode").value] || MODES.offshore;
        const A = Math.max(1, Number($("wArea").value) || 100);
        const fc = Math.min(1, Math.max(0.005, (Number($("wFc").value) || 10) / 100));
        const j = Math.max(1, Number($("wJ").value) || 50);
        const rho = Math.max(10, Number($("wRho").value) || 25);
        const yr = Math.max(1, Number($("wYr").value) || 20);

        const iMean = (A * fc * j) / 1000.0;
        const qKah = iMean * yr * 8.766;
        const nMass = Math.ceil(qKah / (m.unitKah * 0.85));

        const rhoM = rho / 100.0;
        const rDwight = (rhoM / (2 * Math.PI * m.L)) * (Math.log((4 * m.L) / m.rEq) - 1);
        const iUnit = m.dV / Math.max(0.01, rDwight);
        const nCurr = Math.ceil((iMean * 1.35) / iUnit);
        const qty = Math.max(1, nMass, nCurr);
        const unitWord = m.sku.startsWith("ZR-") ? "coils" : "pcs";
        const grossKg = qty * m.unitGrossKg;
        const crates = Math.max(1, Math.ceil(grossKg / 1500.0));

        $("oQty").textContent = `${qty.toLocaleString()} ${unitWord}`;
        $("oSku").textContent = `${m.sku} (${m.unitGrossKg} kg unit gross)`;
        $("oGross").textContent = `${grossKg.toLocaleString(undefined, { maximumFractionDigits: 1 })} kg`;
        $("oCrates").textContent = `${crates} plywood crate${crates > 1 ? "s" : ""} (<=1.5t)`;
        $("oCur").textContent = `${iMean.toFixed(2)} A`;
        $("oKah").textContent = `${qKah.toFixed(1)} kAh / ${yr} yr`;
        $("oR").textContent = `${rDwight.toFixed(2)} Ω`;
        $("oI1").textContent = `${iUnit.toFixed(2)} A / unit`;

        const msg = `Hello CathPro Foundry, please quote ${m.sku} x ${qty} ${unitWord} (Total shipment gross weight ${grossKg.toFixed(1)} kg, ${crates} fumigation-free plywood crates) for ${A} m2 steel, rho=${rho} Ohm-cm, ${yr} yr.`;
        $("oWa").href = `https://wa.me/8615978781890?text=${encodeURIComponent(msg)}`;
        $("oSpec").href = m.url;
      };

      $("wMode").addEventListener("change", () => {
        const m = MODES[$("wMode").value];
        $("wArea").value = m.area;
        $("wFc").value = m.fc;
        $("wJ").value = m.jBare;
        $("wRho").value = m.rho;
        $("wYr").value = m.years;
        recalc();
      });
      ["wArea", "wFc", "wJ", "wRho", "wYr"].forEach((id) => $(id).addEventListener("input", recalc));
      recalc();
    }
  }

  window.customElements.define("cathpro-cp-calculator", CathProCpCalculator);
})();
