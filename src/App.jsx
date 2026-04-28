import { useMemo, useState } from "react";

const SIZE_FACTORS = [
  { id: "pequena", label: "Casa pequena", multiplier: 1 },
  { id: "media", label: "Casa média", multiplier: 1.08 },
  { id: "grande", label: "Casa grande", multiplier: 1.16 },
];

const DIRT_FACTORS = [
  { id: "leve", label: "Sujeira leve", multiplier: 1 },
  { id: "media", label: "Sujeira média", multiplier: 1.1 },
  { id: "alta", label: "Sujeira alta", multiplier: 1.2 },
];

function toNumber(value) {
  const parsed = Number(value);
  return Number.isNaN(parsed) ? 0 : parsed;
}

function brl(value) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value);
}

function calcularPreco({
  baseValue,
  chargeMultiplier,
  mealCost,
  includeTransport,
  transportCost,
  includeIroning,
  ironingFee,
  serviceMultiplier,
  sizeFactor,
  dirtFactor,
  safetyMarginPercent,
}) {
  const adjustedBase = toNumber(baseValue) * toNumber(chargeMultiplier);
  const transport = includeTransport ? toNumber(transportCost) : 0;
  const ironing = includeIroning ? toNumber(ironingFee) : 0;
  const extrasFixos = toNumber(mealCost) + transport + ironing;
  const estrategia = sizeFactor * dirtFactor;
  const subtotal = (adjustedBase + extrasFixos) * estrategia;
  const comMargem = subtotal * (1 + toNumber(safetyMarginPercent) / 100);
  const comServico = comMargem * toNumber(serviceMultiplier);
  return {
    adjustedBase,
    transport,
    ironing,
    extrasFixos,
    estrategia,
    subtotal,
    comMargem,
    comServico,
  };
}

