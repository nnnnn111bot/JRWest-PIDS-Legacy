function shape(isText){
 var o={x:0,y:0,w:0,h:0,s:1,c:0,a:0,t:null};
 function fn(key,f){o[key]=function(a,b){f(a,b);return o;};}
 fn("texture",function(){});
 fn("text",function(t){o.t=String(t);});
 fn("pos",function(x,y){o.x=x;o.y=y;});
 fn("color",function(c){o.c=c;});
 fn("size",function(w,h){o.w=w;o.h=h;});
 fn("scale",function(s){o.s=s;});
 fn("rightAlign",function(){o.a=1;});
 fn("centerAlign",function(){o.a=.5;});
 fn("stretchXY",function(){});
 fn("marquee",function(){});
 o.draw=function(ctx){ctx.push([o.t,o.x,o.y,o.w,o.h,o.s,o.c,o.a]);};
 return o;
}
var Text={create:shape},Texture={create:shape};
function list(a){a.get=function(i){return this[i]||null;};a.size=function(){return this.length;};return a;}
function station(n){return {getName:function(){return n;},getStationName:function(){return n;}};}
function adapt(v){
 var stops=list(v.stops.map(station));
 return {arrivalTime:function(){return v.at;},departureTime:function(){return v.dep;},
 routeName:function(){return v.name;},routeNumber:function(){return v.number;},
 destination:function(){return v.dest;},routeColor:function(){return v.color;},
 deviation:function(){return v.delay||0;},terminating:function(){return v.end;},carCount:function(){return v.cars;},
 route:function(){return {getName:function(){return v.name;},getPlatforms:function(){return stops;}};}};
}
function frame(json,state){
 var v=JSON.parse(json),p=list(v.platforms.map(station)),ctx=[];
 v.trains.forEach(function(t,i){
  var match=/^jrw\+([0-9]{1,3})$/.exec(v.messages[i]||"");
  if(match)t.delay=Number(match[1])*60000;
 });
 var a=list(v.trains.map(adapt));
 a.platforms=function(){return p;};
 var b={width:238,height:131.6,rows:v.hidden.length,arrivals:function(){return a;},
 station:function(){return station(v.station);},isRowHidden:function(i){return v.hidden[i];},
 getCustomMessage:function(i){return v.messages[i]||"";}};
 if(!state.ready){create(ctx,state,b);state.ready=true;}
 render(ctx,state,b);return ctx;
}
// The client manages positional playback and stops it even when the board leaves view.
CFG_SOUND_ENABLE=false;
