/* ====================================================================
   OPENBARE DATA — tegels per onderwerp; een onderwerp opent in een
   iframe met sandbox (alleen scripts, geen toegang tot deze pagina).
   De onderwerppagina (od/*.html) heeft een eigen CSP: geen netwerk.
   Routes: /openbare-data (tegels) en /openbare-data/bevolking.
   ==================================================================== */
const OD_ICON = {"Demografie": "<circle cx='24' cy='13' r='5'/><path d='M15 35v-4a9 9 0 0 1 18 0v4'/><circle cx='10.5' cy='18' r='4'/><path d='M3.5 35v-3a7 7 0 0 1 9.5-6.5'/><circle cx='37.5' cy='18' r='4'/><path d='M44.5 35v-3a7 7 0 0 0-9.5-6.5'/>", "Samenleven": "<circle cx='24' cy='20' r='13'/><ellipse cx='24' cy='20' rx='5.5' ry='13'/><path d='M11 20h26'/><circle cx='9' cy='38' r='3'/><circle cx='24' cy='40' r='3'/><circle cx='39' cy='38' r='3'/><path d='M14 31l-3 4M24 33v4M34 31l3 4'/>", "Wonen": "<path d='M3 25L15 15l12 10'/><path d='M7 22v16h16V22'/><path d='M21 17l12-10 12 10'/><path d='M25 14v24h16V14'/><path d='M12 38v-7h6v7M31 38v-8h6v8'/>", "Werk en opleiding": "<circle cx='17' cy='11' r='4.5'/><path d='M10 40V25a7 7 0 0 1 14 0v4h8'/><path d='M4 32h40M8 32v10M40 32v10'/><rect x='29' y='14' width='13' height='10' rx='1'/><path d='M35.5 24v4'/>", "Fysieke gezondheid": "<path d='M24 41S6 30 6 17a9 9 0 0 1 18-3 9 9 0 0 1 18 3c0 13-18 24-18 24z'/><path d='M10 24h7l3-6 4 11 3-5h11'/>", "Mentale gezondheid": "<path d='M30 42v-7h4a3 3 0 0 0 3-3v-5l3-1-3-6A15 15 0 1 0 14 33v9'/><path d='M23 26s-6-3.5-6-7.5a3 3 0 0 1 6-1 3 3 0 0 1 6 1c0 4-6 7.5-6 7.5z'/>", "Financiën": "<circle cx='24' cy='24' r='17'/><path d='M30 16a8 8 0 1 0 0 16'/><path d='M14 21h11M14 27h11'/>", "Zorg en ondersteuning": "<path d='M4 34l7-3 8 3h7a3 3 0 0 1 0 6H16'/><path d='M44 34l-7-3-8 3'/><path d='M24 26s-9-5-9-11a4.5 4.5 0 0 1 9-1.5 4.5 4.5 0 0 1 9 1.5c0 6-9 11-9 11z'/>"};
const OD_PAGINA = { bevolking: BASE_PATH + '/od/bevolking.html' };
const OD_ONDERWERPEN = [
  { id:'bevolking', naam:'Bevolking', icoon:'Demografie', open:true,
     tekst:'Groei en verhuizing, ouder worden en huishoudens, per kern.',
     zoek:'inwoners groei verhuizing geboorte sterfte leeftijd ouderen 65-plussers kinderen vergrijzing huishoudens alleenstaanden gezinnen herkomst' },
  { naam:'Wonen', icoon:'Wonen', tekst:'Woningen, WOZ-waarde, voorzieningen in de buurt en overlast.' },
  { naam:'Samenleven', icoon:'Samenleven', tekst:'Vrijwilligerswerk, mantelzorg, eenzaamheid en steun.' },
  { naam:'Gezondheid', icoon:'Fysieke gezondheid', tekst:'Leefstijl, beperkingen en ervaren gezondheid.' },
  { naam:'Mentale gezondheid', icoon:'Mentale gezondheid', tekst:'Stress, regie over het eigen leven, angst en depressie.' },
  { naam:'Werk en opleiding', icoon:'Werk en opleiding', tekst:'Opleidingsniveau, werk en uitkeringen.' },
  { naam:'Geld en inkomen', icoon:'Financiën', tekst:'Inkomen, armoede en schulden.' },
  { naam:'Zorg en ondersteuning', icoon:'Zorg en ondersteuning', tekst:'Wmo, jeugdzorg en bijstand.' },
];
let odHuidig = null;
const odSvg = n => '<svg viewBox="0 0 48 48" aria-hidden="true">' + OD_ICON[n] + '</svg>';
function odTegels() {
  document.getElementById('odTegels').innerHTML = OD_ONDERWERPEN.map(o => o.open
    ? `<button type="button" class="od-blok open" data-od="${o.id}"><span class="od-ic">${odSvg(o.icoon)}</span><h2>${o.naam}</h2><p>${o.tekst}</p>
        <span class="od-status">Bekijk ${o.naam.toLowerCase()} →</span></button>`
    : `<div class="od-blok dicht"><span class="od-ic">${odSvg(o.icoon)}</span><h2>${o.naam}</h2><p>${o.tekst}</p><span class="od-status">In voorbereiding</span></div>`).join('');
}
function odToon(sub) {
  odHuidig = OD_PAGINA[sub] ? sub : null;
  document.getElementById('odHome').hidden = !!odHuidig;
  document.getElementById('odSub').hidden = !odHuidig;
  const f = document.getElementById('odFrame');
  if (odHuidig && f.dataset.pagina !== odHuidig) { f.src = OD_PAGINA[odHuidig]; f.dataset.pagina = odHuidig; }
}
function odPad(sub) {
  const url = BASE_PATH + '/openbare-data' + (sub ? '/' + sub : '');
  if (location.pathname !== url) { try { history.pushState({ tab: 'openbaar', sub }, '', url); } catch (e) {} }
}
function openOpenbaar() {
  const delen = location.pathname.replace(BASE_PATH, '').split('/').filter(Boolean);
  odToon(delen[0] === 'openbare-data' ? (delen[1] || null) : odHuidig);
}
document.getElementById('odTegels').addEventListener('click', e => {
  const b = e.target.closest('[data-od]'); if (!b) return;
  odPad(b.dataset.od); odToon(b.dataset.od);
});
// Alleen berichten van ons eigen kader, en alleen de bekende opdracht 'terug'
window.addEventListener('message', e => {
  if (e.source !== document.getElementById('odFrame').contentWindow) return;
  if (e.data && e.data.od === 'terug') { odPad(null); odToon(null); }
});
document.getElementById('navOpenbaar').addEventListener('click', () => { odHuidig = null; }, true);
odTegels();
const hOnd = document.getElementById('homeOdOnd');
if (hOnd) hOnd.innerHTML = OD_ONDERWERPEN.map(o => `<span class="${o.open ? 'open' : ''}">${odSvg(o.icoon)}${o.naam}</span>`).join('');
if (typeof activeMainTab !== 'undefined' && activeMainTab === 'openbaar') openOpenbaar();
