/* Set this to the address that should receive requests (a form service or the
   agency's own handler). While it is empty, the form runs in preview mode and
   tells the visitor plainly that nothing was sent. */
var FORM_ENDPOINT = "https://formsubmit.co/ajax/cheryl@myfavoritemouse.com";

var $ = function (id) { return document.getElementById(id); };
var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

function setSelect(id, value) {
  var el = $(id); if (!el || !value) return;
  for (var i = 0; i < el.options.length; i++) if (el.options[i].text === value) el.selectedIndex = i;
}
function go(id) {
  var t = $(id); if (!t) return;
  t.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
}
document.addEventListener("click", function (e) {
  var a = e.target.closest("[data-go]"); if (!a) return;
  e.preventDefault();
  setSelect("resort", a.dataset.resort); setSelect("trip", a.dataset.trip);
  if (a.dataset.go === "request" && $("result") && !$("result").hidden) showForm();
  go(a.dataset.go);
});

/* Home page trip chooser */
var PICKS = {
  couple:  { title: "Sandals Resorts", text: "Adults-only, all-inclusive beachfront resorts built for two. There are 17 to choose from on eight islands.", trip: "Couples getaway", href: "sandals/index.html", link: "Compare Sandals resorts" },
  family:  { title: "Beaches Resorts", text: "All-inclusive resorts for every age, with waterparks, Kids Camp and rooms sized for families.", trip: "Family vacation", href: "beaches/index.html", link: "Compare Beaches resorts" },
  wedding: { title: "A wedding or honeymoon at Sandals or Beaches", text: "Sandals if it is adults only, Beaches if children are coming. Qualifying stays include the wedding package.", trip: "Wedding", href: "weddings-honeymoons.html", link: "See weddings and honeymoons" },
  vows:    { title: "ReTie the Knot", text: "A vow renewal ceremony with family and friends along, for newly or long-married couples.", trip: "Vow renewal", href: "weddings-honeymoons.html", link: "See vow renewals" },
  group:   { title: "Beaches Resorts", text: "Beaches welcomes best friends and groups of any size. For an adults-only group of couples, ask about Sandals.", trip: "Friends or group trip", href: "beaches/index.html", link: "Compare Beaches resorts" }
};
var current = "couple";
document.querySelectorAll(".chip").forEach(function (c) {
  c.addEventListener("click", function () {
    current = c.dataset.pick; var p = PICKS[current];
    document.querySelectorAll(".chip").forEach(function (o) { o.setAttribute("aria-pressed", String(o === c)); });
    $("ans-title").textContent = p.title; $("ans-text").textContent = p.text;
    $("ans-link").textContent = p.link; $("ans-link").setAttribute("href", p.href);
  });
});
if ($("ans-go")) $("ans-go").addEventListener("click", function () {
  setSelect("trip", PICKS[current].trip);
  if (!$("result").hidden) showForm();
  go("request");
});

/* Request form */
if ($("req")) (function () {
  var d = new Date();
  $("when").min = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0");
  if (location.hash === "#request") setTimeout(function () { go("request"); }, 50);
})();

