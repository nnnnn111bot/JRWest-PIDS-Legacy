package jrw.mixin;
import net.minecraft.class_310;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.injection.*;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfo;
@Mixin(value=class_310.class,remap=false)
public abstract class TickMixin {
 @Inject(method="method_1574()V",at=@At("TAIL"),require=1)
 private void jrw$tick(CallbackInfo ci){jrw.Audio.tick();}
}
