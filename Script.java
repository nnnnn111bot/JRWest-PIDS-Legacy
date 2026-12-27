package jrw;
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.util.*;
import org.mozilla.javascript.*;
public final class Script {
 public record Op(String text,float x,float y,float w,float h,float scale,int color,float align){}
 private final Scriptable scope,state;
 private final Function frame;
 public static final String[] NAMES={"jr_departure_board","jr_departure_board_silent","jr_concourse_board"};
 public Script(int id) throws IOException {
  try(Context c=enter()){
   scope=c.initSafeStandardObjects();
   for(String name:new String[]{NAMES[id],"bridge"}){
    try(InputStream in=Objects.requireNonNull(Script.class.getResourceAsStream("/jrw/"+name+".js"))){
     c.evaluateString(scope,new String(in.readAllBytes(),StandardCharsets.UTF_8),name,1,null);
    }
   }
   state=c.newObject(scope);
   frame=(Function)scope.get("frame",scope);
  }
 }
 static Context enter(){Context c=Context.enter();c.setLanguageVersion(Context.VERSION_ES6);c.setOptimizationLevel(-1);return c;}
 static float f(NativeArray row,int i){return (float)Context.toNumber(row.get(i));}
 public List<Op> draw(String json){
  try(Context c=enter()){
   NativeArray a=(NativeArray)frame.call(c,scope,scope,new Object[]{json,state});
   List<Op> ops=new ArrayList<>();
   for(Object o:a){
    NativeArray r=(NativeArray)o;
    ops.add(new Op(r.get(0)==null?null:Context.toString(r.get(0)),f(r,1),f(r,2),f(r,3),f(r,4),f(r,5),(int)f(r,6),f(r,7)));
   }
   return ops;
  }
 }
}
