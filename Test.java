import jrw.Script;
public class Test {
 public static void main(String[] args)throws Exception{
  for(int id=0;id<3;id++){
   Script sc=new Script(id);
   for(int sec:new int[]{7200,120,24,8,0}){
    long t=System.currentTimeMillis()+1000L*sec;
    String data="""
    {"station":"大阪","platforms":["1","2"],"hidden":[false,false,false,false],"messages":[],"trains":[
    {"at":%d,"dep":%d,"name":"神戸線|Kobe Line","number":"新快速|Special Rapid","color":12345,"dest":"姫路|Himeji","cars":8,"end":false,"stops":["大阪","三ノ宮","神戸","姫路"]}]}
    """.formatted(t,t+30000);
    var ops=sc.draw(data);
    if(ops.size()<7||ops.stream().anyMatch(x->!Float.isFinite(x.x()+x.y()+x.scale()+x.w()+x.h())))throw new AssertionError();
    System.out.println(id+" "+sec+" "+ops.stream().map(x->x.text()).filter(java.util.Objects::nonNull).toList());
    if(sec==120){
     var empty=sc.draw(data.substring(0,data.indexOf("[\n"))+"[]}");
     if(empty.stream().noneMatch(x->x.text()!=null&&x.text().contains("終了")))throw new AssertionError("empty");
     var hidden=sc.draw(data.replace("[false,false,false,false]","[true,false,false,false]"));
     if(hidden.stream().anyMatch(x->"○1~8".equals(x.text())))throw new AssertionError("hidden");
     var delay=sc.draw(data.replace("\"messages\":[]","\"messages\":[\"jrw+5\"]"));
     if(delay.stream().noneMatch(x->"遅れ5分".equals(x.text())))throw new AssertionError("delay");
     System.out.println("empty, hidden, delay OK "+id);
    }
    if(sec==8){
     var pass=sc.draw(data.replace("\"station\":\"大阪\"","\"station\":\"京都\""));
     boolean banner=pass.stream().anyMatch(x->x.text()!=null&&(x.text().contains("通過")||x.text().contains("Pass")));
     if(banner!=(id!=2)||pass.stream().anyMatch(x->"○1~8".equals(x.text())))throw new AssertionError("pass");
     System.out.println("passing OK "+id);
    }
   }
  }
 }
}
