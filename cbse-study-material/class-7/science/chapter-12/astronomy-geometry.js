((root, factory) => {
  const geometry = factory();
  if (typeof module === "object" && module.exports) module.exports = geometry;
  else root.AstronomyGeometry = geometry;
})(globalThis, () => {
  "use strict";
  const radians = degrees => degrees * Math.PI / 180;
  const degrees = angle => angle * 180 / Math.PI;
  const clamp = value => Math.max(-1, Math.min(1, value));
  const cycle = (value, period) => ((value % period) + period) % period;
  const phaseNames = [
    "New Moon", "Waxing crescent", "First quarter", "Waxing gibbous",
    "Full Moon", "Waning gibbous", "Third quarter", "Waning crescent"
  ];
  function surfacePoint(latitude, longitude, elapsedHours = 0) {
    const lat = radians(latitude);
    const rotation = radians(longitude + elapsedHours * 15);
    return [Math.cos(lat)*Math.cos(rotation), Math.cos(lat)*Math.sin(rotation), Math.sin(lat)];
  }
  function solarElevation(latitude, localSolarHour, declination) {
    const lat = radians(latitude), dec = radians(declination);
    const hourAngle = radians((localSolarHour - 12)*15);
    return degrees(Math.asin(clamp(Math.sin(lat)*Math.sin(dec)+Math.cos(lat)*Math.cos(dec)*Math.cos(hourAngle))));
  }
  function solarDeclination(orbitAngle, tilt = 23.44) {
    return degrees(Math.asin(clamp(Math.sin(radians(tilt))*Math.sin(radians(orbitAngle)))));
  }
  function daylightHours(latitude, declination) {
    const lat = radians(latitude), dec = radians(declination);
    const mean = Math.sin(lat)*Math.sin(dec);
    const amplitude = Math.cos(lat)*Math.cos(dec);
    if (amplitude < 1e-10) return Math.abs(mean) < 1e-10 ? 12 : mean > 0 ? 24 : 0;
    return 24 * Math.acos(clamp(-mean/amplitude)) / Math.PI;
  }
  function phase(turn) {
    const angle = cycle(turn, 360);
    const fraction = (1-Math.cos(radians(angle)))/2;
    return { angle, fraction, litSide:angle > 180 ? "left" : "right", name:phaseNames[Math.round(angle/45)%8] };
  }
  function synchronousFace(orbitAngle) {
    const theta = radians(orbitAngle);
    return [-Math.cos(theta),-Math.sin(theta)];
  }
  function orbitalLatitude(argument, inclination = 5.14) {
    return degrees(Math.asin(clamp(Math.sin(radians(inclination))*Math.sin(radians(argument)))));
  }
  function angularDiameter(diameter,distance) {
    if (!(diameter > 0) || !(distance > diameter/2)) throw new RangeError("Use a positive diameter and an outside observer.");
    return 2 * degrees(Math.asin(diameter/(2*distance)));
  }
  function solarEclipse(sunRadius, moonRadius, separation) {
    if (!(sunRadius>0) || !(moonRadius>0) || !(separation>=0)) throw new RangeError("Use positive angular radii and a nonnegative separation.");
    if (separation >= sunRadius+moonRadius) return "none";
    if (separation <= Math.abs(moonRadius-sunRadius)) return moonRadius>=sunRadius ? "total" : "annular";
    return "partial";
  }
  function earthShadow(distance, earthRadius=6371, sunRadius=696340, sunDistance=149597870) {
    if (!(distance > 0) || !(earthRadius > 0) || !(sunRadius > earthRadius) || !(sunDistance > earthRadius+sunRadius))
      throw new RangeError("Use positive, separated bodies and a larger Sun.");
    return { umbra:Math.max(0,earthRadius-distance*(sunRadius-earthRadius)/sunDistance),
      penumbra:earthRadius+distance*(sunRadius+earthRadius)/sunDistance };
  }
  function lunarEclipse(offset, moonRadius, shadow) {
    if (!(offset >= 0) || !(moonRadius > 0) || !(shadow.umbra >= 0) || !(shadow.penumbra > shadow.umbra))
      throw new RangeError("Use a positive Moon radius and ordered shadow radii.");
    if (offset >= shadow.penumbra + moonRadius) return "none";
    if (!shadow.umbra || offset >= shadow.umbra + moonRadius) return "penumbral";
    if (offset + moonRadius <= shadow.umbra) return "total";
    return "partial";
  }
  return {surfacePoint,solarElevation,solarDeclination,daylightHours,phase,synchronousFace,orbitalLatitude,angularDiameter,solarEclipse,earthShadow,lunarEclipse};
});
