/* A telepíthető webapp saját részei: telepítési képernyő, offline működés, frissítés, mentés fájlba, vissza gomb. */
const Pwa = {
  ev: null, reg: null, upd: false, skip: false,
  app: matchMedia('(display-mode: standalone)').matches || navigator.standalone === true,
  ios: /iPad|iPhone|iPod/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1),
  phone: /Android|iPad|iPhone|iPod/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1),
  /* Üzenetküldő appok beépített böngészője: onnan nem lehet telepíteni */
  inapp: /FBAN|FBAV|FB_IAB|Instagram|Messenger|; wv\)/.test(navigator.userAgent),
  /* Első megnyitás böngészőben: előbb telepítés. iPhone-on a kezdőképernyős app külön tárhelyet kap, a böngészőben beírt adat nem jönne át. */
  gate() { if (Pwa.app || Pwa.skip) return false; Pwa.open(true); return true; },
  open(first) {
    const li = l => html`<ol class="steps">${l.map(x => html`<li>${x}</li>`)}</ol>`, url = location.origin + location.pathname;
    UI.open(() => html`${first ? '' : head('Telepítés')}<div class="art"><p style="margin:${first ? '28px' : '0'} 0 18px"><img src="icons/icon-192.png" width="88" height="88" alt=""></p><h1>${first ? 'Vasnapló' : 'Tedd ki a kezdőképernyőre'}</h1>
      ${!Pwa.phone ? html`<p>Ez egy telefonra való app. Nyisd meg a telefonodon ezt a címet, és onnan telepítsd:</p><p><b style="word-break:break-all">${url}</b></p>`
      : Pwa.inapp ? html`<p>Innen nem lehet telepíteni, mert egy másik app beépített böngészőjében vagy. Nyisd meg ezt a címet ${Pwa.ios ? 'a Safariban' : 'a Chrome-ban'}:</p><p><b style="word-break:break-all">${url}</b></p><button class="btn w mt" data-a="pwaCopy">Cím másolása</button>`
      : Pwa.ios ? html`${S.profile ? html`<p>A kezdőképernyős app külön tárhelyet kap, ezért az itteni naplód magától nem megy át. Előbb mentsd el, és az új ikonról megnyitva töltsd vissza.</p><p><button class="btn sec w" data-a="bkSave">Mentés készítése</button></p>` : html`<p>Telepítsd a kezdőképernyőre, és onnan nyisd meg. A felmérést már ott töltsd ki: amit itt, a böngészőben írsz be, az nem kerül át az appba.</p>`}${li([html`Koppints a Safariban a <b>három pontra</b>, majd a <b>Megosztás</b> sorra (négyzet, belőle felfelé mutató nyíl). Ha a Megosztás gombja rögtön látszik, azt nyomd meg.`, html`Megnyílik egy lap, felül emberekkel és appokkal. <b>Görgesd lefelé</b>, és válaszd ezt: <b>Hozzáadás a Főképernyőhöz</b>. Ha nincs ott, a lap legalján koppints a <b>Műveletek szerkesztése</b> sorra, és ott add hozzá.`, html`A következő ablakban legyen bekapcsolva a <b>Megnyitás webappként</b>, majd koppints a <b>Hozzáadás</b> gombra.`, html`Nyisd meg a Vasnaplót az új ikonról.`])}`
      : Pwa.ev ? html`<p>Egy koppintás, és ott lesz az ikonja a többi app között. Utána internet nélkül is működik.</p><button class="btn w mt" data-a="pwaInstall">Telepítés</button>`
      : html`<p>Kerüljön ki az ikonja a többi app közé. Utána internet nélkül is működik.</p>${li([html`Koppints a Chrome jobb felső sarkában a <b>három pontra</b>.`, html`Válaszd a <b>Hozzáadás a kezdőképernyőhöz</b> vagy az <b>App telepítése</b> sort, majd a <b>Telepítés</b> gombot.`, html`Nyisd meg a Vasnaplót az új ikonról.`])}`}
      ${first ? html`<button class="btn sec w mt2" data-a="pwaSkip">${Pwa.phone ? 'Csak kipróbálom a böngészőben' : 'Megnyitom itt is'}</button>` : ''}</div>`, { full: true, lock: !!first });
    Pwa.gateOpen = !!first;
  },
  card() {
    if (Pwa.upd) return html`<section><button class="li note y" data-a="pwaUpd"><span class="grow"><b>Új verzió érkezett</b><span class="s" style="color:inherit">Koppints, és frissül. Az adataid megmaradnak.</span></span>${I.right}</button></section>`;
    if (!Pwa.app && Pwa.phone) return html`<section><button class="li note" data-a="pwaOpen"><span class="grow"><b>Tedd ki a kezdőképernyőre</b><span class="s">${Pwa.ios ? 'Előbb készíts mentést: az app külön tárhelyet kap, ott kell visszatöltened.' : 'Így külön appként nyílik, és internet nélkül is megy.'}</span></span>${I.right}</button></section>`;
    const n = Object.keys(S.days).length, d = S.lastBackup ? D.diff(S.lastBackup, D.ymd()) : 999;
    return n >= 10 && d >= 30 ? html`<section><button class="li note" data-a="backup"><span class="grow"><b>Ideje elmenteni a naplódat</b><span class="s">${S.lastBackup ? 'Az utolsó mentés ' + d + ' napos.' : 'Még nincs mentésed.'} Csak ezen a telefonon van meg.</span></span>${I.right}</button></section>` : '';
  },
  /* iPhone-on a megosztás menüből a Fájlokba menthető, Androidon letöltés */
  async save(text, name) {
    try {
      const f = new File([text], name, { type: 'application/json' });
      if (Pwa.ios && navigator.canShare?.({ files: [f] })) { await navigator.share({ files: [f] }); toast('Mentés kész'); return true; }
      const u = URL.createObjectURL(f), a = document.createElement('a'); a.href = u; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); toast('A Letöltések közé mentettem'); return true;
    } catch (e) { if (e?.name !== 'AbortError') toast('Nem sikerült a mentés. Próbáld újra.'); return false; }
  },
  async start() {
    if (Pwa.app) navigator.storage?.persist?.().catch(() => { });
    /* Vissza gomb: az előzményekben annyi bejegyzés van, ahány lapot be lehet zárni. A főképernyőről a rendszer kilép. */
    let mute = false; const sync = () => {
      const want = UI.sheets.length + (UI.tab !== 'ma' ? 1 : 0), have = history.state?.vn || 0;
      for (let i = have + 1; i <= want; i++) history.pushState({ vn: i }, ''); if (have > want) { mute = true; history.go(want - have); }
    };
    if (Pwa.app) { document.addEventListener('click', () => setTimeout(sync, 60)); addEventListener('popstate', () => { if (mute) { mute = false; return; } goBack(); setTimeout(sync, 60); }); }
    if (!('serviceWorker' in navigator)) return;
    let had = !!navigator.serviceWorker.controller; navigator.serviceWorker.addEventListener('controllerchange', () => { if (had) location.reload(); had = true; });
    try {
      const r = Pwa.reg = await navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }), ready = () => { if (r.waiting && navigator.serviceWorker.controller && !Pwa.upd) { Pwa.upd = true; if (S.profile && UI.tab === 'ma') render(); } };
      ready(); r.addEventListener('updatefound', () => { const w = r.installing; w?.addEventListener('statechange', () => { if (w.state === 'installed') ready(); }); });
      let last = Date.now(); document.addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() - last > 36e5) { last = Date.now(); r.update().catch(() => { }); } });
    } catch (e) { console.warn(e); }
  }
};
addEventListener('beforeinstallprompt', e => { e.preventDefault(); Pwa.ev = e; if (Pwa.gateOpen && UI.sheets.length) UI.redraw(); });
addEventListener('appinstalled', () => { Pwa.ev = null; if (Pwa.gateOpen) { UI.close(9); UI.open(() => html`<div class="art"><h1 style="margin-top:40px">Telepítve</h1><p>Keresd a sárga ikont a kezdőképernyőn vagy az appok között, és onnan nyisd meg. Pár másodperc, mire megjelenik.</p></div>`, { full: true, lock: true }); } else toast('Telepítve'); });
const PWA_ACT = {
  pwaOpen() { Pwa.open(false); }, pwaSkip() { Pwa.skip = true; Pwa.gateOpen = false; UI.close(9); openWizard(true); },
  async pwaInstall() { const e = Pwa.ev; if (!e) return; Pwa.ev = null; e.prompt(); const r = await e.userChoice.catch(() => null); if (r?.outcome !== 'accepted' && UI.sheets.length) UI.redraw(); },
  pwaCopy() { navigator.clipboard?.writeText(location.origin + location.pathname).then(() => toast('Kimásolva'), () => toast('Jelöld ki, és másold kézzel.')); },
  async pwaUpd() { await Store.flush(); const w = Pwa.reg?.waiting; if (w) w.postMessage('skip'); else location.reload(); }
};
