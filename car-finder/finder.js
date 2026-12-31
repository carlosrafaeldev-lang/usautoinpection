/* Smart Car Finder — public page logic (Dec 26, 2026).
   One script for /car-finder/ and its SEO landing pages. Cars come
   from cars.json (the verified cache the freshness job maintains);
   the page renders facts only — listings, photos and prices belong
   to the dealers. Measurement goes through window.usaiTrack
   (assets/track.js) with the finder_* event types. */
var VEHICLE_MODELS = {"Acura": ["ADX", "CL", "ILX", "Integra", "Legend", "MDX", "NSX", "RDX", "RL", "RLX", "RSX", "SLX", "TL", "TLX", "TSX", "Vigor", "ZDX"], "Alfa Romeo": ["164", "4C", "8C", "Giulia", "GTV6", "Milano", "Spider", "Stelvio", "Tonale"], "Aston Martin": ["DB11", "DB12", "DB7", "DB9", "DBS", "DBX", "DBX707", "Lagonda", "Rapide", "V12 Vantage", "V8 Vantage", "Valhalla", "Valiant", "Vanquish", "Vanquish Zagato", "Vantage", "Virage"], "Audi": ["100", "200", "4000", "5000", "80", "90", "A3", "A4", "A4 allroad", "A5", "A6", "A6 allroad", "A7", "A8", "A8 L", "allroad", "Cabriolet", "Coupe", "e-tron", "e-tron GT", "e-tron Sportback", "Q3", "Q4", "Q5", "Q5 e", "Q6", "Q7", "Q8", "R8", "RS 3", "RS 4", "RS 5", "RS 6", "RS 6 Avant", "RS 7", "RS e-tron GT", "RS Q8", "S e-tron GT", "S3", "S4", "S5", "S6", "S7", "S8", "SQ5", "SQ6", "SQ7", "SQ8", "TT", "TT RS", "TTS", "V8"], "BMW": ["1 Series", "2 Series", "2002", "3 Series", "4 Series", "5 Series", "6 Series", "7 Series", "8 Series", "i3", "i4", "i5", "i7", "i8", "iX", "iX1", "iX3", "M2", "M3", "M4", "M5", "M6", "M8", "X1", "X2", "X3", "X4", "X5", "X6", "X7", "XM", "Z3", "Z4", "Z8"], "Buick": ["Allure", "Cascada", "Century", "Electra", "Enclave", "Encore", "Encore GX", "Envision", "Envista", "LaCrosse", "LeSabre", "Lucerne", "Park Avenue", "Rainier", "Reatta", "Regal", "Regal TourX", "Rendezvous", "Riviera", "Roadmaster", "Skyhawk", "Skylark", "Somerset", "Terraza", "Verano"], "Cadillac": ["60 Special", "Allante", "ATS", "Brougham", "Catera", "Celestiq", "Cimarron", "CT4", "CT5", "CT6", "CTS", "Deville", "DTS", "Eldorado", "ELR", "Escalade", "Escalade ESV", "Escalade IQ", "Escalade IQL", "Fleetwood", "Lyriq", "Optiq", "Seville", "SRX", "STS", "Vistiq", "XLR", "XT4", "XT5", "XT6", "XTS"], "Chevrolet": ["Astro", "Avalanche", "Aveo", "Beretta", "Blazer", "Bolt EUV", "Bolt EV", "Camaro", "Caprice", "Cavalier", "Chevette", "Citation", "Cobalt", "Colorado", "Corvette", "Cruze", "El Camino", "Equinox", "HHR", "Impala", "Lumina", "Malibu", "Metro", "Monte Carlo", "Nova", "Prizm", "S-10", "Silverado 1500", "Silverado 2500HD", "Silverado 3500HD", "Silverado EV", "Sonic", "Spark", "Spectrum", "SSR", "Suburban", "Tahoe", "Tracker", "Trailblazer", "Traverse", "Trax", "Vega", "Volt"], "Chrysler": ["200", "300", "300C", "Aspen", "Caravan", "Cirrus", "Concorde", "Conquest", "Cordoba", "Crossfire", "Daytona", "Dynasty", "FIFTH AVENUE", "Grand Caravan", "Grand Voyager", "Imperial", "Intrepid", "Laser", "LeBaron", "LHS", "Neon", "New Yorker", "NEWPORT", "Pacifica", "Prowler", "PT Cruiser", "Sebring", "Shadow", "Stratus", "TC", "Town and Country", "Viper", "Vision", "Voyager"], "Dodge": ["400", "600", "ARIES", "Avenger", "Caliber", "Caravan", "Challenger", "Charger", "Colt", "Conquest", "D-Series", "D50", "Dakota", "Dart", "Daytona", "DIPLOMAT", "Durango", "Dynasty", "Grand Caravan", "Hornet", "Intrepid", "Journey", "LANCER", "Magnum", "Mini Ram", "Mirada", "Monaco", "Neon", "Nitro", "OMNI", "Raider", "Ram", "RAM 50", "Ramcharger", "Rampage", "Shadow", "Shelby Charger", "Spirit", "ST.REGIS", "Stealth", "Stratus", "Viper", "W-Series"], "Ford": ["Aerostar", "Aspire", "Bronco", "Bronco Sport", "Contour", "Crown Victoria", "Edge", "Escape", "Escort", "Excursion", "Expedition", "Explorer", "F-150", "F-250 Super Duty", "F-350 Super Duty", "Fiesta", "Five Hundred", "Flex", "Focus", "Freestar", "Freestyle", "Fusion", "GT", "Maverick", "Mustang", "Mustang Mach-E", "Probe", "Ranger", "Taurus", "Taurus X", "Tempo", "Thunderbird", "Transit Connect", "Windstar"], "Genesis": ["G70", "G80", "G90", "GV60", "GV70", "GV80", "GV90"], "GMC": ["Acadia", "Canyon", "Envoy", "Hummer EV", "Jimmy", "Sierra 1500", "Sierra 2500HD", "Sierra 3500HD", "Sonoma", "Syclone", "Terrain", "Typhoon", "Yukon", "Yukon XL"], "Honda": ["Accord", "Civic", "Clarity", "CR-V", "CR-Z", "Crosstour", "Del Sol", "Element", "Fit", "HR-V", "Insight", "Odyssey", "Passport", "Pilot", "Prelude", "Prologue", "Ridgeline", "S2000"], "Hyundai": ["Accent", "Azera", "Elantra", "Elantra GT", "Elantra N", "Elantra Touring", "Entourage", "Equus", "Excel", "Genesis", "Genesis Coupe", "Ioniq", "Ioniq 5", "Ioniq 5 N", "Ioniq 6", "Ioniq 6 N", "Ioniq 9", "Kona", "Kona N", "Nexo", "Palisade", "Santa Cruz", "Santa Fe", "Santa Fe Sport", "Santa Fe XL", "Scoupe", "Sonata", "Stellar", "Tiburon", "Tucson", "Veloster", "Veloster N", "Venue", "Veracruz", "XG300", "XG350"], "Infiniti": ["EX35", "FX35", "FX37", "FX45", "FX50", "G20", "G25", "G35", "G37", "I30", "I35", "J30", "JX35", "M30", "M35", "M35h", "M37", "M45", "M56", "Q40", "Q45", "Q50", "Q60", "Q70", "Q70L", "QX30", "QX4", "QX50", "QX55", "QX56", "QX60", "QX65", "QX70", "QX80"], "Jaguar": ["E-PACE", "F-PACE", "F-TYPE", "I-PACE", "S-Type", "X-Type", "XE", "XF", "XJ", "XK"], "Jeep": ["Cherokee", "CJ-5", "CJ-6", "CJ-7", "CJ-8 Scrambler", "Comanche", "Commander", "Compass", "Gladiator", "Grand Cherokee", "Grand Cherokee L", "Grand Wagoneer", "Grand Wagoneer L", "J-10", "J-20", "Liberty", "Patriot", "Recon", "Renegade", "Wagoneer", "Wagoneer L", "Wagoneer S", "Wrangler"], "Kia": ["Amanti", "Borrego", "Cadenza", "Carnival", "EV3", "EV6", "EV9", "Forte", "Forte Koup", "K4", "K5", "K900", "Niro", "Optima", "Rio", "Rondo", "Sedona", "Seltos", "Sephia", "Sorento", "Soul", "Spectra", "Sportage", "Stinger", "Telluride"], "Land Rover": ["Defender", "Discovery", "Discovery Sport", "Freelander", "LR2", "LR3", "LR4", "Range Rover", "Range Rover Evoque", "Range Rover Sport", "Range Rover Velar"], "Lexus": ["CT", "ES", "GS", "GX", "HS", "IS", "LC", "LFA", "LS", "LX", "NX", "RC", "RX", "RZ", "SC", "TX", "TZ", "UX"], "Lincoln": ["Aviator", "Blackwood", "Continental", "Corsair", "LS", "Mark", "Mark LT", "MKC", "MKS", "MKT", "MKX", "MKZ", "Nautilus", "Navigator", "Navigator L", "Town Car", "Zephyr"], "Lotus": ["2-Eleven", "340R", "Eclat", "Elan", "Eletre", "Elise", "Elite", "Emira", "Esprit", "Europa", "Evora", "Exige", "Turbo Esprit"], "Mazda": ["323", "626", "929", "B-Series", "CX-3", "CX-30", "CX-5", "CX-50", "CX-7", "CX-70", "CX-9", "CX-90", "GLC", "Mazda2", "Mazda3", "Mazda5", "Mazda6", "Millenia", "MPV", "MX-3", "MX-30", "MX-5", "MX-6", "Navajo", "Protege", "RX-7", "RX-8", "Tribute"], "Mercedes-Benz": ["190", "240", "260", "280", "300", "350", "380", "400", "420", "500", "560", "600", "A-Class", "AMG GT", "B-Class", "C-Class", "CL-Class", "CLA-Class", "CLE", "CLK-Class", "CLS-Class", "E-Class", "EQB-Class", "EQC-Class", "EQE-Class", "EQS-Class", "G-Class", "GL-Class", "GLA-Class", "GLB-Class", "GLC-Class", "GLE-Class", "GLK-Class", "GLS-Class", "M-Class", "ML-Class", "R-Class", "S-Class", "SL-Class", "SLC-Class", "SLK-Class", "SLR McLaren", "SLS-Class"], "MINI": ["Clubman", "Convertible", "Cooper", "Cooper Convertible", "Cooper Coupe", "Cooper Roadster", "Countryman", "Hardtop", "Paceman"], "Mitsubishi": ["3000GT", "Cordia", "Diamante", "Eclipse", "Eclipse Cross", "Endeavor", "Expo", "Galant", "i-MiEV", "Lancer", "Lancer Evolution", "Mighty Max", "Mirage", "Mirage G4", "Montero", "Montero Sport", "Outlander", "Outlander PHEV", "Outlander Sport", "Precis", "Raider", "Sigma", "Starion", "Tredia"], "Nissan": ["200SX", "240SX", "300ZX", "350Z", "370Z", "Altima", "Ariya", "Armada", "Axxess", "Cube", "Frontier", "GT-R", "Juke", "Kicks", "Kicks Play", "Leaf", "Maxima", "Micra", "Murano", "Nissan Z", "NX", "Pathfinder", "Pickup", "PULSAR", "Quest", "Rogue", "Rogue Select", "Rogue Sport", "Sentra", "Sentra Classic", "Stanza", "Stanza Wagon", "Titan", "Versa", "Versa Note", "X-Trail", "Xterra"], "Porsche": ["718 Boxster", "718 Cayman", "718 Spyder", "911", "918", "924", "928", "944", "968", "Boxster", "Cayenne", "Cayman", "Macan", "Panamera", "Taycan"], "Ram": ["1500", "2500", "3500", "Dakota"], "Rolls-Royce": ["Camargue", "Corniche", "Cullinan", "Dawn", "Flying Spur", "Ghost", "Park Ward", "Phantom", "Silver Dawn", "Silver Seraph", "Silver Spirit", "Silver Spur", "Spectre", "Touring Limousine", "Wraith"], "Subaru": ["Ascent", "B9 Tribeca", "Baja", "Brat", "BRZ", "Crosstrek", "Forester", "Impreza", "Justy", "Legacy", "Loyale", "Outback", "Solterra", "SVX", "Trailseeker", "Uncharted", "WRX", "XT", "XT6", "XV CrossTrek"], "Tesla": ["Cybertruck", "Model 3", "Model S", "Model X", "Model Y", "Roadster"], "Toyota": ["4Runner", "86", "Avalon", "bZ", "bZ Woodland", "bZ4X", "C-HR", "Camry", "Camry Solara", "Celica", "Corolla", "Corolla Cross", "Corolla iM", "Corolla Matrix", "Corona", "Cressida", "Crown", "Crown Signia", "Echo", "FJ Cruiser", "GR Corolla", "GR86", "Grand Highlander", "Highlander", "Land Cruiser", "Mirai", "MR2", "Paseo", "Previa", "Prius", "Prius C", "Prius Prime", "Prius V", "RAV4", "RAV4 Prime", "Sequoia", "Sienna", "Starlet", "Supra", "T100", "Tacoma", "Tercel", "Tundra", "Venza", "Yaris", "Yaris iA"], "Volkswagen": ["Arteon", "Atlas", "Atlas Cross Sport", "Beetle", "Cabrio", "CABRIOLET", "CC", "Corrado", "Dasher", "e-Golf", "Eos", "EuroVan", "FOX", "Golf", "Golf Alltrack", "Golf GTI", "Golf R", "Golf SportWagen", "GTI", "ID. Buzz", "ID.4", "Jetta", "Jetta GLI", "Jetta SportWagen", "Jetta Wagon", "Passat", "Phaeton", "Quantum", "R32", "Rabbit", "Routan", "Scirocco", "Taos", "Tiguan", "Tiguan Limited", "Touareg", "Vanagon"], "Volvo": ["240", "740", "760", "850", "940", "960", "C30", "C40", "C70", "EX30", "EX90", "S40", "S60", "S70", "S80", "S90", "V40", "V50", "V60", "V70", "V90", "XC40", "XC60", "XC70", "XC90"], "Fiat": ["124 Spider", "500", "500e", "500L", "500X", "Brava", "Spider 2000", "X 1/9"], "Maserati": ["Biturbo", "Coupe", "Ghibli", "Grancabrio", "Granturismo", "Grecale", "Levante", "MC20", "MCPura", "Merak", "Quattroporte", "Spyder"], "Bentley": ["Arnage", "Azure", "Bentayga", "Brooklands", "Continental", "Continental Flying Spur", "Continental GT", "Flying Spur", "Mulsanne"], "Ferrari": ["12Cilindri", "296", "308", "328", "348", "355", "360", "430", "456", "458", "488", "512 TR", "550 Maranello", "575M Maranello", "599", "612 Scaglietti", "812", "California", "California T", "Daytona SP3", "Enzo", "F12", "F40", "F430", "F50", "F8", "FF", "GTC4Lusso", "LaFerrari", "Mondial", "Portofino", "Portofino M", "Purosangue", "Roma", "SF90", "Testarossa"], "Lamborghini": ["Aventador", "Countach", "Diablo", "Gallardo", "Huracan", "Murcielago", "Revuelto", "Roadster", "Temerario", "URUS"], "McLaren": ["540C", "570GT", "570S", "600LT", "620R", "625C", "650S", "675LT", "720S", "750S", "765LT", "Artura", "ELVA", "GT", "GTS", "MP4-12C", "P1", "SENNA", "SENNA GTR"], "Rivian": ["R1S", "R1T", "R2"], "Lucid": ["Air", "Gravity"], "Scion": ["FR-S", "iA", "iM", "iQ", "tC", "xA", "xB", "xD"], "Pontiac": ["6000", "Aztek", "Bonneville", "Catalina", "Fiero", "Firebird", "G3", "G5", "G6", "G8", "Grand AM", "Grand Lemans", "Grand Prix", "GTO", "J2000", "Lemans", "Montana", "Montana SV6", "Parisienne", "Phoenix", "Safari", "Solstice", "Sunbird", "Sunfire", "T1000", "Tempest", "Torrent", "Trans Sport", "Vibe"], "Saturn": ["Astra", "Aura", "Ion", "L200", "L300", "LS", "LS1", "LS2", "LW1", "LW2", "LW200", "LW300", "Outlook", "Relay", "SC1", "SC2", "Sky", "SL", "SL1", "SL2", "SW1", "SW2", "Vue"], "Hummer": ["H1", "H2", "H3", "H3T"]};
(function(){
  "use strict";
  var WORKER = "https://usautoinspection-booking.mflautomotivegroup.workers.dev";
  var root = document.getElementById("cfRoot");
  if (!root) return;
  var DATA_URL = root.getAttribute("data-cars") || "cars.json";
  var MODE = root.getAttribute("data-mode") || "main";
  var INSP_PRICE = {"Cape Coral":280,"Fort Myers":280,"Estero":330,"Bonita Springs":330,"Punta Gorda":330,"Naples":360,"Port Charlotte":360};
  var TRAVEL_NOTE = {330:" ($280 + $50 travel)",360:" ($280 + $80 travel)"};
  var CARS = [];
  var $ = function(id){ return document.getElementById(id); };
  var MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

  function fmtPrice(n){
    if (n == null) return "";
    var opts = (n % 1 !== 0) ? {minimumFractionDigits:2, maximumFractionDigits:2} : {maximumFractionDigits:0};
    return "$" + Number(n).toLocaleString("en-US", opts);
  }
  function fmtMiles(n, approx){ return (approx ? "\u2248" : "") + Number(n).toLocaleString("en-US"); }
  function esc(s){ return String(s == null ? "" : s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;"); }
  function fmtDate(iso){
    if (!iso) return "";
    var p = String(iso).split("-");
    if (p.length !== 3) return String(iso);
    var m = MONTHS[Number(p[1]) - 1] || p[1];
    return m + " " + Number(p[2]) + ", " + p[0];
  }
  function slug(s){ return String(s || "").toLowerCase().replace(/&[a-z]+;/g," ").replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"").slice(0,40); }
  function carSlug(car){ return slug(car.mk + " " + car.md); }
  function track(t, car){ try { if (window.usaiTrack) window.usaiTrack(t, car ? carSlug(car) : undefined); } catch(e){} }

  /* ---------- form helpers ---------- */
  function fillYears(sel, anyLabel, selected){
    sel.innerHTML = "";
    if (anyLabel){ var o=document.createElement("option"); o.value=""; o.textContent=anyLabel; sel.appendChild(o); }
    for (var y=2026; y>=2010; y--){ var op=document.createElement("option"); op.value=y; op.textContent=y; sel.appendChild(op); }
    if (selected) sel.value = selected;
  }
  function fillMakes(sel){
    sel.innerHTML = "";
    var o=document.createElement("option"); o.value=""; o.textContent="Choose a make"; sel.appendChild(o);
    Object.keys(VEHICLE_MODELS).sort().forEach(function(mk){ var op=document.createElement("option"); op.value=mk; op.textContent=mk; sel.appendChild(op); });
    var ot=document.createElement("option"); ot.value="Other"; ot.textContent="Other"; sel.appendChild(ot);
  }
  function fillModels(makeSel, modelSel){
    var mk = makeSel.value;
    modelSel.innerHTML = "";
    var o=document.createElement("option"); o.value=""; o.textContent = mk ? "Any model" : "Pick a make first"; modelSel.appendChild(o);
    if (mk && VEHICLE_MODELS[mk]){ VEHICLE_MODELS[mk].forEach(function(md){ var op=document.createElement("option"); op.value=md; op.textContent=md; modelSel.appendChild(op); }); }
    if (mk){ var ot=document.createElement("option"); ot.value="Other"; ot.textContent="Other"; modelSel.appendChild(ot); }
  }

  /* ---------- /book/ hand-off: everything the card knows ---------- */
  function bookURL(car){
    var q = "year=" + encodeURIComponent(car.y) + "&make=" + encodeURIComponent(car.mk) + "&model=" + encodeURIComponent(car.md) + "&city=" + encodeURIComponent(car.city);
    if (car.dealer) q += "&dealer=" + encodeURIComponent(car.dealer);
    if (car.price != null) q += "&price=" + encodeURIComponent(car.price);
    if (car.miles != null) q += "&miles=" + encodeURIComponent(car.miles);
    if (car.vin) q += "&vin=" + encodeURIComponent(car.vin);
    if (car.stock) q += "&stock=" + encodeURIComponent(car.stock);
    if (car.url) q += "&listing=" + encodeURIComponent(car.url);
    if (car.sellerphone) q += "&sellerphone=" + encodeURIComponent(car.sellerphone);
    return "https://www.usautoinspection.com/book/?" + q;
  }
  function inspLine(city){
    var p = INSP_PRICE[city];
    if (!p) return "Pre-Purchase Inspection";
    return "Pre-Purchase Inspection \u2014 " + fmtPrice(p) + " in " + esc(city) + (TRAVEL_NOTE[p] || "");
  }
  function factLine(label, val){ return val ? "<li>" + label + " <b>" + esc(val) + "</b></li>" : ""; }

  /* ---------- card rendering ---------- */
  function shareText(car){
    return "Take a look at this " + car.y + " " + car.name + " in " + car.city + " \u2014 " + fmtPrice(car.price) + ", " + fmtMiles(car.miles, car.approx) + " miles. Found it with the Smart Car Finder: https://www.usautoinspection.com/car-finder/?car=" + car.id;
  }
  function cardHTML(car, sharedId){
    var total = car.total ? "<small>Dealer\u2019s page total: " + fmtPrice(car.total) + "</small>" : "<small>Price shown on the dealer\u2019s page</small>";
    var note = car.note ? '<p class="cf-note">' + esc(car.note) + "</p>" : "";
    var photo = car.photo_url ? '<div class="cf-photowrap"><a class="cf-photo" data-cf="' + esc(car.id) + '" href="' + esc(car.url) + '" target="_blank" rel="noopener"><img src="' + esc(car.photo_url) + '" alt="' + esc(car.y + " " + car.name) + ' at ' + esc(car.dealer) + '" loading="lazy" onerror="var w=this.closest(\'.cf-photowrap\'); if(w) w.style.display=\'none\';"></a><div class="cf-credit">Photo: dealer listing</div></div>' : "";
    var shared = sharedId && sharedId === car.id ? '<span class="cf-minetag">Shared with you</span>' : "";
    var stamps = '<div class="cf-stamps"><span class="cf-stamp">\u2713 Verified link</span>'
      + (car.seen ? '<span class="cf-stamp">Last seen ' + esc(fmtDate(car.seen)) + "</span>" : "") + "</div>";
    return '<article class="cf-card" id="car-' + esc(car.id) + '">'
      + photo + shared
      + '<div class="car">' + esc(car.y) + " " + esc(car.name) + "</div>"
      + '<div class="price">' + fmtPrice(car.price) + total + "</div>"
      + '<ul class="cf-facts">'
      + "<li>Miles <b>" + fmtMiles(car.miles, car.approx) + "</b></li>"
      + factLine("Color", car.color)
      + factLine("Engine", car.engine)
      + factLine("Transmission", car.transmission)
      + factLine("Drivetrain", car.drivetrain)
      + factLine("Body", car.body)
      + factLine("Fuel", car.fuel)
      + "<li>Dealer <b>" + esc(car.dealer) + "</b></li>"
      + "<li>City <b>" + esc(car.city) + ", FL</b></li>"
      + "</ul>" + note
      + '<div class="cf-notinsp"><div class="tag">Not inspected yet</div><p>This vehicle has not been inspected by U.S. Auto Inspection. The listing, photos and price are the dealer\u2019s.</p></div>'
      + '<div class="cf-actions">'
      + '<a class="cf-abtn cf-inspect" data-cf="' + esc(car.id) + '" href="' + esc(bookURL(car)) + '">Inspect This Car Before You Buy<small>' + inspLine(car.city) + "</small></a>"
      + '<a class="cf-abtn cf-dealer" data-cf="' + esc(car.id) + '" href="' + esc(car.url) + '" target="_blank" rel="noopener">View at dealer</a>'
      + "</div>"
      + '<div class="cf-share"><span>Share this car:</span>'
      + '<a href="sms:?&body=' + encodeURIComponent(shareText(car)) + '">Text</a>'
      + '<a href="https://wa.me/?text=' + encodeURIComponent(shareText(car)) + '" target="_blank" rel="noopener">WhatsApp</a></div>'
      + '<div class="cf-alert" data-alert="' + esc(car.id) + '"><button type="button" class="cf-alertbtn" data-alert-open="' + esc(car.id) + '">Price-drop alert \u2014 text me if it drops</button>'
      + '<form class="cf-alertform" data-alert-form="' + esc(car.id) + '" hidden>'
      + '<input type="tel" inputmode="tel" autocomplete="tel" placeholder="Your cell phone" aria-label="Your cell phone" data-alert-phone="' + esc(car.id) + '">'
      + '<span class="cf-hp" aria-hidden="true"><input type="text" name="fieldRef" tabindex="-1" autocomplete="off" data-alert-hp="' + esc(car.id) + '"></span>'
      + '<button type="submit" class="cf-alertgo">Alert me</button>'
      + '<span class="cf-alertmsg" data-alert-msg="' + esc(car.id) + '" role="status"></span></form></div>'
      + stamps
      + '<div class="cf-found">Found ' + esc(fmtDate(car.found)) + ' on the dealer\u2019s website</div>'
      + "</article>";
  }
  var DISCLAIMER = '<p class="cf-sellfast">Cars sell fast \u2014 if the one you pick is gone, we\u2019ll tell you right away and your options are in our Terms.</p>'
    + '<p class="cf-disclaimer">Results are cars we found on dealers\u2019 public websites. U.S. Auto Inspection does not sell vehicles, does not represent any dealer, and makes no statement about any car\u2019s condition, history or value. The only way to know what we found is to inspect it \u2014 that\u2019s what we do.</p>';
  var CONVENTION = '<p class="cf-convention">Prices are the dealer\u2019s advertised vehicle price. When the dealer\u2019s page also shows a total with fees, we note it under the price.</p>';

  function latestSeen(){
    var best = "";
    CARS.forEach(function(c){ if (c.seen && c.seen > best) best = c.seen; });
    return best;
  }
  function showResults(headHTML, cardsHTML, footHTML){
    var s = $("cfSearching"); if (s) s.hidden = true;
    $("cfResultsHead").innerHTML = headHTML;
    $("cfCards").innerHTML = cardsHTML;
    $("cfResultsFoot").innerHTML = footHTML;
    $("cfResults").hidden = false;
    $("cfResults").scrollIntoView({behavior:"smooth", block:"start"});
  }
  function hideOutputs(){ var r=$("cfResults"); if(r) r.hidden=true; var s=$("cfSearching"); if(s) s.hidden=true; }

  /* ---------- price-drop alerts (delegated) ---------- */
  document.addEventListener("click", function(ev){
    var open = ev.target.closest ? ev.target.closest("[data-alert-open]") : null;
    if (open){
      var f = document.querySelector('[data-alert-form="' + open.getAttribute("data-alert-open") + '"]');
      if (f){ f.hidden = !f.hidden; var inp = f.querySelector("input[type=tel]"); if (inp && !f.hidden) inp.focus(); }
      return;
    }
    var a = ev.target.closest ? ev.target.closest("a[data-cf]") : null;
    if (a){
      var car = null;
      for (var i=0;i<CARS.length;i++) if (CARS[i].id === a.getAttribute("data-cf")) { car = CARS[i]; break; }
      if (a.classList.contains("cf-inspect")) track("finder_inspect_click", car);
      else if (a.classList.contains("cf-dealer") || a.classList.contains("cf-photo")) track("finder_view_dealer", car);
    }
  });
  document.addEventListener("submit", function(ev){
    var form = ev.target.closest ? ev.target.closest("[data-alert-form]") : null;
    if (!form) return;
    ev.preventDefault();
    var id = form.getAttribute("data-alert-form");
    var car = null;
    for (var i=0;i<CARS.length;i++) if (CARS[i].id === id) { car = CARS[i]; break; }
    if (!car) return;
    var phone = form.querySelector("[data-alert-phone]").value.trim();
    var hp = form.querySelector("[data-alert-hp]").value;
    var msg = form.querySelector("[data-alert-msg]");
    msg.textContent = "Saving\u2026";
    fetch(WORKER + "/finder/alert", { method:"POST", headers:{"Content-Type":"application/json"},
      body: JSON.stringify({ phone: phone, listingUrl: car.url, carLabel: car.y + " " + car.name + " \u2014 " + car.dealer + ", " + car.city, priceSeen: car.price, fieldRef: hp }) })
      .then(function(r){ return r.json().then(function(j){ return {status:r.status, j:j}; }); })
      .then(function(res){
        if (res.status === 201 && res.j.ok){
          form.innerHTML = '<span class="cf-alertok">\u2713 You\u2019re on the list. If this car\u2019s price drops, we\u2019ll text you.</span>';
        } else {
          msg.textContent = (res.j && res.j.error) ? res.j.error : "That didn\u2019t go through \u2014 please try again.";
        }
      })
      .catch(function(){ msg.textContent = "That didn\u2019t go through \u2014 please try again."; });
  });

  /* ---------- email-the-results capture ---------- */
  var tsToken = "", tsStatus = "";
  window.cfTsSuccess = function(token){ tsToken = token || ""; tsStatus = ""; };
  window.cfTsExpired = function(){ tsToken = ""; tsStatus = "expired"; };
  window.cfTsError = function(){ tsToken = ""; tsStatus = "unavailable"; };
  var lastCriteria = {};
  var emailForm = $("cfEmailForm");
  if (emailForm){
    emailForm.addEventListener("submit", function(ev){
      ev.preventDefault();
      var em = $("cfEmail").value.trim();
      var token = tsToken;
      try { if (window.turnstile && typeof window.turnstile.getResponse === "function") token = window.turnstile.getResponse() || token; } catch(e){}
      var status = token ? "" : (tsStatus || (window.turnstile ? "" : "unavailable"));
      fetch(WORKER + "/finder/email", { method:"POST", headers:{"Content-Type":"application/json"},
        body: JSON.stringify({ email: em, criteria: lastCriteria, turnstileToken: token || "", turnstileStatus: status, fieldRef: "" }) })
        .then(function(r){ return r.json().then(function(j){ return {status:r.status, j:j}; }); })
        .then(function(res){
          if (res.status === 201 && res.j.ok){
            $("cfEmailBox").innerHTML = '<p class="cf-sent">\u2713 Request received. We\u2019ll run this search and email the options we find to <b>' + esc(em) + "</b>.</p>";
          } else {
            var m = $("cfEmailMsg"); if (m) m.textContent = (res.j && res.j.error) ? res.j.error : "That didn\u2019t go through \u2014 please try again.";
            try { if (window.turnstile && typeof window.turnstile.reset === "function") window.turnstile.reset(); } catch(e){}
            tsToken = "";
          }
        })
        .catch(function(){ var m = $("cfEmailMsg"); if (m) m.textContent = "That didn\u2019t go through \u2014 please try again."; });
    });
  }

  /* ---------- not-in-cache state (honest: no live search runs) ---------- */
  function showNotCached(criteria){
    lastCriteria = criteria || {};
    var r = $("cfResults"); if (r) r.hidden = true;
    var s = $("cfSearching"); if (!s) return;
    s.hidden = false;
    s.scrollIntoView({behavior:"smooth", block:"start"});
  }

  /* ---------- facets (Find door) ---------- */
  function engineBucket(car){
    var e = (car.engine || "").toLowerCase();
    if (!e) return "";
    if (e.indexOf("electric") >= 0) return "Electric";
    if (car.fuel === "Hybrid") return "Hybrid";
    if (e.indexOf("diesel") >= 0) return "Diesel";
    if (/\bv8\b/.test(e)) return "V8";
    if (/\bv6\b/.test(e)) return "V6";
    if (/\bi-?3\b/.test(e)) return "3-Cylinder";
    if (/\bi-?4\b/.test(e) || /4-cylinder/.test(e) || e === "i4") return "4-Cylinder";
    return "";
  }
  var FACETS = [
    { id:"fColor", key:function(c){ return c.color || ""; } },
    { id:"fEngine", key:function(c){ return engineBucket(c); } },
    { id:"fTrans",  key:function(c){ return c.transmission || ""; } },
    { id:"fDrive",  key:function(c){ return c.drivetrain || ""; } },
    { id:"fBody",   key:function(c){ return c.body || ""; } },
    { id:"fFuel",   key:function(c){ return c.fuel || ""; } }
  ];
  var fYearFrom=$("fYearFrom"), fYearTo=$("fYearTo"), fMake=$("fMake"), fModel=$("fModel"), fPrice=$("fPrice"), fMiles=$("fMiles"), fCity=$("fCity");
  var dYear=$("dYear"), dMake=$("dMake"), dModel=$("dModel");
  function primaryPool(){
    var mk = fMake.value, md = fModel.value, city = fCity.value;
    var yFrom = fYearFrom.value ? Number(fYearFrom.value) : null;
    var yTo = fYearTo.value ? Number(fYearTo.value) : null;
    if (yFrom != null && yTo != null && yFrom > yTo){ var sw = yFrom; yFrom = yTo; yTo = sw; }
    return CARS.filter(function(c){
      if (mk && c.mk !== mk) return false;
      if (md && c.md !== md) return false;
      if (city && c.city !== city) return false;
      if (yFrom != null && c.y < yFrom) return false;
      if (yTo != null && c.y > yTo) return false;
      return true;
    });
  }
  function refreshFacets(){
    if (!fMake) return;
    var pool = primaryPool();
    FACETS.forEach(function(f){
      var sel = $(f.id); if (!sel) return;
      var cur = sel.value, counts = {};
      pool.forEach(function(c){ var v = f.key(c); if (v) counts[v] = (counts[v] || 0) + 1; });
      var vals = Object.keys(counts).sort();
      sel.innerHTML = "";
      var o = document.createElement("option"); o.value = ""; o.textContent = "Any"; sel.appendChild(o);
      vals.forEach(function(v){ var op = document.createElement("option"); op.value = v; op.textContent = v + " (" + counts[v] + ")"; sel.appendChild(op); });
      sel.value = (cur && counts[cur]) ? cur : "";
    });
  }

  function showNoMatch(line, why, poolCount, what){
    var head = "<h2>Options we found for you \u2014 <span>searched " + esc(fmtDate(latestSeen())) + "</span></h2>"
      + '<div class="cf-nomatch"><p>' + line + "</p>"
      + "<small>Our latest search did find " + poolCount + (poolCount===1 ? " car" : " cars") + " (" + esc(what) + ") \u2014 " + why + "</small></div>";
    showResults(head, "", DISCLAIMER);
  }

  /* ---------- Door 1: Find ---------- */
  function runFind(userInitiated, sharedId){
    var mk = fMake.value, md = fModel.value;
    var yFrom = fYearFrom.value ? Number(fYearFrom.value) : null;
    var yTo = fYearTo.value ? Number(fYearTo.value) : null;
    var cap = fPrice.value ? Number(fPrice.value) : null;
    var maxMiles = fMiles.value ? Number(fMiles.value) : null;
    var city = fCity.value;
    if (userInitiated && mk && mk !== "Other") track("finder_search", {mk:mk, md:md});
    if (!mk || mk === "Other" || md === "Other"){ showNotCached({make:mk, model:md, city:city, yearFrom:fYearFrom.value, yearTo:fYearTo.value, maxPrice:fPrice.value, maxMiles:fMiles.value}); return; }
    if (yFrom != null && yTo != null && yFrom > yTo){ var sw = yFrom; yFrom = yTo; yTo = sw; }
    var pool = CARS.filter(function(c){
      if (c.mk !== mk) return false;
      if (md && c.md !== md) return false;
      if (city && c.city !== city) return false;
      return true;
    });
    if (!pool.length){ showNotCached({make:mk, model:md, city:city, yearFrom:fYearFrom.value, yearTo:fYearTo.value, maxPrice:fPrice.value, maxMiles:fMiles.value}); return; }
    var what = mk + (md ? " " + md : "") + (city ? " in " + city : " across the area");
    var ranged = pool.filter(function(c){
      if (yFrom != null && c.y < yFrom) return false;
      if (yTo != null && c.y > yTo) return false;
      if (maxMiles != null && c.miles > maxMiles) return false;
      return true;
    });
    if (!ranged.length){ showNoMatch("No cars in our latest run match that range \u2014 try widening it.", "just not inside the years or miles you picked. Set the year range or the max miles to Any and search again.", pool.length, what); return; }
    var out = ranged.filter(function(c){ return cap == null || c.price <= cap; });
    if (!out.length){ showNoMatch("No cars in our latest run match those filters \u2014 try widening them.", "just not under the max price you picked. Raise the max price and search again.", pool.length, what); return; }
    var faceted = out.filter(function(c){
      for (var i = 0; i < FACETS.length; i++){
        var sel = $(FACETS[i].id);
        if (sel && sel.value && FACETS[i].key(c) !== sel.value) return false;
      }
      return true;
    });
    if (!faceted.length){ showNoMatch("No cars in our latest run match those filters \u2014 try widening them.", "just not with the More filters you picked. Set one of them back to Any and search again.", pool.length, what); return; }
    out = faceted;
    out.sort(function(a,b){
      if (sharedId){ if (a.id === sharedId) return -1; if (b.id === sharedId) return 1; }
      return a.price - b.price || a.miles - b.miles;
    });
    var head = "<h2>Options we found for you \u2014 <span>searched " + esc(fmtDate(latestSeen())) + "</span></h2>"
      + '<p class="cf-honest">We searched dealer websites across the Cape Coral &amp; Fort Myers area for cars matching your request. Listings, photos and prices belong to the dealers \u2014 tap through to see each car on the dealer\u2019s own site.</p>'
      + CONVENTION
      + '<p class="cf-summary">Showing ' + out.length + (out.length===1 ? " option" : " options") + " from our latest search.</p>";
    showResults(head, out.map(function(c){ return cardHTML(c, sharedId); }).join(""), DISCLAIMER);
    if (sharedId){
      var el = document.getElementById("car-" + sharedId);
      if (el) setTimeout(function(){ el.scrollIntoView({behavior:"smooth", block:"center"}); }, 350);
    }
  }

  /* ---------- Door 2: Compare / YOUR DEAL ---------- */
  var fetchedDeal = null; // facts pulled from a pasted listing link
  function mineCardHTML(mine){
    var car = { y: mine.y, mk: mine.mk, md: mine.md, city: mine.city || "", dealer: mine.dealer || "", price: mine.price, miles: mine.miles, vin: mine.vin || "", stock: "", url: mine.listing || "", sellerphone: "" };
    var q = bookURL(car);
    var facts = "<li>Price <b>" + fmtPrice(mine.price) + "</b></li>"
      + (mine.miles != null ? "<li>Miles <b>" + fmtMiles(mine.miles, false) + "</b></li>" : "")
      + "<li>Dealer <b>" + esc(mine.dealer || "Your find") + "</b></li>";
    return '<article class="cf-card mine"><span class="cf-minetag">Your deal</span>'
      + '<div class="car">' + esc(mine.y) + " " + esc(mine.mk) + " " + esc(mine.md) + "</div>"
      + '<div class="price">' + fmtPrice(mine.price) + "<small>The car you already found</small></div>"
      + '<ul class="cf-facts">' + facts + "</ul>"
      + '<div class="cf-actions"><a class="cf-abtn cf-inspect" href="' + esc(q) + '">Inspect This Car Before You Buy<small>Pre-Purchase Inspection \u2014 from $280</small></a></div>'
      + '<div class="cf-found">Entered by you just now</div></article>';
  }
  function runCompare(){
    var mk = dMake.value, md = dModel.value, yr = dYear.value;
    var price = parseFloat($("dPrice").value), milesRaw = $("dMiles").value, dealer = $("dDealer").value.trim();
    if (!mk || mk === "Other" || !md || md === "Other" || !yr || !(price > 0)){ showNotCached({make:mk, model:md}); return; }
    track("finder_search", {mk:mk, md:md});
    var mine = { y:Number(yr), mk:mk, md:md, price:price, miles: milesRaw==="" ? null : Number(milesRaw), dealer: dealer,
                 listing: fetchedDeal ? fetchedDeal.listing : "", vin: fetchedDeal ? (fetchedDeal.facts.vin || "") : "" };
    if (fetchedDeal && fetchedDeal.facts.dealer && !dealer) mine.dealer = fetchedDeal.facts.dealer;
    var poolAll = CARS.filter(function(c){ return c.mk === mk && c.md === md; });
    if (!poolAll.length){ showNotCached({make:mk, model:md}); return; }
    var sameYear = poolAll.filter(function(c){ return c.y === mine.y; });
    var otherYears = sameYear.length === 0;
    var pool = otherYears ? poolAll : sameYear;
    var entries = pool.map(function(c){ return {mine:false, car:c}; });
    entries.push({mine:true, car:mine});
    entries.sort(function(a,b){
      var pa = a.mine ? mine.price : a.car.price, pb = b.mine ? mine.price : b.car.price;
      if (pa !== pb) return pa - pb;
      var ma = a.mine ? (mine.miles||0) : a.car.miles, mb = b.mine ? (mine.miles||0) : b.car.miles;
      return ma - mb;
    });
    var cheaper = pool.filter(function(c){ return c.price < mine.price; }).length;
    var label = mine.y + " " + mk + " " + md;
    var summary;
    if (otherYears){
      summary = "No other " + label + " turned up in our latest search \u2014 here are the other " + mk + " " + md + "s we found in the area, all years, lined up with yours.";
    } else {
      summary = "We found " + pool.length + " other " + label + (pool.length===1 ? "" : "s") + " at dealers in the area. "
        + (cheaper > 0 ? cheaper + (cheaper===1 ? " is" : " are") + " listed below your price." : "None of the ones we found is listed below your price.");
    }
    var head = "<h2>Same year. Same model. <span>Every dealer in the area \u2014 compared.</span></h2>"
      + '<p class="cf-summary">' + esc(summary) + "</p>" + CONVENTION;
    var cards = entries.map(function(e){ return e.mine ? mineCardHTML(mine) : cardHTML(e.car); }).join("");
    showResults(head, cards, DISCLAIMER);
  }

  /* Paste-a-link: pull the facts the dealer's page declares. */
  var fetchBtn = $("cfFetchBtn");
  if (fetchBtn){
    fetchBtn.addEventListener("click", function(){
      var url = $("dUrl").value.trim();
      var note = $("cfFetchNote");
      if (!url){ note.textContent = "Paste the listing link first."; return; }
      note.textContent = "Reading the dealer\u2019s page\u2026";
      fetchBtn.disabled = true;
      fetch(WORKER + "/finder/fetch", { method:"POST", headers:{"Content-Type":"application/json"}, body: JSON.stringify({ url: url }) })
        .then(function(r){ return r.json(); })
        .then(function(res){
          fetchBtn.disabled = false;
          if (!res.ok){
            fetchedDeal = null;
            note.textContent = res.reason === "notfound"
              ? "That listing seems to be gone. Fill in the details below and compare the same way."
              : "We couldn\u2019t read that page \u2014 many dealer sites block automatic reading. Fill in the details below and compare the same way.";
            return;
          }
          fetchedDeal = res;
          var f = res.facts || {};
          if (f.year){ fillYears(dYear, null, String(f.year)); }
          if (f.make && VEHICLE_MODELS[f.make]){ dMake.value = f.make; fillModels(dMake, dModel); }
          if (f.model && dMake.value){
            var opts = dModel.options, picked = "";
            for (var i=0;i<opts.length;i++){ if (opts[i].value && f.model.toLowerCase().indexOf(opts[i].value.toLowerCase()) === 0) { picked = opts[i].value; break; } }
            if (picked) dModel.value = picked;
          }
          if (f.price) $("dPrice").value = f.price;
          if (f.miles) $("dMiles").value = f.miles;
          if (f.dealer) $("dDealer").value = f.dealer;
          note.textContent = "We read: " + [f.year, f.make, f.model].filter(Boolean).join(" ") + (f.price ? " \u2014 " + fmtPrice(f.price) : "") + (f.miles ? " \u00b7 " + fmtMiles(f.miles,false) + " miles" : "") + ". Check the fields below, then compare.";
        })
        .catch(function(){ fetchBtn.disabled = false; note.textContent = "We couldn\u2019t read that page. Fill in the details below and compare the same way."; });
    });
  }

  /* ---------- doors ---------- */
  var doorFind=$("cfDoorFind"), doorDeal=$("cfDoorDeal"), doorOut=$("cfDoorOut");
  var panelFind=$("cfPanelFind"), panelDeal=$("cfPanelDeal"), panelOut=$("cfPanelOut");
  function setDoor(which){
    var map = { find:[doorFind,panelFind], deal:[doorDeal,panelDeal], out:[doorOut,panelOut] };
    Object.keys(map).forEach(function(k){
      var d = map[k][0], p = map[k][1];
      if (!d || !p) return;
      var on = k === which;
      d.classList.toggle("active", on); d.setAttribute("aria-selected", on ? "true" : "false");
      p.hidden = !on;
    });
    hideOutputs();
  }
  if (doorFind){
    doorFind.addEventListener("click", function(){ setDoor("find"); });
    doorDeal.addEventListener("click", function(){ setDoor("deal"); });
    if (doorOut) doorOut.addEventListener("click", function(){ setDoor("out"); });
    var outGo = $("cfOutGo");
    if (outGo) outGo.addEventListener("click", function(){ setDoor("find"); if (panelFind) panelFind.scrollIntoView({behavior:"smooth", block:"start"}); });
  }

  /* ---------- landing mode ---------- */
  function runLanding(){
    var mk = root.getAttribute("data-make"), md = root.getAttribute("data-model"), city = root.getAttribute("data-city");
    var out = CARS.filter(function(c){ return c.mk === mk && c.md === md && c.city === city; });
    out.sort(function(a,b){ return a.price - b.price || a.miles - b.miles; });
    var headEl = $("cfLandHead"), cardsEl = $("cfLandCards"), footEl = $("cfLandFoot");
    if (!out.length){
      headEl.innerHTML = '<p class="cf-summary">Our latest search doesn\u2019t have a ' + esc(mk + " " + md) + ' in ' + esc(city) + ' right now \u2014 cars move fast. <a href="/car-finder/">Search the whole area</a> or leave your email on the Finder and we\u2019ll send what we find.</p>';
      cardsEl.innerHTML = ""; footEl.innerHTML = "";
      return;
    }
    headEl.innerHTML = '<p class="cf-summary">Showing ' + out.length + (out.length===1 ? " option" : " options") + " from our latest search \u2014 searched " + esc(fmtDate(latestSeen())) + ".</p>" + CONVENTION;
    cardsEl.innerHTML = out.map(function(c){ return cardHTML(c); }).join("");
    footEl.innerHTML = DISCLAIMER;
  }

  /* ---------- chips ---------- */
  var CHIPS = [
    ["Toyota","RAV4","Fort Myers","Toyota RAV4 \u00b7 Fort Myers"],
    ["Ford","F-150","Cape Coral","Ford F-150 \u00b7 Cape Coral"],
    ["Tesla","Model 3","Fort Myers","Tesla Model 3 \u00b7 Fort Myers"],
    ["Mazda","CX-5","Fort Myers","Mazda CX-5 \u00b7 Fort Myers"],
    ["Jeep","Wrangler","Naples","Jeep Wrangler \u00b7 Naples"],
    ["Kia","Telluride","Cape Coral","Kia Telluride \u00b7 Cape Coral"],
    ["Nissan","Rogue","Fort Myers","Nissan Rogue \u00b7 Fort Myers"],
    ["Chevrolet","Silverado 1500","Port Charlotte","Chevrolet Silverado \u00b7 Port Charlotte"]
  ];

  /* ---------- boot ---------- */
  function boot(){
    if (MODE === "landing"){ runLanding(); return; }
    fillYears(fYearFrom, "Any"); fillYears(fYearTo, "Any"); fillMakes(fMake); fillModels(fMake, fModel);
    fillYears(dYear, null); fillMakes(dMake); fillModels(dMake, dModel);
    fMake.addEventListener("change", function(){ fillModels(fMake, fModel); refreshFacets(); });
    fModel.addEventListener("change", refreshFacets);
    fCity.addEventListener("change", refreshFacets);
    fYearFrom.addEventListener("change", refreshFacets);
    fYearTo.addEventListener("change", refreshFacets);
    dMake.addEventListener("change", function(){ fillModels(dMake, dModel); });
    refreshFacets();
    $("cfFindBtn").addEventListener("click", function(){ runFind(true); });
    $("cfDealBtn").addEventListener("click", runCompare);
    var chipsEl = $("cfChips");
    CHIPS.forEach(function(ch){
      var b = document.createElement("button");
      b.type = "button"; b.className = "cf-chip"; b.textContent = ch[3];
      b.addEventListener("click", function(){
        fMake.value = ch[0]; fillModels(fMake, fModel); fModel.value = ch[1];
        fYearFrom.value = ""; fYearTo.value = ""; fPrice.value = ""; fMiles.value = ""; fCity.value = ch[2];
        refreshFacets();
        runFind(true);
      });
      chipsEl.appendChild(b);
    });
    // Deep links: ?car=<id> (shared car) and ?make=&model=&city= (from landing pages)
    var q = new URLSearchParams(location.search);
    var sharedId = q.get("car");
    if (sharedId){
      var car = null;
      for (var i=0;i<CARS.length;i++) if (CARS[i].id === sharedId) { car = CARS[i]; break; }
      if (car){
        fMake.value = car.mk; fillModels(fMake, fModel); fModel.value = car.md; fCity.value = car.city;
        refreshFacets();
        runFind(false, sharedId);
        return;
      }
      var note = $("cfSharedNote");
      if (note){ note.hidden = false; }
    }
    var qm = q.get("make"), qd = q.get("model"), qc = q.get("city");
    if (qm && VEHICLE_MODELS[qm]){
      fMake.value = qm; fillModels(fMake, fModel);
      if (qd) fModel.value = qd;
      if (qc) fCity.value = qc;
      refreshFacets();
      runFind(false);
    }
  }

  fetch(DATA_URL, { credentials: "omit" })
    .then(function(r){ if (!r.ok) throw new Error("cars " + r.status); return r.json(); })
    .then(function(data){ CARS = Array.isArray(data) ? data : []; boot(); })
    .catch(function(){
      var host = $("cfResults") || root;
      var div = document.createElement("div");
      div.className = "cf-nomatch";
      div.innerHTML = "<p>Our latest search results couldn\u2019t load just now.</p><small>Please refresh in a moment \u2014 or <a href=\"/contact/\">send us the car you\u2019re looking for</a> and we\u2019ll search for you.</small>";
      host.parentNode.insertBefore(div, host);
    });
})();
