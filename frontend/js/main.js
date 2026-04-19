// ===== YATRA AI — MAIN JS (FIXED) =====
// Since Flask serves frontend too, API is always same origin /api
const API = window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1"
  ? "http://localhost:5000/api"
  : `${window.location.protocol}//${window.location.host}/api`;
let tripData = null;
let travelers = 1;
let activeTab = "itinerary";
let leafletMap = null;
let backendOnline = false;

// ===== BACKEND HEALTH CHECK =====
async function checkBackend() {
  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 4000);
    const res = await fetch(`${API}/health`, { signal: ctrl.signal });
    clearTimeout(timer);
    const json = await res.json();
    backendOnline = json.status === "ok";
  } catch {
    backendOnline = false;
  }
  updateBackendStatus();
  return backendOnline;
}

function updateBackendStatus() {
  const el = document.getElementById("backend-status");
  if (!el) return;
  el.innerHTML = backendOnline
    ? `<span style="color:#2ECC71;font-size:0.82rem">&#9679; Backend Online</span>`
    : `<span style="color:#E74C3C;font-size:0.82rem">&#9679; Backend Offline &nbsp;
       <button onclick="showSetupModal()" style="background:rgba(212,168,83,0.15);border:1px solid rgba(212,168,83,0.4);color:#D4A853;padding:2px 10px;border-radius:50px;font-size:0.75rem;cursor:pointer;font-family:inherit">How to start?</button>
       </span>`;
}

// ===== SETUP MODAL =====
function showSetupModal() {
  document.getElementById("setup-modal").style.display = "flex";
}
function closeSetupModal() {
  document.getElementById("setup-modal").style.display = "none";
}

// ===== DOM READY =====
document.addEventListener("DOMContentLoaded", () => {
  checkBackend();
  loadDestinations();
  initDateDefaults();
  initChatbot();
  renderFeatures();

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add("fade-up"); observer.unobserve(e.target); }
    });
  }, { threshold: 0.1 });
  document.querySelectorAll(".animate-on-scroll").forEach(el => observer.observe(el));
});

// ===== DATE DEFAULTS =====
function initDateDefaults() {
  const today = new Date();
  const future = new Date(today);
  future.setDate(future.getDate() + 3);
  const fmt = d => d.toISOString().split("T")[0];
  const s = document.getElementById("start-date");
  const e = document.getElementById("end-date");
  if (s) s.value = fmt(today);
  if (e) e.value = fmt(future);
}

// ===== TRAVELER COUNT =====
function changeTravelers(delta) {
  travelers = Math.max(1, Math.min(20, travelers + delta));
  document.getElementById("traveler-count").textContent = travelers;
}

// ===== FEATURES GRID =====
function renderFeatures() {
  const features = [
    ["AI Powered","Llama 3 70B generates hyper-detailed itineraries in seconds","#D4A853"],
    ["Live Weather","Real-time weather + 7-day forecast for your destination","#4ECDC4"],
    ["Hotel Picks","Curated hotels for every budget — hostels to luxury palaces","#FF6B35"],
    ["Interactive Maps","Pin every attraction on Leaflet maps with entry fees","#9B59B6"],
    ["Budget Breakdown","Donut & bar charts showing exactly where money goes","#E74C3C"],
    ["Food Guide","Local restaurant recommendations with must-try dishes","#F0C878"],
    ["Travel Tips","Packing lists, local phrases, insider tips from AI","#2ECC71"],
    ["Share & Print","Share your plan or export it as PDF easily","#3498DB"],
  ];
  const icons = ["robot","cloud-sun","hotel","map","chart-pie","utensils","lightbulb","share"];
  const emojis = ["🤖","🌤️","🏨","🗺️","💰","🍽️","💡","📤"];
  const el = document.getElementById("features-grid");
  if (!el) return;
  el.innerHTML = features.map(([title, desc, color], i) => `
    <div style="background:var(--card);border:1px solid var(--glass-border);border-radius:16px;padding:1.5rem;transition:border-color 0.25s,transform 0.25s;cursor:default"
         onmouseenter="this.style.borderColor='${color}44';this.style.transform='translateY(-4px)'"
         onmouseleave="this.style.borderColor='rgba(255,255,255,0.08)';this.style.transform='translateY(0)'">
      <div style="font-size:1.8rem;margin-bottom:0.75rem">${emojis[i]}</div>
      <div style="font-family:'Playfair Display',serif;font-size:0.95rem;font-weight:600;margin-bottom:0.35rem;color:${color}">${title}</div>
      <div style="font-size:0.82rem;color:var(--text-muted);line-height:1.55">${desc}</div>
    </div>
  `).join("");
}

