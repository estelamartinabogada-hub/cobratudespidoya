/* Banner de cookies y Google Analytics 4, comunes a todas las páginas.
   - Analytics NO se carga hasta que el visitante pulsa «Aceptar» (si rechaza, Google no recibe nada).
   - La elección se guarda en localStorage ("cookies" = "si" | "no"); cualquier enlace con data-cookies vuelve a abrir el banner.
   - Eventos: cdyTrack("nombre", {…}) desde la página; los clics en WhatsApp, correo y teléfono se registran solos. */
(function(){
  const GA_ID = "G-L1FC6GG466";
  const KEY = "cookies";
  const POLICY = new URL("politica-cookies.html", document.currentScript.src).href;

  const TXT = {
    es: { msg: "Usamos cookies de Google Analytics para saber cómo se usa la web y de dónde llegan las consultas. Solo se activan si las aceptas.", ok: "Aceptar", no: "Rechazar", pol: "Política de cookies" },
    ca: { msg: "Fem servir galetes de Google Analytics per saber com s'utilitza el web i d'on arriben les consultes. Només s'activen si les acceptes.", ok: "Acceptar", no: "Rebutjar", pol: "Política de galetes" },
    en: { msg: "We use Google Analytics cookies to understand how the website is used and where enquiries come from. They are only enabled if you accept them.", ok: "Accept", no: "Reject", pol: "Cookie policy" }
  };

  let choice = null;
  try{ choice = localStorage.getItem(KEY); }catch(e){}
  let loaded = false;

  window.dataLayer = window.dataLayer || [];
  function gtag(){ dataLayer.push(arguments); }

  function loadGA(){
    if(loaded) return;
    loaded = true;
    gtag("consent", "default", { ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied", analytics_storage: "granted" });
    gtag("js", new Date());
    gtag("config", GA_ID);
    const s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtag/js?id=" + GA_ID;
    document.head.appendChild(s);
  }

  // Solo se envía si hay consentimiento
  window.cdyTrack = function(name, params){
    if(choice === "si" && loaded) gtag("event", name, params || {});
  };

  // Al retirar el consentimiento se borran las cookies de Analytics
  function clearGA(){
    const host = location.hostname.replace(/^www\./, "");
    document.cookie.split(";").map(c=>c.split("=")[0].trim()).filter(n=>/^_ga/.test(n)).forEach(n=>{
      ["", "; domain=" + host, "; domain=." + host].forEach(d=>{ document.cookie = n + "=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/" + d; });
    });
  }

  function save(v){
    const before = choice;
    choice = v;
    try{ localStorage.setItem(KEY, v); }catch(e){}
    hide();
    if(v === "si") loadGA();
    else if(before === "si"){
      // Primero se le quita el permiso a Analytics para que no vuelva a escribir sus cookies
      window["ga-disable-" + GA_ID] = true;
      gtag("consent", "update", { analytics_storage: "denied" });
      clearGA();
      location.reload();
    }
  }

  // ── Banner ──
  const css = `
  .ck{position:fixed; left:14px; right:14px; bottom:14px; z-index:200; max-width:760px; margin-inline:auto;
      background:var(--surface,#fff); color:var(--ink,#25323F); border:1.5px solid var(--line,#DCE4EE); border-radius:12px;
      box-shadow:0 12px 40px -12px rgba(0,0,0,.35); padding:16px 18px; display:flex; gap:14px 18px; align-items:center; flex-wrap:wrap;
      font-family:"Source Serif 4",Georgia,serif; font-size:.92rem; line-height:1.5}
  .ck[hidden]{display:none}
  .ck p{margin:0; flex:1 1 320px}
  .ck a{color:var(--primary,#3F6FA3)}
  .ck .ck-b{display:flex; gap:10px; flex:0 0 auto}
  .ck button{font-family:"Archivo","Helvetica Neue",Arial,sans-serif; font-weight:700; font-size:.9rem; padding:10px 20px; border-radius:6px; cursor:pointer;
      border:1.5px solid var(--primary,#3F6FA3); background:var(--primary,#3F6FA3); color:var(--on-primary,#fff); min-width:110px}
  @media(max-width:520px){ .ck .ck-b{width:100%} .ck button{flex:1} }`;
  let box = null;
  function lang(){ const l = document.documentElement.lang; return TXT[l] ? l : "es"; }
  function render(){
    if(!box) return;
    const t = TXT[lang()];
    box.setAttribute("aria-label", t.pol);
    box.innerHTML = `<p>${t.msg} <a href="${POLICY}">${t.pol}</a>.</p>
      <div class="ck-b"><button type="button" data-v="si">${t.ok}</button><button type="button" data-v="no">${t.no}</button></div>`;
    box.querySelectorAll("button").forEach(b=>b.addEventListener("click", ()=>save(b.dataset.v)));
  }
  function show(){
    if(!box){
      const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
      box = document.createElement("div"); box.className = "ck"; box.setAttribute("role", "dialog");
      document.body.appendChild(box);
    }
    render();
    box.hidden = false;
  }
  function hide(){ if(box) box.hidden = true; }

  // El banner sigue el idioma que se elija en la página
  new MutationObserver(render).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });

  document.addEventListener("click", e=>{
    const a = e.target.closest("a, [data-cookies]");
    if(!a) return;
    if(a.hasAttribute("data-cookies")){ e.preventDefault(); show(); return; }
    const h = a.getAttribute("href") || "";
    if(h.includes("wa.me/")) cdyTrack("clic_whatsapp");
    else if(h.startsWith("mailto:")) cdyTrack("clic_email");
    else if(h.startsWith("tel:")) cdyTrack("clic_telefono");
  });

  if(choice === "si") loadGA();
  else if(choice === "no") clearGA();   // por si quedó algún resto de una aceptación anterior
  else {
    if(document.readyState === "loading") document.addEventListener("DOMContentLoaded", show);
    else show();
  }
})();
