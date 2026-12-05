(function (root) {
  "use strict";

  function ranged(value, min, max, name) {
    if (!Number.isFinite(value) || value < min || value > max) throw new RangeError(name);
    return value;
  }

  function straightField(current, distance) {
    ranged(current, -2, 2, "Model current");
    ranged(distance, .5, 12, "Model wire distance");
    return current / distance;
  }

  function compassAngle(current, distance) {
    // In the model the wire contribution is transverse to a fixed background field.
    return Math.atan2(straightField(current, distance), .35) * 180 / Math.PI;
  }

  function coilField(turns, current, core) {
    ranged(turns, 1, 100, "Model turns");
    ranged(current, -2, 2, "Model current");
    if (!["air", "iron"].includes(core)) throw new RangeError("Model core");
    // Relative linear comparison only. No saturation, geometry changes or calibration.
    const relative = turns * current * (core === "iron" ? 2.4 : 1) / 10;
    return {relative, endA: relative > 0 ? "North" : relative < 0 ? "South" : "Unpowered",
      endB: relative > 0 ? "South" : relative < 0 ? "North" : "Unpowered"};
  }

  function heating(mode, supply, resistance, duration) {
    ranged(resistance, .5, 20, "Virtual resistance");
    ranged(duration, 0, 60, "Virtual duration");
    if (mode !== "voltage" && mode !== "current") throw new RangeError("Heating source mode");
    ranged(supply, 0, mode === "current" ? 2 : 6, "Virtual supply");
    const current = mode === "voltage" ? supply / resistance : supply;
    const power = current ** 2 * resistance;
    return {current, power, energy: power * duration};
  }

  function resistanceFor(material, length, area) {
    const factors = {nichrome: 5, iron: 2, copper: .8};
    if (!Object.hasOwn(factors, material)) throw new RangeError("Model material");
    ranged(length, 1, 2, "Model length");
    ranged(area, 1, 2, "Model area");
    return factors[material] * length / area;
  }

  function resistiveNetwork(voltage, resistances, wiring) {
    ranged(voltage, 0, 6, "Virtual source");
    if (!Array.isArray(resistances) || resistances.length < 1 || resistances.length > 4) throw new RangeError("Model load count");
    resistances.forEach(r => ranged(r, .5, 30, "Virtual load"));
    if (!["series", "parallel", "open"].includes(wiring)) throw new RangeError("Model topology");
    if (wiring === "open") return {equivalent: null, current: 0, loads: resistances.map(() => 0)};
    if (wiring === "series") {
      const equivalent = resistances.reduce((a,b) => a+b, 0);
      const current = voltage / equivalent;
      return {equivalent, current, loads: resistances.map(() => current)};
    }
    const loads = resistances.map(r => voltage / r);
    return {equivalent: 1 / resistances.reduce((a,r) => a+1/r,0), current: loads.reduce((a,b)=>a+b,0), loads};
  }

  function bell(stage, powered) {
    const states = [
      {name:"Contact made", contact:true, field:true, strikes:false},
      {name:"Armature pulled and hammer strikes", contact:true, field:true, strikes:true},
      {name:"Contact breaks; coil de-energises", contact:false, field:false, strikes:false},
      {name:"Spring returns the armature", contact:false, field:false, strikes:false}
    ];
    if (!Number.isInteger(stage)) throw new RangeError("Bell stage");
    ranged(stage, 0, 3, "Bell stage");
    return powered ? states[stage] : {name:"Power off", contact:true, field:false, strikes:false};
  }

  function protection(previous, fault, command) {
    if (!["fuse", "breaker"].includes(previous.kind) || !["normal", "overload", "short"].includes(fault)) throw new RangeError("Protection model state");
    let open = Boolean(previous.open);
    if (fault !== "normal") open = true;
    else if ((previous.kind === "fuse" && command === "replace") ||
             (previous.kind === "breaker" && command === "reset")) open = false;
    return {kind:previous.kind, open, fault, conducting:!open && fault === "normal"};
  }

  function crane(energised, item, atPickup, held) {
    if (!energised) return {held:false, released:Boolean(held)};
    const magnetic = ["iron", "steel"].includes(item);
    return {held:Boolean(held || (atPickup && magnetic)), released:false};
  }

  const api={straightField,compassAngle,coilField,heating,resistanceFor,resistiveNetwork,bell,protection,crane};
  if (typeof module === "object" && module.exports) module.exports=api;
  else root.VyasaElectric=api;
})(globalThis);
