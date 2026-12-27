package jrw;
import net.minecraft.*;
import java.util.*;
public final class Audio {
 static final Map<class_2338,Play> playing=new HashMap<>();
 record Play(class_1937 world,long at,class_1113 sound){}
 public static void tick(){
  if(playing.isEmpty())return;
  var mc=class_310.method_1551();
  long now=System.currentTimeMillis();
  playing.values().removeIf(v->{
   if(v.world==mc.field_1687&&now<v.at)return false;
   mc.method_1483().method_4870(v.sound);
   return true;
  });
 }
 static void update(class_1937 world,class_2338 pos,Board.Train t,long now){
  var mc=class_310.method_1551();
  var old=playing.get(pos);
  if(old!=null){
   if(t!=null&&Math.abs(t.at()-old.at)<1500)return;
   mc.method_1483().method_4870(old.sound);playing.remove(pos);
  }
  if(t==null||t.at()<=now||t.at()-now>48405||t.dep()<=t.at())return;
  var snd=new class_1109(class_3414.method_47908(new class_2960("jr_departure_board:approach_c")),class_3419.values()[0],1f,1f,class_5819.method_43047(),pos);
  mc.method_1483().method_4873(snd);
  playing.put(pos,new Play(world,t.at(),snd));
 }
}