// ===== LOAD DESTINATIONS =====
async function loadDestinations() {
  try {
    const ctrl = new AbortController();
    setTimeout(() => ctrl.abort(), 5000);
    const res = await fetch(`${API}/destinations`, { signal: ctrl.signal });
    const json = await res.json();
    if (json.success) { renderDestinations(json.data); return; }
  } catch { /* silent fallback */ }
  renderDestinationsFallback();
}

function renderDestinations(dests) {
  const grid = document.getElementById("dest-grid");
  if (!grid) return;
  const icons = { "Hill Station":"⛰️","Beach":"🏖️","Heritage":"🏛️","Adventure":"🧗",
    "Nature":"🌿","Spiritual":"🕌","Adventure & Spiritual":"🙏","Beach & Marine":"🤿" };
  grid.innerHTML = dests.map(d => `
    <div class="dest-card" onclick="quickFill('${d.name}')">
      <img src="https://source.unsplash.com/600x400/?${d.image.replace(/ /g,',')}"
           alt="${d.name}" loading="lazy"
           onerror="this.src='https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=600'">
      <div class="dest-overlay">
        <span class="dest-type">${icons[d.type]||"📍"} ${d.type}</span>
        <div class="dest-name">${d.name}</div>
        <div class="dest-meta">
          <span>📍 ${d.state}</span>
          <span>🗓️ ${d.best_season}</span>
        </div>
      </div>
    </div>`).join("");
}

function renderDestinationsFallback() {
  renderDestinations([
    { name:"Manali", state:"Himachal Pradesh", type:"Hill Station", best_season:"Mar–Jun", image:"manali snow mountains" },
    { name:"Goa", state:"Goa", type:"Beach", best_season:"Nov–Feb", image:"goa beach sunset" },
    { name:"Jaipur", state:"Rajasthan", type:"Heritage", best_season:"Oct–Mar", image:"jaipur pink city palace" },
    { name:"Rishikesh", state:"Uttarakhand", type:"Adventure", best_season:"Sep–Jun", image:"rishikesh ganges adventure" },
    { name:"Kerala", state:"Kerala", type:"Nature", best_season:"Sep–Mar", image:"kerala backwaters houseboat" },
    { name:"Ladakh", state:"Ladakh UT", type:"Adventure", best_season:"Jun–Sep", image:"ladakh pangong lake mountains" },
    { name:"Darjeeling", state:"West Bengal", type:"Hill Station", best_season:"Mar–May", image:"darjeeling tea garden himalaya" },
    { name:"Varanasi", state:"Uttar Pradesh", type:"Spiritual", best_season:"Oct–Mar", image:"varanasi ganges aarti ceremony" },
    { name:"Coorg", state:"Karnataka", type:"Nature", best_season:"Oct–May", image:"coorg coffee plantation misty" },
    { name:"Andaman", state:"Andaman & Nicobar", type:"Beach & Marine", best_season:"Nov–May", image:"andaman islands crystal clear water" },
    { name:"Udaipur", state:"Rajasthan", type:"Heritage", best_season:"Sep–Mar", image:"udaipur lake palace rajasthan" },
    { name:"Spiti Valley", state:"Himachal Pradesh", type:"Adventure", best_season:"May–Oct", image:"spiti valley monastery snow" },
  ]);
}

// ===== QUICK FILL =====
function quickFill(dest) {
  const el = document.getElementById("destination");
  if (el) {
    el.value = dest;
    document.getElementById("planner-section").scrollIntoView({ behavior: "smooth" });
    el.focus();
  }
}

