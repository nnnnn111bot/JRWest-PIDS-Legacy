package jrw;
import com.google.gson.Gson;
import fabric.com.jsblock.block.JobanPIDSBase.TileEntityBlockJobanPIDS;
import mtr.client.ClientData;
import mtr.data.*;
import mtr.mappings.BlockEntityMapper;
import net.minecraft.*;
import java.util.*;
public final class Board {
 static final Gson G=new Gson();
 static final Map<BlockEntityMapper,Board> active=new WeakHashMap<>();
 static boolean logged;
 final int id;
 final Script engine;
 List<Script.Op> commands;
 long last;
 Board(int id)throws Exception{this.id=id;engine=new Script(id);}
 record Train(long at,long dep,String name,String number,String dest,int cars,int color,boolean end,List<String> stops){}
 record Data(String station,List<String> platforms,boolean[] hidden,String[] messages,List<Train> trains){}
 static String clean(String s){return s==null?"":s.split("\\|\\|",-1)[0];}
 static Data data(class_2338 pos,List<Long> selected,boolean[] hide,String[] msg,long now){
  var cache=ClientData.DATA_CACHE;
  var ids=selected==null||selected.isEmpty()?List.of(RailwayData.getClosePlatformId(ClientData.PLATFORMS,cache,pos)):selected;
  String station="";
  List<String> names=new ArrayList<>();
  List<Train> trains=new ArrayList<>();
  for(long key:ids){
   Platform p=cache.platformIdMap.get(key);
   Station st=cache.platformIdToStation.get(key);
   if(st!=null&&station.isEmpty())station=clean(st.name);
   if(p!=null)names.add(clean(p.name));
   var set=ClientData.SCHEDULES_FOR_PLATFORM.get(key);
   if(set==null)continue;
   for(ScheduleEntry e:set){
    Route r=cache.routeIdMap.get(e.routeId);
    if(r==null||e.arrivalMillis>now+86400000L)continue;
    int i=e.currentStationIndex;
    if(i<0||i>=r.platformIds.size()||r.platformIds.get(i).platformId!=key)i=r.getPlatformIdIndex(key);
    var rp=i>=0&&i<r.platformIds.size()?r.platformIds.get(i):null;
    int dwell=rp==null?0:rp.customDwellTime?rp.dwellTime:p==null?0:p.getDwellTime();
    long dep=e.arrivalMillis+500L*Math.max(0,dwell);
    if(dep<now-1000)continue;
    List<String> stops=new ArrayList<>();
    for(var stop:r.platformIds){
     var s=cache.platformIdToStation.get(stop.platformId);
     if(s!=null)stops.add(clean(s.name));
    }
    String dest=rp==null?"":clean(cache.getFormattedRouteDestination(r,i,""));
    if(dest.isBlank()&&!stops.isEmpty())dest=stops.get(stops.size()-1);
    trains.add(new Train(e.arrivalMillis,dep,clean(r.name),clean(r.lightRailRouteNumber),dest,e.trainCars,r.color&0xffffff,rp!=null&&i==r.platformIds.size()-1,stops));
   }
  }
  trains.sort(Comparator.comparingLong(Train::at));
  return new Data(station,names,hide,msg,trains.subList(0,Math.min(12,trains.size())));
 }
 public static boolean draw(BlockEntityMapper tile,class_1937 world,String[] msg,boolean[] hide,List<Long> ids,class_4587 m,class_4597 buf,float x){
  if(!(tile instanceof TileEntityBlockJobanPIDS t))return false;
  int id=Arrays.asList(Script.NAMES).indexOf(t.getPresetID());
  if(id<0)return false;
  try{
   Board b=active.get(tile);
   if(b==null||b.id!=id){b=new Board(id);active.put(tile,b);}
   long now=System.currentTimeMillis();
   if(b.commands==null||now-b.last>=65||now<b.last){
    var pos=tile.method_11016();
    var data=data(pos,ids,hide,msg,now);
    b.commands=b.engine.draw(G.toJson(data));b.last=now;
    if(id==0)Audio.update(world,pos,data.trains.isEmpty()?null:data.trains.get(0),now);
   }
   Paint.draw(b.commands,m,buf,x);
   return true;
  }catch(Exception|LinkageError e){if(!logged){logged=true;e.printStackTrace();}return false;}
 }
}