function fail(id, msg) {
  $(id).setAttribute("aria-invalid", msg ? "true" : "false");
  $(id).setAttribute("aria-describedby", id + "-err");
  $(id + "-err").textContent = msg || "";
  return !msg;
}
function monthLabel(v) {
  if (!v) return "Flexible";
  var p = v.split("-"), names = ["January","February","March","April","May","June","July","August","September","October","November","December"];
  return names[Number(p[1]) - 1] + " " + p[0];
}
function collect() {
  var by = $("by-phone").checked ? "Phone" : "Email";
  var kids = Number($("kids").value) || 0, adults = Number($("adults").value) || 1;
  var resort = $("resort").value ? $("resort").options[$("resort").selectedIndex].text : "Not sure yet";
  return [
    ["Name", $("name").value.trim()], ["Reach me by", by],
    ["Email", $("email").value.trim()], ["Phone", $("phone").value.trim()],
    ["Trip", $("trip").value], ["Resort", resort],
    ["Travel month", monthLabel($("when").value)], ["Nights", $("nights").value || "Not sure"],
    ["Travelers", adults + (adults === 1 ? " adult" : " adults") + (kids ? ", " + kids + (kids === 1 ? " child" : " children") : "")],
    ["Notes", $("notes").value.trim()], ["Sent from", document.title.split(" | ")[0]]
  ].filter(function (r) { return r[1]; });
}
function showForm() { $("result").hidden = true; $("req").hidden = false; }
function showResult(rows, sent, by) {
  $("res-title").textContent = sent ? "Request sent" : "Preview: this request was not sent";
  $("res-text").textContent = sent
    ? "A GalaxSea travel consultant will contact you by " + by.toLowerCase() + " with resort options and pricing."
    : "This is what a GalaxSea travel consultant will receive.";
  var n = $("res-notice"); n.hidden = sent;
  n.textContent = sent ? "" : "The form is not connected to an inbox yet. To reach GalaxSea Cruises and Tours now, call (732) 613-8444.";
  var dl = $("res-list"); dl.textContent = "";
  rows.forEach(function (r) {
    var dt = document.createElement("dt"), dd = document.createElement("dd");
    dt.textContent = r[0]; dd.textContent = r[1]; dl.appendChild(dt); dl.appendChild(dd);
  });
  $("req").hidden = true; $("result").hidden = false; $("result").focus();
}
if ($("req")) {
  $("req").addEventListener("submit", function (e) {
    e.preventDefault();
    var by = $("by-phone").checked ? "Phone" : "Email";
    var email = $("email").value.trim(), phone = $("phone").value.trim();
    var ok = fail("name", $("name").value.trim() ? "" : "Enter your name so we know who to ask for.");
    var emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    var phoneOk = phone.replace(/\D/g, "").length >= 10;
    ok = fail("email", by === "Email" && !emailOk ? "Enter an email address like name@example.com." : (email && !emailOk ? "Check this email address, or leave it blank." : "")) && ok;
    ok = fail("phone", by === "Phone" && !phoneOk ? "Enter a phone number with area code." : "") && ok;
    if (!ok) { var bad = document.querySelector('#req [aria-invalid="true"]'); if (bad) bad.focus(); return; }
    var rows = collect();
    if (!FORM_ENDPOINT) { showResult(rows, false, by); return; }
    var body = {}; rows.forEach(function (r) { body[r[0]] = r[1]; });
    body._subject = "Island Perfect request: " + (body.Trip || "Trip") + " for " + (body.Name || "a visitor");
    body._template = "table";
    if (body.Email) body._replyto = body.Email;
    var btn = document.querySelector('#req button[type="submit"]'); if (btn) { btn.disabled = true; btn.textContent = "Sending..."; }
    var done = function () { if (btn) { btn.disabled = false; btn.textContent = "Request information"; } };
    fetch(FORM_ENDPOINT, { method: "POST", headers: { "Content-Type": "application/json", "Accept": "application/json" }, body: JSON.stringify(body) })
      .then(function (r) { if (!r.ok) throw new Error(); return r.json(); })
      .then(function (j) { if (j && String(j.success) === "false") throw new Error(); done(); showResult(rows, true, by); })
      .catch(function () {
        done(); showResult(rows, false, by);
        $("res-title").textContent = "Your request could not be sent";
        $("res-notice").textContent = "Something went wrong on our side. Call (732) 613-8444, or copy the request below and try again in a few minutes.";
      });
  });
  $("res-edit").addEventListener("click", function () { showForm(); $("name").focus(); });
  $("res-copy").addEventListener("click", function () {
    var text = [].map.call($("res-list").querySelectorAll("dt"), function (dt) { return dt.textContent + ": " + dt.nextElementSibling.textContent; }).join("\n");
    var b = $("res-copy");
    try { navigator.clipboard.writeText(text).then(function () { b.textContent = "Copied"; }, function () { b.textContent = "Copy not available here"; }); }
    catch (err) { b.textContent = "Copy not available here"; }
  });
}

/* Header menu on small screens */
(function () {
  var t = document.querySelector(".menu-toggle"), n = $("main-nav");
  if (!t || !n) return;
  function set(open) { t.setAttribute("aria-expanded", String(open)); document.documentElement.classList.toggle("menu-open", open); }
  t.addEventListener("click", function () { set(t.getAttribute("aria-expanded") !== "true"); });
  n.addEventListener("click", function (e) { if (e.target.closest("a")) set(false); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && t.getAttribute("aria-expanded") === "true") { set(false); t.focus(); } });
})();