// ===== GENERATE TRIP =====
async function generateTrip() {
  const from = document.getElementById("from-city")?.value?.trim();
  const dest = document.getElementById("destination")?.value?.trim();
  const start = document.getElementById("start-date")?.value;
  const end = document.getElementById("end-date")?.value;
  const budget = document.getElementById("budget")?.value;
  const activities = document.getElementById("activities")?.value || "sightseeing, local food";

  if (!from || !dest || !start || !end || !budget) {
    showToast("Please fill all required fields!", "error"); return;
  }
  if (new Date(end) < new Date(start)) {
    showToast("End date must be after start date!", "error"); return;
  }

  showLoader("Checking backend...", "Connecting to Flask server");
  const online = await checkBackend();
  if (!online) {
    hideLoader();
    showSetupModal();
    return;
  }

  showLoader("AI is crafting your perfect itinerary...", "This takes 10-20 seconds - Groq Llama 3 70B");

  try {
    const res = await fetch(`${API}/generate-trip`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ from_city:from, destination:dest, start_date:start,
        end_date:end, budget, activities, travelers })
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({ error:"HTTP "+res.status }));
      throw new Error(err.error || "Server error "+res.status);
    }
    const json = await res.json();
    if (!json.success) throw new Error(json.error || "Generation failed");

    tripData = json.data;
    hideLoader();
    renderTripResults(tripData);
    document.getElementById("results-section").scrollIntoView({ behavior:"smooth" });
    showToast("Trip plan ready!", "success");
    loadWeatherFor(dest);
    loadHotelsFor(dest, budget);
    loadPlacesFor(dest);

  } catch (err) {
    hideLoader();
    console.error("Trip error:", err);
    if (err.name === "TypeError") {
      showToast("Cannot connect to backend!", "error");
      setTimeout(showSetupModal, 600);
    } else {
      showToast(err.message || "Something went wrong", "error");
    }
  }
}

// ===== RENDER TRIP RESULTS =====
function renderTripResults(data) {
  const sec = document.getElementById("results-section");
  sec.style.display = "block";
  sec.classList.add("fade-in");
  document.getElementById("trip-header-content").innerHTML = `
    <div class="trip-title">✈️ ${data.trip_title || data.destination+" Adventure"}</div>
    <div class="trip-meta-pills">
      <span class="meta-pill">📅 ${data.duration_days||"?"} Days</span>
      <span class="meta-pill">💰 ₹${(data.total_budget_estimate||0).toLocaleString("en-IN")}</span>
      <span class="meta-pill">🌤️ ${data.weather_during_trip||"Pleasant"}</span>
      <span class="meta-pill">⭐ Best: ${data.best_time_to_visit||"Year-round"}</span>
    </div>
    <div class="highlights">
      ${(data.highlights||[]).map(h => `<span class="highlight-badge">✨ ${h}</span>`).join("")}
    </div>`;
  renderItinerary(data.days||[]);
  renderBudget(data.budget_breakdown||{}, data.total_budget_estimate||0);
  renderRestaurants(data.top_restaurants||[]);
  renderTips(data.travel_tips||[], data.packing_list||[]);
  renderEmergency(data.emergency_contacts||{});
}

// ===== ITINERARY =====
function renderItinerary(days) {
  const el = document.getElementById("itinerary-content");
  if (!days.length) { el.innerHTML=`<div style="text-align:center;padding:3rem;color:var(--text-muted)">No itinerary data.</div>`; return; }
  el.innerHTML = days.map((day, i) => `
    <div class="day-card" style="animation:fadeUp 0.4s ease ${i*0.06}s both">
      <div class="day-header" onclick="toggleDay(${i})">
        <div class="day-num">${day.day}</div>
        <div class="day-info">
          <h3>${day.theme||"Day "+day.day}</h3>
          <p>📅 ${day.date||""}</p>
        </div>
        <span style="margin-left:auto;color:var(--gold);font-size:1.2rem;transition:transform 0.2s" id="arrow-${i}">▾</span>
      </div>
      <div id="day-slots-${i}">
        ${renderSlot("🌅","Morning",day.morning)}
        ${renderSlot("☀️","Afternoon",day.afternoon)}
        ${renderSlot("🌆","Evening",day.evening)}
        ${renderSlot("🌙","Night",day.night)}
      </div>
    </div>`).join("");
}

