((root, build) => {
  const engine = build(typeof module === "object" && module.exports
    ? require("../../cbse-study-material/class-7/science/chapter-12/astronomy-geometry.js") : root.AstronomyGeometry);
  if (typeof module === "object" && module.exports) module.exports = engine;
  else root.LunarLabGeometry = engine;
})(globalThis, astronomy => {
  "use strict";
  const constants = Object.freeze({ sun:696340, earth:6371, moon:1737, solarDistance:149597870, lunarDistance:384400, month:29.53 });
  const rad = degrees => degrees * Math.PI / 180;
  const clamp = value => Math.min(1, Math.max(-1,value));
  const discArea = Math.PI * constants.moon ** 2;
  const degreesPerStep = .032;
  const defaults = Object.freeze({ travel:0, node:6, incline:5.14, bearing:0, lunarDistance:384400, solarDistance:149597870 });
  function intersectArea(r,s,d) {
    if (r <= 0 || s <= 0 || d >= r + s) return 0;
    if (d <= Math.abs(r-s)) return Math.PI * Math.min(r,s) ** 2;
    const lhs = r*r * Math.acos(clamp((d*d+r*r-s*s)/(2*d*r)));
    const rhs = s*s * Math.acos(clamp((d*d+s*s-r*r)/(2*d*s)));
    const triangle = Math.sqrt(Math.max(0,(-d+r+s)*(d+r-s)*(d-r+s)*(d+r+s)))/2;
    return Math.max(0,lhs+rhs-triangle);
  }
  function observe(settings) {
    const {travel,node,incline,bearing,lunarDistance,solarDistance} = settings;
    // Longitude zero is nominal Full Moon for the reference Sun direction.
    const angle = travel*degreesPerStep, a = rad(angle-node), n = rad(node-bearing), i = rad(incline);
    const x = lunarDistance*(Math.cos(a)*Math.cos(n)-Math.sin(a)*Math.cos(i)*Math.sin(n));
    const y = lunarDistance*(Math.cos(a)*Math.sin(n)+Math.sin(a)*Math.cos(i)*Math.cos(n));
    const z = lunarDistance*Math.sin(a)*Math.sin(i);
    const offset = Math.hypot(y,z), radius = constants.moon;
    const shadow = astronomy.earthShadow(Math.max(1,x),constants.earth,constants.sun,solarDistance);
    const type = x > 0 ? astronomy.lunarEclipse(offset,radius,shadow) : "none";
    const inUmbra = type === "none" ? 0 : intersectArea(radius,shadow.umbra,offset)/discArea;
    const inPenumbra = type === "none" ? 0 : Math.max(0,intersectArea(radius,shadow.penumbra,offset)/discArea-inUmbra);
    const angleAtEarth = Math.atan2(y,x)*180/Math.PI;
    const phase = astronomy.phase(180+angleAtEarth);
    const lit = (1+clamp((x/lunarDistance)))/2;
    return {x,y,z,offset,shadow,type,inUmbra,inPenumbra,phase:phase.name,lit,
      magnitude:x > 0 ? Math.max(0,(shadow.umbra+radius-offset)/(2*radius)) : 0,
      minutes:angle/360*constants.month*1440, angle};
  }
  function contacts(settings) {
    const crossings = [
      ["P1","P4",s=>s.shadow.penumbra+constants.moon-s.offset],
      ["U1","U4",s=>s.shadow.umbra+constants.moon-s.offset],
      ["U2","U3",s=>s.shadow.umbra-constants.moon-s.offset]
    ];
    const at = travel => observe({...settings,travel});
    // Over this 6.4-degree window, the Earth-facing half contains at most one
    // closest approach. Find it analytically so narrow grazing events survive.
    const node = rad(settings.node-settings.bearing), incline = rad(settings.incline);
    const alignment = settings.node + Math.atan2(-Math.cos(incline)*Math.sin(node),Math.cos(node))*180/Math.PI;
    const angle = ((alignment % 360 + 540) % 360) - 180;
    const candidates = [-100,100];
    if(Math.abs(angle) < 100*degreesPerStep)candidates.push(angle/degreesPerStep);
    const greatest = candidates.reduce((best,t)=>at(t).x>at(best).x?t:best);
    const events=[];
    for(const [first,last,margin] of crossings) {
      const inside = t => { const s=at(t); return s.x>0 && margin(s)>0; };
      if(!inside(greatest))continue;
      for(const [name,edge] of [[first,-100],[last,100]]) {
        if(inside(edge))continue;
        let outside=edge, inner=greatest;
        for(let i=0;i<40;i++) {
          const mid=(outside+inner)/2;
          if(inside(mid))inner=mid; else outside=mid;
        }
        events.push({name,travel:(outside+inner)/2});
      }
    }
    if(at(greatest).type!=="none")events.push({name:"Greatest",travel:greatest});
    return events.sort((a,b)=>a.travel-b.travel).map(event=>({...event,...at(event.travel)}));
  }
  const presets = Object.freeze({ normal:18, penumbral:13, partial:8, total:3, central:0, sequence:0 });
  function preset(name) {
    if(!Object.hasOwn(presets,name)) throw new RangeError("Unknown eclipse preset.");
    return {...defaults,node:presets[name],travel:name==="sequence"?-100:0};
  }
  return {constants,defaults,intersectArea,observe,contacts,preset};
});