export default function App() {
  const [baseValue, setBaseValue] = useState(130);
  const [chargeMultiplier, setChargeMultiplier] = useState(1.2744);
  const [mealCost, setMealCost] = useState(0);
  const [transportCost, setTransportCost] = useState(0);
  const [ironingType, setIroningType] = useState("valor");
  const [ironingFee, setIroningFee] = useState(0);
  const [safetyMarginPercent, setSafetyMarginPercent] = useState(1);
  const [isHoliday, setIsHoliday] = useState(false);
  const [roundUpDaily, setRoundUpDaily] = useState(false);

  const [sizeId, setSizeId] = useState("pequena");
  const [dirtId, setDirtId] = useState("leve");

  const [selectedServiceId, setSelectedServiceId] = useState("padrao");

  const [resultado, setResultado] = useState({
    diaria: 0,
    calculado: false,
    detalhes: null,
  });

  const selectedSize = SIZE_FACTORS.find((item) => item.id === sizeId);
  const selectedDirt = DIRT_FACTORS.find((item) => item.id === dirtId);
  const diariaExibida =
    resultado.calculado && roundUpDaily ? Math.ceil(resultado.diaria) : resultado.diaria;

  const servicos = useMemo(
    () => [
      { id: "padrao", nome: "Faxina padrão", multiplier: 1 },
      { id: "pesada", nome: "Faxina pesada", multiplier: 1.1 },
      { id: "pos-obra", nome: "Pós-obra", multiplier: 1.15 },
    ],
    [],
  );

  function handlePrecificar() {
    const servicoAtual = servicos.find((item) => item.id === selectedServiceId);
    const baseComEncargos = toNumber(baseValue) * toNumber(chargeMultiplier);
    const passarRoupaCalculado =
      ironingType === "percentual"
        ? baseComEncargos * (toNumber(ironingFee) / 100)
        : toNumber(ironingFee);
    const detalhes = calcularPreco({
      baseValue,
      chargeMultiplier,
      mealCost,
      includeTransport: toNumber(transportCost) > 0,
      transportCost,
      includeIroning: toNumber(ironingFee) > 0,
      ironingFee: passarRoupaCalculado,
      serviceMultiplier: servicoAtual?.multiplier ?? 1,
      sizeFactor: selectedSize?.multiplier ?? 1,
      dirtFactor: selectedDirt?.multiplier ?? 1,
      safetyMarginPercent,
    });
    const serviceMultiplier = servicoAtual?.multiplier ?? 1;
    const servicePercent = (serviceMultiplier - 1) * 100;
    const holidayMultiplier = isHoliday ? 1.2 : 1;
    const holidayPercent = isHoliday ? 20 : 0;
    const comFeriado = detalhes.comServico * holidayMultiplier;
    const detalhesComServico = {
      ...detalhes,
      serviceMultiplier,
      servicePercent,
      holidayMultiplier,
      holidayPercent,
      comFeriado,
      ironingType,
      ironingInput: toNumber(ironingFee),
    };

    setResultado({
      diaria: detalhesComServico.comFeriado,
      calculado: true,
      detalhes: detalhesComServico,
    });
  }

  return (
    <main className="app">
      <header className="top">
        <h1>Precifica Serviço</h1>
        <p>Estimativa profissional para faxina, serviços e pacotes.</p>
      </header>

      <section className="panel">
        <h2>1) Estimativa</h2>
        <div className="estimation-layout">
          <div className="form-block">
            <h3>Base</h3>
            <div className="grid">
              <label>
                <span>Valor base desejado</span>
                <input
                  type="number"
                  min="0"
                  value={baseValue}
                  onChange={(event) => setBaseValue(event.target.value)}
                />
              </label>

              <label>
                <span>Multiplicador de encargos</span>
                <input
                  type="number"
                  min="0"
                  step="0.0001"
                  value={chargeMultiplier}
                  onChange={(event) => setChargeMultiplier(event.target.value)}
                />
              </label>

              <label>
                <span>Alimentação</span>
                <input
                  type="number"
                  min="0"
                  value={mealCost}
                  onChange={(event) => setMealCost(event.target.value)}
                />
              </label>

              <label>
                <span>Transporte</span>
                <input
                  type="number"
                  min="0"
                  value={transportCost}
                  onChange={(event) => setTransportCost(event.target.value)}
                />
              </label>
            </div>
          </div>

          <div className="form-block">
            <h3>Ajustes</h3>
            <div className="grid">
              <label>
                <span>Margem (%)</span>
                <input
                  type="number"
                  min="0"
                  value={safetyMarginPercent}
                  onChange={(event) => setSafetyMarginPercent(event.target.value)}
                />
              </label>

              <label>
                <span>Tamanho da casa</span>
                <select value={sizeId} onChange={(event) => setSizeId(event.target.value)}>
                  {SIZE_FACTORS.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                <span>Nível de sujeira</span>
                <select value={dirtId} onChange={(event) => setDirtId(event.target.value)}>
                  {DIRT_FACTORS.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                <span>Serviço para cálculo</span>
                <select
                  value={selectedServiceId}
                  onChange={(event) => setSelectedServiceId(event.target.value)}
                >
                  {servicos.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.nome}
                    </option>
                  ))}
                </select>
              </label>

              <label className="radio-option holiday-option">
                <input
                  type="checkbox"
                  checked={isHoliday}
                  onChange={(event) => setIsHoliday(event.target.checked)}
                />
                <span>Feriado</span>
              </label>
            </div>
          </div>

          <div className="form-block">
            <h3>Passar roupa</h3>
            <fieldset className="radio-group">
              <legend>Tipo de cobrança</legend>
              <label className="radio-option">
                <input
                  type="radio"
                  name="ironingType"
                  value="valor"
                  checked={ironingType === "valor"}
                  onChange={(event) => setIroningType(event.target.value)}
                />
                <span>Valor (R$)</span>
              </label>
              <label className="radio-option">
                <input
                  type="radio"
                  name="ironingType"
                  value="percentual"
                  checked={ironingType === "percentual"}
                  onChange={(event) => setIroningType(event.target.value)}
                />
                <span>Percentual (%)</span>
              </label>
              <label className="radio-input">
                <span>Passar roupa</span>
                <input
                  type="number"
                  min="0"
                  value={ironingFee}
                  onChange={(event) => setIroningFee(event.target.value)}
                />
              </label>
            </fieldset>
          </div>

          <div className="action-row">
            <button type="button" className="cta" onClick={handlePrecificar}>
              Precificar
            </button>
          </div>
        </div>

        <div className="result">
          <span>Diária sugerida</span>
          <strong>{resultado.calculado ? brl(diariaExibida) : "—"}</strong>
          <label className="radio-option">
            <input
              type="checkbox"
              checked={roundUpDaily}
              onChange={(event) => setRoundUpDaily(event.target.checked)}
            />
            <span>Arredondar diária (sempre para cima)</span>
          </label>
        </div>

        {resultado.calculado && resultado.detalhes ? (
          <div className="calc-details">
            <h3>Como foi calculado</h3>
            <p>
              1. Base com encargos: {brl(toNumber(baseValue))} x{" "}
              {toNumber(chargeMultiplier).toFixed(4)} ={" "}
              {brl(resultado.detalhes.adjustedBase)}
            </p>
            <p>
              2. Extras: Alimentação {brl(toNumber(mealCost))} + Transporte{" "}
              {brl(resultado.detalhes.transport)} + Passar roupa{" "}
              {brl(resultado.detalhes.ironing)} (
              {resultado.detalhes.ironingType === "percentual"
                ? `${resultado.detalhes.ironingInput.toFixed(0)}%`
                : "valor fixo"}
              )
              = {brl(resultado.detalhes.extrasFixos)}
            </p>
            <p>
              3. Subtotal: ({brl(resultado.detalhes.adjustedBase)} +{" "}
              {brl(resultado.detalhes.extrasFixos)}) x{" "}
              {resultado.detalhes.estrategia.toFixed(2)} ={" "}
              {brl(resultado.detalhes.subtotal)}
            </p>
            <p>
              4. Margem: {brl(resultado.detalhes.subtotal)} x (1 +{" "}
              {toNumber(safetyMarginPercent)}%) ={" "}
              {brl(resultado.detalhes.comMargem)}
            </p>
            <p>
              5. Serviço para cálculo: {brl(resultado.detalhes.comMargem)} x{" "}
              {resultado.detalhes.serviceMultiplier.toFixed(2)} (+
              {resultado.detalhes.servicePercent.toFixed(0)}%){" "}
              = {brl(resultado.detalhes.comServico)}
            </p>
            <p>
              6. Feriado: {brl(resultado.detalhes.comServico)} x{" "}
              {resultado.detalhes.holidayMultiplier.toFixed(2)} (+
              {resultado.detalhes.holidayPercent.toFixed(0)}%){" "}
              = {brl(resultado.detalhes.comFeriado)}
            </p>
          </div>
        ) : (
          <p>Clique em Precificar para visualizar os detalhes do cálculo.</p>
        )}
      </section>
    </main>
  );
}
