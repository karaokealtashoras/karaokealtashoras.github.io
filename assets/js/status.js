// Selo "Aberto agora" — horário de São Paulo, sexta e sábado das 20h30 às 4h.
// Inclui agenda especial de fim de ano (quarta 23/12 aberta, fechado no Natal 25/12, última noite sáb. 26/12, recesso de 27/12 4h até 15/01 20h30).
(function () {
  const ABRE = 20 * 60 + 30;
  const FECHA = 4 * 60;
  const QUARTA_EXTRA = 20261223;
  const POS_QUARTA = 20261224;
  const NATAL = 20261225;
  const ULTIMA_NOITE = 20261226;
  const RECESSO_INICIO = 20261227;
  const RECESSO_VOLTA = 20270115;

  function agoraSP() {
    const partes = new Intl.DateTimeFormat("en-US", {
      timeZone: "America/Sao_Paulo",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      weekday: "short",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    }).formatToParts(new Date());
    const get = (t) => partes.find((p) => p.type === t).value;
    const dia = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(get("weekday"));
    const dataNum = Number(get("year")) * 10000 + Number(get("month")) * 100 + Number(get("day"));
    return { dia, min: Number(get("hour")) * 60 + Number(get("minute")), dataNum };
  }

  function estado() {
    const { dia, min, dataNum } = agoraSP();
    if ((dataNum === RECESSO_INICIO && min >= FECHA) || (dataNum > RECESSO_INICIO && dataNum < RECESSO_VOLTA)) {
      return { state: "recess", text: "Em recesso · Voltamos 15/01 às 20h30", curto: "Recesso · Volta 15/01" };
    }
    if (dataNum === RECESSO_INICIO && min < FECHA) {
      return { state: "open", text: "Aberto agora · até 4h", curto: "Aberto · até 4h" };
    }
    if (dataNum === NATAL) {
      return { state: "closed", text: "Fechado no Natal · Abrimos sáb. 26/12 às 20h30", curto: "Abrimos sáb. 26/12" };
    }
    if (dataNum === ULTIMA_NOITE && min < FECHA) {
      return { state: "today", text: "Hoje tem! Abrimos às 20h30", curto: "Hoje às 20h30" };
    }
    if ((dataNum === QUARTA_EXTRA && min >= ABRE) || (dataNum === POS_QUARTA && min < FECHA)) {
      return { state: "open", text: "Aberto agora · até 4h", curto: "Aberto · até 4h" };
    }
    if (dataNum === QUARTA_EXTRA && min < ABRE) {
      return { state: "today", text: "Hoje tem! Abrimos às 20h30", curto: "Hoje às 20h30" };
    }
    const noiteDeFesta = dia === 5 || dia === 6;
    const madrugadaDepois = (dia === 6 || dia === 0) && min < FECHA;
    if ((noiteDeFesta && min >= ABRE) || madrugadaDepois) {
      return { state: "open", text: "Aberto agora · até 4h", curto: "Aberto · até 4h" };
    }
    if (noiteDeFesta) return { state: "today", text: "Hoje tem! Abrimos às 20h30", curto: "Hoje às 20h30" };
    return { state: "closed", text: "Abrimos sexta às 20h30", curto: "Sexta às 20h30" };
  }

  function atualizar() {
    const { min, dataNum } = agoraSP();
    const { state, text, curto } = estado();
    document.querySelectorAll("[data-status]").forEach((el) => {
      el.dataset.state = state;
      const alvo = el.querySelector("[data-status-text]");
      if (alvo) alvo.textContent = "short" in el.dataset ? curto : text;
    });
    const recessoEncerrado = dataNum > RECESSO_VOLTA || (dataNum === RECESSO_VOLTA && min >= ABRE);
    document.querySelectorAll("[data-recess-banner]").forEach((el) => {
      el.hidden = recessoEncerrado;
    });
  }

  atualizar();
  setInterval(atualizar, 60 * 1000);
})();
