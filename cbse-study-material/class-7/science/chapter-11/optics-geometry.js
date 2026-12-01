((root, create) => {
  const geometry = create();
  if (typeof module === "object" && module.exports) module.exports = geometry;
  else root.OpticsGeometry = geometry;
})(globalThis, () => {
  "use strict";
  const EPSILON = 1e-9;
  const dot = (a,b) => a[0]*b[0]+a[1]*b[1];
  const cross = (a,b) => a[0]*b[1]-a[1]*b[0];
  const difference = (a,b) => [a[0]-b[0],a[1]-b[1]];
  const along = (origin,d,t) => [origin[0]+d[0]*t,origin[1]+d[1]*t];
  function vectorReflection(direction, normal) {
    const length = Math.hypot(...normal);
    if (length < EPSILON) throw new RangeError("The surface needs a nonzero normal.");
    const unit = normal.map(value=>value/length);
    return along(direction,unit,-2*dot(direction,unit));
  }
  function raySegment(origin,direction,a,b) {
    const offset = difference(a, origin), segment = difference(b,a);
    const determinant = cross(direction,segment);
    if (Math.abs(determinant) < EPSILON) return null;
    const distance = cross(offset,segment)/determinant;
    const proportion = cross(offset,direction)/determinant;
    if (distance < -EPSILON || proportion < -EPSILON || proportion > 1+EPSILON) return null;
    return { point:along(origin,direction,Math.max(0,distance)), distance };
  }
  function apertures(source,direction,cards) {
    for(const {x,center,half} of cards) {
      const crossing = raySegment(source,direction,[x,-1e6],[x,1e6]);
      if(!crossing || Math.abs(crossing.point[1]-center)>half+EPSILON){
        return { clear:false, blockedAt:crossing?.point??null };
      }
    }
    return {clear:true,blockedAt:null};
  }
  function projectToX(source,object,screenX) {
    const gap = object[0]-source[0];
    if(gap<=0 || screenX<object[0]) throw new RangeError("Place the screen behind the object and the object ahead of the source.");
    return source[1]+(object[1]-source[1])*(screenX-source[0])/gap;
  }
  function shadow(sourceY, objectX, screenX, top, bottom) {
    if (top>bottom) throw new RangeError("Object edges must be ordered.");
    return [top,bottom].map(y=>projectToX([0,sourceY],[objectX,y],screenX));
  }
  function extendedShadow(sourceHalf, objectX, screenX, top, bottom) {
    if(sourceHalf<0) throw new RangeError("Source size must be nonnegative.");
    const outerA=shadow(-sourceHalf,objectX,screenX,top,bottom);
    const outerB=shadow(sourceHalf,objectX,screenX,top,bottom);
    const full=[Math.max(outerA[0],outerB[0]),Math.min(outerA[1],outerB[1])];
    return {outer:[Math.min(outerA[0],outerB[0]),Math.max(outerA[1],outerB[1])],full:full[0]<=full[1]?full:null};
  }
  function imagePoint(point, mirrorX) { return [2*mirrorX-point[0],point[1]]; }
  function mirrorView(object, eye, mirrorX, top, bottom) {
    if (eye[0]>=mirrorX || object[0]>=mirrorX) return null;
    const virtual=imagePoint(object,mirrorX);
    return raySegment(eye,difference(virtual,eye),[mirrorX,top],[mirrorX,bottom]);
  }
  function pinhole(height,objectDistance,screenDistance) {
    if(objectDistance<=0 || screenDistance<=0) throw new RangeError("Both distances must be positive.");
    return -height*screenDistance/objectDistance;
  }
  function periscope(upperAngle,lowerAngle,exitSide=1) {
    const radians=angle=>angle*Math.PI/180;
    const mirrors=[[[0,0],upperAngle],[[0,4],lowerAngle]].map(([center,angle])=>{
      const tangent=[Math.cos(radians(angle)),Math.sin(radians(angle))];
      return {a:along(center,tangent,-.65),b:along(center,tangent,.65),normal:[-tangent[1],tangent[0]]};
    });
    let origin=[-2,0], direction=[1,0];
    const points=[origin];
    for(const mirror of mirrors){
      const hit=raySegment(origin,direction,mirror.a,mirror.b);
      if(!hit)return { reached:false, reflections:points.length-1, points };
      points.push(hit.point);
      origin=hit.point;direction=vectorReflection(direction,mirror.normal);
    }
    const exit=raySegment(origin,direction,[exitSide*2,3.65],[exitSide*2,4.35]);
    if(exit)points.push(exit.point);
    return { reached:Boolean(exit), reflections:2, points };
  }
  function wedgeCopies(point, angle) {
    const count=180/angle;
    if(angle<=0 || !Number.isInteger(count) || count>12) throw new RangeError("Choose a supported mirror angle.");
    const polar=Math.atan2(point[1],point[0]), radius=Math.hypot(...point);
    return Array.from({length:count*2},(_,i)=>{
      const angleRad=Math.floor(i/2)*angle*Math.PI/90+(i%2?-polar:polar);
      return [Math.cos(angleRad)*radius,Math.sin(angleRad)*radius];
    });
  }
  return {raySegment,apertures,projectToX,shadow,extendedShadow,vectorReflection,imagePoint,mirrorView,pinhole,periscope,wedgeCopies};
});