function renderSlot(icon, period, slot) {
  if (!slot) return "";
  return `<div class="time-slot">
    <div class="slot-time">${icon}<br>${slot.time||period}</div>
    <div>
      <div class="slot-activity">${slot.activity||""}</div>
      <div class="slot-desc">${slot.description||""}</div>
      <div class="slot-meta">
        ${slot.cost?`<span class="slot-cost">💰 ₹${Number(slot.cost).toLocaleString("en-IN")}</span>`:""}
        ${slot.tips?`<span class="slot-tip">💡 ${slot.tips}</span>`:""}
      </div>
    </div>
  </div>`;
}

function toggleDay(i) {
  const el = document.getElementById("day-slots-"+i);
  const arrow = document.getElementById("arrow-"+i);
  const hidden = el.style.display === "none";
  el.style.display = hidden ? "block" : "none";
  arrow.style.transform = hidden ? "rotate(0)" : "rotate(-90deg)";
}

// ===== BUDGET =====
const BUDGET_COLORS = { transport:"#D4A853",accommodation:"#4ECDC4",food:"#FF6B35",
  sightseeing:"#9B59B6",shopping:"#E74C3C",miscellaneous:"#95A5A6" };
const BUDGET_ICONS = { transport:"🚂",accommodation:"🏨",food:"🍽️",
  sightseeing:"🎟️",shopping:"🛍️",miscellaneous:"💼" };

function renderBudget(breakdown, total) {
  const el = document.getElementById("budget-content");
  const keys = Object.keys(breakdown);
  if (!keys.length) { el.innerHTML=`<p style="color:var(--text-muted)">No budget data.</p>`; return; }
  const maxVal = Math.max(...Object.values(breakdown), 1);
  el.innerHTML = `
    <div class="budget-section">
      <div class="budget-chart-wrap">
        <div style="font-family:'Playfair Display',serif;font-size:1.1rem;font-weight:600;margin-bottom:0.5rem">Budget Breakdown</div>
        <div style="font-size:1.8rem;font-weight:700;color:var(--gold);margin-bottom:1rem">
          ₹${total.toLocaleString("en-IN")}
          <span style="font-size:0.85rem;color:var(--text-muted);font-weight:400"> total estimated</span>
        </div>
        <div class="budget-bars">
          ${keys.map(k=>`
            <div class="budget-row">
              <div class="budget-label">${BUDGET_ICONS[k]||"💰"} ${k.charAt(0).toUpperCase()+k.slice(1)}</div>
              <div class="bar-track"><div class="bar-fill" data-width="${Math.round((breakdown[k]/maxVal)*100)}" style="background:${BUDGET_COLORS[k]||"#888"};width:0%"></div></div>
              <div class="budget-amt">₹${(breakdown[k]||0).toLocaleString("en-IN")}</div>
            </div>`).join("")}
        </div>
      </div>
      <div class="donut-wrap">
        ${buildDonutSVG(breakdown)}
        <div class="donut-legend">
          ${keys.map(k=>`
            <div class="legend-item">
              <div class="legend-dot" style="background:${BUDGET_COLORS[k]||"#888"}"></div>
              <span style="font-size:0.78rem;color:var(--text-muted)">${k.charAt(0).toUpperCase()+k.slice(1)}</span>
            </div>`).join("")}
        </div>
      </div>
    </div>`;
  setTimeout(() => {
    document.querySelectorAll(".bar-fill[data-width]").forEach(el => { el.style.width=el.dataset.width+"%"; });
  }, 200);
}

