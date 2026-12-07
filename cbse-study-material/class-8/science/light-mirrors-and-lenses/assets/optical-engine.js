((root, factory) => {
  "use strict";
  if(typeof module==="object"&&module.exports) module.exports=factory(require("../../../../class-7/science/chapter-11/optics-geometry.js"));
  else root.VyasaOptics=factory(root.OpticsGeometry);
})(globalThis, G => {
  "use strict";
  const rad=value=>value*Math.PI/180;
  const deg=value=>value*180/Math.PI;
  const epsilon=1e-8;
  const refractiveIndices={air:1,water:1.333,glass:1.5,acrylic:1.49};
  const types={
    plane:{name:"Plane mirror",mirror:true,diverging:false},
    concaveMirror:{name:"Concave mirror",mirror:true,diverging:false},
    convexMirror:{name:"Convex mirror",mirror:true,diverging:true},
    convexLens:{name:"Convex lens",mirror:false,diverging:false},
    concaveLens:{name:"Concave lens",mirror:false,diverging:true}
  };
  function positive(value,label) {
    if(!Number.isFinite(value)||value<=0)throw new RangeError(label+" must be positive.");
    return value;
  }
  function incidence(angle) {
    if(!Number.isFinite(angle)||angle<0||angle>=90)throw new RangeError("Choose an angle from 0° to less than 90°.");
    return angle;
  }
  function reflectAngle(angle,tilt=0) {
    incidence(angle);
    if(!Number.isFinite(tilt))throw new RangeError("The mirror tilt must be finite.");
    const normal=[Math.sin(rad(tilt)),Math.cos(rad(tilt))],tangent=[normal[1],-normal[0]];
    const c=Math.cos(rad(angle)),s=Math.sin(rad(angle)),incoming=normal.map((value,i)=>-c*value+s*tangent[i]);
    const outgoing=G.vectorReflection(incoming,normal);
    const result=Math.acos(Math.max(-1,Math.min(1,outgoing[0]*normal[0]+outgoing[1]*normal[1])));
    return {i:angle,r:angle===0?0:deg(result),fromSurface:90-angle,normal,tangent,incoming,outgoing};
  }
  function refract(angle,first,second) {
    incidence(angle);positive(first,"Incident medium index");positive(second,"Outgoing medium index");
    const sine=first*Math.sin(rad(angle))/second;
    const critical=first>second?deg(Math.asin(second/first)):null;
    if(sine>1+epsilon)return {angle:null,critical,tir:true};
    return {angle:deg(Math.asin(Math.min(1,sine))),critical,tir:false};
  }
  function slab(angle,outside,inside,thickness) {
    positive(thickness,"Thickness");
    const entry=refract(angle,outside,inside);
    if(entry.tir)return {...entry,emergent:null,shift:null};
    const angleIn=rad(entry.angle);
    if(Math.abs(Math.cos(angleIn))<epsilon)return {...entry,emergent:null,shift:null};
    return {...entry,emergent:angle,shift:Math.abs(thickness*Math.sin(rad(angle)-angleIn)/Math.cos(angleIn))};
  }
  function apparentDepth(realDepth,from=1.333,to=1){
    return positive(realDepth,"Depth")*positive(to,"Viewing medium index")/positive(from,"Object medium index");
  }
  function image(type,distance,focalLength,height=3) {
    if(!Object.hasOwn(types,type))throw new RangeError("Choose an available optical element.");
    positive(distance,"Object distance");positive(height,"Object height");
    const element=types[type], direction=element.mirror?-1:1;
    if(type==="plane")return {type,object:-distance,image:G.imagePoint([-distance,height],0),distance:-distance,mag:1,kind:"Virtual",orientation:"Erect",size:"Same size",direction};
    const f=positive(focalLength,"Focal length")*(element.diverging?-1:1);
    if(Math.abs(distance-f)<epsilon)return {type,object:-distance,image:null,distance:null,mag:null,kind:"At infinity",orientation:"No finite image",size:null,direction,f};
    const di=f*distance/(distance-f),mag=-di/distance;
    return {type,object:-distance,image:[direction*di,height*mag],distance:di,mag,kind:di>0?"Real":"Virtual",
      orientation:mag<0?"Inverted":"Erect",size:Math.abs(Math.abs(mag)-1)<epsilon?"Same size":Math.abs(mag)>1?"Enlarged":"Diminished",direction,f};
  }
  function rayPaths(result,height=3){
    const start=[result.object,height],d=-result.object;
    const marks=[height,0,height*.55];
    return marks.map(y=>{
      const hit=[0,y];
      const slope=result.image?(result.image[1]-y)/result.image[0]:-height/(d*result.direction);
      return {start,hit,slope,direction:result.direction,extension:result.kind==="Virtual"?result.image:null};
    });
  }
  function project(result,screenDistance,tolerance=.5){
    if(!Number.isFinite(tolerance)||tolerance<0)throw new RangeError("Tolerance must be non-negative.");
    if(result.kind!=="Real")return {available:false,sharp:false,error:null};
    positive(screenDistance,"Screen distance");
    const error=Math.abs(screenDistance-result.distance);
    return {available:true,sharp:error<=tolerance,error};
  }
  function fieldOfView(aperture,eyeDistance,radius=null){
    const half=positive(aperture,"Mirror aperture")/2;
    positive(eyeDistance,"Eye distance");
    if(radius!==null&&positive(radius,"Curvature radius")<=half)throw new RangeError("Choose a radius larger than the aperture half-width.");
    const x=radius===null?0:radius-Math.sqrt(radius*radius-half*half);
    const edge=[x,half],normal=radius===null?[-1,0]:[x-radius,half];
    const reverse=G.vectorReflection([edge[0]+eyeDistance,edge[1]],normal);
    return Math.min(180,2*Math.abs(deg(Math.atan2(reverse[1],-reverse[0]))));
  }
  function checkAngle(actual,expected,tolerance=1){
    return Number.isFinite(actual)&&Number.isFinite(expected)&&Number.isFinite(tolerance)&&tolerance>=0&&Math.abs(actual-expected)<=tolerance;
  }
  return {types,refractiveIndices,reflectAngle,refract,slab,apparentDepth,image,rayPaths,project,fieldOfView,checkAngle,
    periscope:G.periscope,wedgeCopies:G.wedgeCopies,mirrorView:G.mirrorView,vectorReflection:G.vectorReflection};
});
