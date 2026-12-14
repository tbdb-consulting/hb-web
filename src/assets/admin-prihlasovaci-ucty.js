// Přihlašovací účty (Supabase Auth, tabulka auth.users) – kdo má účet a k čemu patří.
// Data skládá databázová funkce web_admin_prihlasovaci_ucty(); vidí je jen právo „Role a práva“.
// Jen čtení. Cizí účet = e-mail, který web nezná (není kapitán, zástupce, běžec, organizátor,
// uživatel plánovače ani osoba se jménem). Od 14. 12. 2026 nové cizí účty nevznikají
// (hlídač auth_hook_jen_znami v Supabase Auth), takže každý cizí řádek stojí za pozornost.
(function () {
  document.addEventListener("DOMContentLoaded", async function () {
    var j = await HBA.vyzadovat(); if (!j) return;
    var data = [];
    HBT({
      sekce: "prihlasovaci-ucty",
      nazev: "Přihlašovací účty",
      idPole: "id",
      nacist: async function () { data = (await HBA.rpc("web_admin_prihlasovaci_ucty")) || []; return data; },
      pripravit: function (r) {
        r.zalozeno_m = HBT.mistniCas(r.zalozeno);
        r.potvrzeno_m = HBT.mistniCas(r.potvrzeno);
        r.prihlaseni_m = HBT.mistniCas(r.posledni_prihlaseni);
        r.stav = r.znamy ? "známý" : "CIZÍ";
        return r;
      },
      popisRadku: function (r) { return r.email; },
      sloupce: [
        { pole: "stav", nazev: "Stav", sirka: 90,
          formatter: function (c) { var v = c.getValue(); return v === "CIZÍ" ? '<b style="color:#B3261E">CIZÍ</b>' : HBA.esc(v); } },
        { pole: "email", nazev: "E-mail", sirka: 240 },
        { pole: "jmeno", nazev: "Jméno", sirka: 150 },
        { pole: "vazba", nazev: "K čemu patří", sirka: 230 },
        { pole: "tymy", nazev: "Tým", sirka: 220 },
        { pole: "zalozeno_m", nazev: "Účet založen", typ: "cas", sirka: 135 },
        { pole: "potvrzeno_m", nazev: "Klikl na odkaz", typ: "cas", sirka: 135, napoveda: "Kdy poprvé potvrdil e-mail kliknutím na odkaz" },
        { pole: "prihlaseni_m", nazev: "Naposledy přihlášen", typ: "cas", sirka: 150 },
        { pole: "osoba_id", nazev: "Osoba (id)", typ: "cislo", sirka: 90, skryty: true }
      ],
      info: function () {
        var cizi = data.filter(function (r) { return !r.znamy; }).length;
        return Promise.resolve("Celkem <b>" + data.length + "</b> účtů, z toho cizích <b>" + cizi + "</b>. " +
          "Účet vzniká, když si někdo na webu nechá poslat přihlašovací odkaz. Od 14. 12. 2026 ho Supabase založí jen pro e-mail, " +
          "který web zná; cizí účty sem tedy nově přibývat nemají. Plný seznam je v " +
          '<a href="https://supabase.com/dashboard/project/rjuxqlyckikuxfaeaozf/auth/users" target="_blank" rel="noopener">Supabase → Authentication → Users ↗</a>.');
      }
    });
  });
})();
