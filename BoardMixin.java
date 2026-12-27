package jrw.mixin;
import fabric.com.jsblock.data.PIDSPreset;
import fabric.com.jsblock.render.RenderRVPIDS;
import mtr.mappings.BlockEntityMapper;
import net.minecraft.*;
import org.spongepowered.asm.mixin.*;
import org.spongepowered.asm.mixin.injection.*;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfo;
import java.util.List;
@Mixin(value=RenderRVPIDS.class,remap=false)
public abstract class BoardMixin {
 @Shadow @Final private float startX;
 @Inject(method="render(Lmtr/mappings/BlockEntityMapper;Lnet/minecraft/class_1937;[Ljava/lang/String;[ZZLfabric/com/jsblock/data/PIDSPreset;Ljava/util/List;FLnet/minecraft/class_4587;Lnet/minecraft/class_4597;II)V",at=@At(value="FIELD",target="Lfabric/com/jsblock/data/PIDSPreset;showClock:Z",ordinal=0),cancellable=true,require=1)
 private void jrw$draw(BlockEntityMapper tile,class_1937 world,String[] msg,boolean[] hidden,boolean flag,PIDSPreset preset,List<Long> ids,float tick,class_4587 matrices,class_4597 buffers,int light,int overlay,CallbackInfo ci){
  if(jrw.Board.draw(tile,world,msg,hidden,ids,matrices,buffers,startX)){
   matrices.method_22909();
   ci.cancel();
  }
 }
}