function buildDonutSVG(breakdown) {
  const vals = Object.values(breakdown);
  const keys = Object.keys(breakdown);
  const total = vals.reduce((a,b)=>a+b,0);
  if (!total) return "";
  const cx=100,cy=100,r=70,sw=28,circ=2*Math.PI*r;
  let cum=0;
  const segs = keys.map((k,i)=>{
    const pct=vals[i]/total, rot=(cum*360)-90;
    cum+=pct;
    return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${BUDGET_COLORS[k]||"#888"}" stroke-width="${sw}"
      stroke-dasharray="${circ*pct} ${circ*(1-pct)}" transform="rotate(${rot} ${cx} ${cy})" stroke-linecap="butt"/>`;
  });
  return `<svg class="donut-svg" viewBox="0 0 200 200">
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="rgba(255,255,255,0.05)" stroke-width="${sw}"/>
    ${segs.join("")}
    <text x="${cx}" y="${cy-8}" text-anchor="middle" fill="#D4A853" font-family="Playfair Display,serif" font-size="11" font-weight="700">TOTAL</text>
    <text x="${cx}" y="${cy+8}" text-anchor="middle" fill="#F0EDE8" font-family="DM Sans,sans-serif" font-size="9">₹${(total/1000).toFixed(0)}K</text>
  </svg>`;
}

// ===== RESTAURANTS =====
function renderRestaurants(rests) {
  const el = document.getElementById("restaurants-content");
  if (!rests.length) { el.innerHTML=`<p style="color:var(--text-muted);padding:1rem">No restaurant data.</p>`; return; }
  el.innerHTML = `<div class="restaurants-grid">
    ${rests.map(r=>`
      <div class="resto-card">
        <div class="resto-name">${r.name||"Restaurant"}</div>
        <div class="resto-cuisine">🍴 ${r.cuisine||""}</div>
        <div class="resto-specialty">"${r.specialty||""}"</div>
        <div class="resto-meta">
          <span class="resto-price">${r.price_range||""}</span>
          <span class="stars">${"★".repeat(Math.round(r.rating||4))}${"☆".repeat(5-Math.round(r.rating||4))}</span>
        </div>
      </div>`).join("")}
  </div>`;
}

// ===== TIPS =====
function renderTips(tips, packing) {
  const el = document.getElementById("tips-content");
  const emojis = ["🧭","💊","📱","💧","🎒","🌤️","💳","🗣️","🏥","🔦"];
  el.innerHTML = `
    <div class="tips-grid">
      ${tips.map((t,i)=>`
        <div class="tip-card">
          <div class="tip-icon">${emojis[i%emojis.length]}</div>
          <div class="tip-text">${t}</div>
        </div>`).join("")}
    </div>
    <div style="margin-top:2rem">
      <h3 style="font-family:'Playfair Display',serif;margin-bottom:0.75rem">🎒 Packing List</h3>
      <div class="pack-grid">${packing.map(p=>`<div class="pack-item">✓ ${p}</div>`).join("")}</div>
    </div>`;
}

// ===== EMERGENCY =====
function renderEmergency(c) {
  const el = document.getElementById("emergency-content");
  if (!el) return;
  el.innerHTML = `<div class="emergency-grid">
    <div class="emergency-card"><span class="e-icon">👮</span><div><div class="e-lbl">Police</div><div class="e-num">${c.police||"100"}</div></div></div>
    <div class="emergency-card"><span class="e-icon">🚑</span><div><div class="e-lbl">Ambulance</div><div class="e-num">${c.ambulance||"108"}</div></div></div>
    <div class="emergency-card"><span class="e-icon">ℹ️</span><div><div class="e-lbl">Tourist Helpline</div><div class="e-num">${c.tourist_helpline||"1800-11-1363"}</div></div></div>
  </div>`;
}

// ===== WEATHER =====
async function loadWeatherFor(city) {
  try {
    const res = await fetch(`${API}/weather?city=${encodeURIComponent(city)}`);
    if (!res.ok) throw new Error();
    const json = await res.json();
    if (json.success) renderWeather(json.data);
    const fc = await fetch(`${API}/forecast?city=${encodeURIComponent(city)}`);
    const fcJson = await fc.json();
    if (fcJson.success) renderForecast(fcJson.data.forecast);
  } catch(e) { console.warn("Weather:", e.message); }
}

function renderWeather(w) {
  const el = document.getElementById("weather-content");
  if (!el) return;
  const iconMap={"01d":"☀️","01n":"🌙","02d":"⛅","02n":"⛅","03d":"☁️","04d":"☁️","09d":"🌧️","10d":"🌦️","11d":"⛈️","13d":"❄️","50d":"🌫️"};
  const icon = iconMap[w.icon]||"🌤️";
  el.innerHTML = `
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:1.5rem;align-items:start">
      <div class="weather-card" style="text-align:center;padding:2rem">
        <div style="font-size:4rem;margin-bottom:0.5rem">${icon}</div>
        <div style="font-size:1rem;font-weight:600;margin-bottom:0.25rem">${w.city}</div>
        <div class="weather-temp">${w.temp}°C</div>
        <div class="weather-desc">${w.description}</div>
        <div class="weather-stats">
          <div class="w-stat"><div class="w-stat-val">💧 ${w.humidity}%</div><div class="w-stat-lbl">Humidity</div></div>
          <div class="w-stat"><div class="w-stat-val">🌬️ ${w.wind_speed} km/h</div><div class="w-stat-lbl">Wind</div></div>
          <div class="w-stat"><div class="w-stat-val">👁️ ${w.visibility} km</div><div class="w-stat-lbl">Visibility</div></div>
        </div>
        <div style="margin-top:0.75rem;font-size:0.78rem;color:var(--text-muted)">${w.min_temp}°C — ${w.max_temp}°C · ${w.source==="live"?"Live":"Estimated"}</div>
      </div>
      <div>
        <h3 style="font-family:'Playfair Display',serif;margin-bottom:0.75rem">7-Day Forecast</h3>
        <div class="forecast-row" id="forecast-row"><div style="color:var(--text-muted);padding:1rem">Loading...</div></div>
      </div>
    </div>`;
}

function renderForecast(days) {
  const el = document.getElementById("forecast-row");
  if (!el || !days) return;
  const iconMap={"Sunny":"☀️","Partly Cloudy":"⛅","Cloudy":"☁️","Clear":"🌙","Rainy":"🌧️"};
  el.innerHTML = days.map(d=>`
    <div class="fc-card">
      <div class="fc-day">${d.day}</div>
      <div class="fc-day" style="font-size:0.65rem">${d.date}</div>
      <div class="fc-icon">${iconMap[d.description]||"🌤️"}</div>
      <div class="fc-temp">${d.temp_max}°<span>/${d.temp_min}°</span></div>
      <div class="fc-rain">💧 ${d.rain_chance}%</div>
    </div>`).join("");
}

// ===== HOTELS =====
async function loadHotelsFor(destination, budget) {
  try {
    const res = await fetch(`${API}/hotels?destination=${encodeURIComponent(destination)}&budget=${budget}`);
    if (!res.ok) throw new Error();
    const json = await res.json();
    if (json.success) renderHotels(json.data.hotels);
  } catch(e) { console.warn("Hotels:", e.message); }
}

function renderHotels(hotels) {
  const el = document.getElementById("hotels-content");
  if (!el) return;
  const badgeClass = t => t==="Luxury"?"badge-luxury":t==="Mid-range"?"badge-mid":"badge-budget";
  const stars = r => "★".repeat(Math.round(r))+"☆".repeat(5-Math.round(r));
  el.innerHTML = `<div class="hotels-grid">
    ${hotels.map(h=>`
      <div class="hotel-card">
        <img class="hotel-img" src="https://source.unsplash.com/400x250/?${encodeURIComponent(h.image_keyword||"hotel india")}"
             alt="${h.name}" loading="lazy"
             onerror="this.src='https://images.unsplash.com/photo-1566073771259-6a8506099945?w=400'">
        <div class="hotel-body">
          <span class="hotel-type-badge ${badgeClass(h.type)}">${h.type}</span>
          <div class="hotel-name">${h.name}</div>
          <div class="hotel-addr">📍 ${h.address}</div>
          <div class="hotel-amenities">${(h.amenities||[]).map(a=>`<span class="amenity-pill">${a}</span>`).join("")}</div>
          <div class="hotel-footer">
            <div class="hotel-price">₹${(h.price||0).toLocaleString("en-IN")} <span>/night</span></div>
            <div class="hotel-rating">
              <span class="stars" style="font-size:0.75rem">${stars(h.rating||4)}</span>
              <span>${h.rating}</span>
              <span style="color:var(--text-muted);font-size:0.72rem">(${h.reviews})</span>
            </div>
          </div>
        </div>
      </div>`).join("")}
  </div>`;
}

// ===== MAP & PLACES =====
async function loadPlacesFor(destination) {
  try {
    const res = await fetch(`${API}/places?destination=${encodeURIComponent(destination)}`);
    if (!res.ok) throw new Error();
    const json = await res.json();
    if (json.success) { renderPlaces(json.data.places); initMap(json.data.center, json.data.places); }
  } catch(e) { console.warn("Places:", e.message); }
}

function renderPlaces(places) {
  const el = document.getElementById("places-list");
  if (!el) return;
  const ti = {"Temple":"🛕","Trek":"🥾","Adventure":"🧗","Market":"🛒","Heritage":"🏛️",
    "Scenic":"🌄","Fort":"🏰","Beach":"🏖️","Waterfall":"💧","Wellness":"🧘","Market & Culture":"🪷","Nature":"🌿"};
  el.innerHTML = places.map(p=>`
    <div class="place-card">
      <div class="place-icon">${ti[p.type]||"📍"}</div>
      <div class="place-name">${p.name}</div>
      <div class="place-type">${p.type}</div>
      <div class="place-fee">${p.entry_fee===0?"🆓 Free Entry":"🎟️ ₹"+p.entry_fee}</div>
      <div style="margin-top:0.4rem">
        <span class="stars" style="font-size:0.75rem">${"★".repeat(Math.round(p.rating))}${"☆".repeat(5-Math.round(p.rating))}</span>
        <span style="font-size:0.75rem;color:var(--text-muted)"> ${p.rating}</span>
      </div>
    </div>`).join("");
}

function initMap(center, places) {
  if (!document.getElementById("leaflet-css")) {
    const link = document.createElement("link");
    link.id="leaflet-css"; link.rel="stylesheet";
    link.href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
    document.head.appendChild(link);
  }
  if (typeof L === "undefined") {
    const script = document.createElement("script");
    script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
    script.onload = () => createMap(center, places);
    document.head.appendChild(script);
  } else { createMap(center, places); }
}

function createMap(center, places) {
  const container = document.getElementById("map-container");
  if (!container || typeof L==="undefined") return;
  container.innerHTML = "";
  if (leafletMap) { leafletMap.remove(); leafletMap=null; }
  leafletMap = L.map("map-container").setView([center.lat, center.lng], 12);
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { attribution:"© OpenStreetMap" }).addTo(leafletMap);
  const icon = L.divIcon({
    html:`<div style="background:linear-gradient(135deg,#D4A853,#A07830);color:#1a0f00;width:30px;height:30px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);display:flex;align-items:center;justify-content:center;box-shadow:0 3px 10px rgba(0,0,0,0.4)"><span style="transform:rotate(45deg);font-size:13px">📍</span></div>`,
    iconSize:[30,30], iconAnchor:[15,30], className:""
  });
  places.forEach(p => {
    L.marker([p.lat, p.lng], { icon })
      .addTo(leafletMap)
      .bindPopup(`<b>${p.name}</b><br>${p.type}<br>${p.entry_fee===0?"Free Entry":"₹"+p.entry_fee}`)
      .bindTooltip(p.name, { direction:"top" });
  });
}

// ===== TABS =====
function switchTab(tab) {
  document.querySelectorAll(".tab-btn").forEach(b=>b.classList.remove("active"));
  document.querySelectorAll(".tab-content").forEach(c=>c.classList.remove("active"));
  document.querySelector(`[data-tab="${tab}"]`).classList.add("active");
  document.getElementById(`tab-${tab}`).classList.add("active");
  activeTab = tab;
  if (tab==="map" && leafletMap) setTimeout(()=>leafletMap.invalidateSize(), 100);
}

// ===== CHATBOT =====
function initChatbot() {
  const input = document.getElementById("chat-input");
  if (input) input.addEventListener("keypress", e => { if (e.key==="Enter") sendChat(); });
}
function toggleChat() { document.getElementById("chat-window").classList.toggle("open"); }

async function sendChat() {
  const input = document.getElementById("chat-input");
  const msg = input?.value?.trim();
  if (!msg) return;
  addMsg(msg, "user");
  input.value = "";
  if (!backendOnline) { addMsg("Backend offline. Start the Flask server first!", "bot"); return; }
  try {
    const context = tripData ? `User planned trip to ${tripData.destination} for ${tripData.duration_days} days.` : "";
    const res = await fetch(`${API}/chat`, {
      method:"POST", headers:{"Content-Type":"application/json"},
      body:JSON.stringify({ message:msg, context })
    });
    const json = await res.json();
    addMsg(json.response || "Happy to help with your travel questions!", "bot");
  } catch { addMsg("Can't connect. Is the Flask server running?", "bot"); }
}

function addMsg(text, type) {
  const el = document.getElementById("chat-messages");
  if (!el) return;
  const div = document.createElement("div");
  div.className = `msg msg-${type}`;
  div.textContent = text;
  el.appendChild(div);
  el.scrollTop = el.scrollHeight;
}

// ===== LOADER =====
function showLoader(text="Loading...", sub="") {
  const el = document.getElementById("loader");
  if (!el) return;
  document.getElementById("loader-text").textContent = text;
  document.getElementById("loader-sub").textContent = sub;
  el.classList.add("active");
}
function hideLoader() { document.getElementById("loader")?.classList.remove("active"); }

// ===== TOAST =====
function showToast(msg, type="info") {
  const colors={success:"#2ECC71",error:"#E74C3C",info:"#D4A853"};
  const tc={success:"#0d3b20",error:"#fff",info:"#1a0f00"};
  const toast = document.createElement("div");
  toast.style.cssText=`position:fixed;bottom:6rem;left:50%;transform:translateX(-50%) translateY(16px);
    background:${colors[type]||"#333"};color:${tc[type]||"#fff"};
    padding:0.75rem 1.5rem;border-radius:50px;font-size:0.9rem;font-weight:600;
    z-index:9999;opacity:0;transition:all 0.3s;box-shadow:0 4px 20px rgba(0,0,0,0.4);
    font-family:'DM Sans',sans-serif;max-width:90vw;text-align:center;`;
  toast.textContent = msg;
  document.body.appendChild(toast);
  setTimeout(()=>{toast.style.opacity="1";toast.style.transform="translateX(-50%) translateY(0)";},30);
  setTimeout(()=>{toast.style.opacity="0";setTimeout(()=>toast.remove(),300);},3500);
}

// ===== SHARE / PRINT / CLEAR =====
function shareTrip() {
  if (!tripData) { showToast("Generate a trip first!", "error"); return; }
  const text=`My ${tripData.destination} Trip!\n📅 ${tripData.duration_days} days | 💰 ₹${(tripData.total_budget_estimate||0).toLocaleString("en-IN")}\n✨ ${(tripData.highlights||[]).slice(0,3).join(", ")}\n\nPlanned with Yatra AI`;
  if (navigator.share) navigator.share({title:"Yatra AI Trip Plan",text}).catch(()=>{});
  else navigator.clipboard?.writeText(text).then(()=>showToast("Copied to clipboard!","success"));
}
function printTrip() { window.print(); }
function clearForm() {
  ["from-city","destination","activities"].forEach(id=>{const el=document.getElementById(id);if(el)el.value="";});
  const b=document.getElementById("budget"); if(b) b.value="";
  document.getElementById("results-section").style.display="none";
  tripData=null; travelers=1;
  document.getElementById("traveler-count").textContent="1";
  initDateDefaults();
  showToast("Form cleared!","info");
}