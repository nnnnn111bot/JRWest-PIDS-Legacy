package jrw;
import net.minecraft.*;
import mtr.client.IDrawing;
import mtr.render.MoreRenderLayers;
import java.util.List;
final class Paint {
 static final class_2960 WHITE=new class_2960("jrw:textures/white.png");
 static void draw(List<Script.Op> ops,class_4587 m,class_4597 buf,float start){
  var font=class_310.method_1551().field_1772;
  m.method_22903();
  try{
   m.method_22904(start-13,-1.5,-0.06);
   m.method_22905(.5f,.5f,1);
   for(var o:ops){
    m.method_22904(0,0,-.002);
    if(o.text()==null){
     if(o.w()>0&&o.h()>0)IDrawing.drawTexture(m,buf.getBuffer(MoreRenderLayers.getLight(WHITE,false)),o.x(),o.y(),0,o.x()+o.w(),o.y()+o.h(),0,0,0,1,1,class_2350.field_11043,0xff000000|o.color(),15728880);
    }else{
     int w=font.method_1727(o.text());
     if(w<=0)continue;
     float sx=o.w()>0?Math.min(o.scale(),o.w()/w):o.scale();
     m.method_22903();
     try{
      m.method_22904(o.x()-o.align()*w*sx,o.y(),0);
      m.method_22905(sx,o.scale(),1);
      font.method_27521(o.text(),0,0,0xff000000|o.color(),false,m.method_23760().method_23761(),buf,class_327.class_6415.values()[0],0,15728880);
     }finally{m.method_22909();}
    }
   }
  }finally{m.method_22909();}
 }
}
