(function (root) {
  "use strict";
  const routes = [
    {protection: "Improved classroom airflow and respiratory hygiene", baseline: [2, 5, 7], protected: [1, 2, 3]},
    {protection: "Protected water source and safe sanitation", baseline: [3, 6, 9], protected: [0, 1, 1]},
    {protection: "Hand hygiene and separate personal items", baseline: [1, 3, 5], protected: [0, 1, 2]},
    {protection: "A barrier against the example vector bite", baseline: [2, 4, 6], protected: [0, 1, 2]}
  ];
  const record = (rows, index) => {
    if (!Number.isInteger(index) || index < 0 || index >= rows.length) throw new RangeError("Unknown classroom record");
    return rows[index];
  };
  function contactRecord(routeIndex, protectedView, file, stage) {
    const route = record(routes, routeIndex);
    const settings = record([{count: 12, offset: 0}, {count: 16, offset: 1}, {count: 20, offset: 2}], file);
    const counts = [0, ...route[protectedView ? "protected" : "baseline"].map(n => Math.max(0, n + (protectedView ? -settings.offset : settings.offset)))];
    const contacts = record(counts, stage);
    // IDs are single, anonymous classroom tokens. Each counts at most once.
    const contactsSeen = Array.from({length: contacts}, (_, j) => (file + j) % settings.count);
    return {population: settings.count, contacts, remaining: settings.count - contacts, contactsSeen, protection: route.protection, counts};
  }
  function vectorRecord(index, infected, protectedView) {
    const pair = record([
      {disease: "Malaria", pathogen: "Plasmodium parasite", vector: "female Anopheles mosquito"},
      {disease: "Dengue", pathogen: "dengue virus", vector: "Aedes mosquito"}
    ], index);
    return {...pair, host: "human", canTransfer: Boolean(infected && !protectedView)};
  }
  function immuneStation(index) {
    return record([
      ["Skin and mucus", "Barriers reduce entry. Mucus can trap material.", [8, 0, 0, 0, 0]],
      ["Recognition", "Defence cells respond to indicators of a threat.", [4, 8, 0, 0, 0]],
      ["Engulfment", "Some white blood cells surround and break down foreign material.", [4, 8, 8, 0, 0]],
      ["Antibody binding", "Antibodies bind to matching targets and can block or mark them.", [4, 7, 7, 8, 0]],
      ["Immune memory", "Memory cells help a faster response to the same target later.", [4, 6, 6, 6, 8]]
    ], index);
  }
  function responseRecord(index) {
    const initial = [0, 1, 2, 4, 6];
    const familiar = [0, 3, 6, 9, 9];
    return record([initial, familiar, familiar], index).slice();
  }
  function selectionRecord(example) {
    const susceptible = [18, example ? 3 : 18];
    const resistant = [2, 2];
    return {susceptible, resistant, percentage: susceptible.map((n,i) => 100 * resistant[i] / (n + resistant[i]))};
  }
  const api = {contactRecord, vectorRecord, immuneStation, responseRecord, selectionRecord};
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.VyasaHealth = api;
})(globalThis);
