from pathlib import Path
import subprocess,zipfile,json,shutil,os
root=Path(__file__).resolve().parent
os.chdir(root)
import tempfile
bin=Path(os.environ['JAVA_HOME'])/'bin'
deps=Path(os.environ.get('JRW_LIBS','libs')).resolve()
temp=tempfile.TemporaryDirectory()
def run(cmd,*args,**kw):return subprocess.run([str(bin/(cmd+('.exe' if os.name=='nt' else ''))),*args],check=True,**kw)
st=Path(temp.name)/'stubs';st.mkdir(exist_ok=True)
def stub(k,s):
 (st/(k+'.java')).write_text('package net.minecraft; public '+s.replace('@','class_'+k) if k.isdigit() else s,encoding='utf8')
for k in ['18','1937','2338','4588','1921']:stub(k,'class @ {}')
stub('Matrix4f','package org.joml; public class Matrix4f{}')
stub('2586','class @ { public class_2338 method_11016(){return null;} }')
stub('2350','enum @ {field_11043}')
stub('2960','class @ { public @(String s){} }')
stub('4597','interface @ { class_4588 getBuffer(class_1921 r); }')
stub('4587','class @ {public void method_22903(){} public void method_22909(){} public void method_22904(double x,double y,double z){} public void method_22905(float x,float y,float z){} public static class class_4665{public org.joml.Matrix4f method_23761(){return null;}} public class_4665 method_23760(){return null;}}')
stub('327','class @ {public enum class_6415{NORMAL} public int method_1727(String s){return 0;} public int method_27521(String s,float x,float y,int c,boolean shadow,org.joml.Matrix4f m,class_4597 b,class_6415 l,int bg,int light){return 0;}}')
stub('638','class @ extends class_1937{}')
stub('310','class @ {public class_327 field_1772; public class_638 field_1687; public static @ method_1551(){return null;} public class_1144 method_1483(){return null;}}')
stub('1144','class @ {public void method_4870(class_1113 s){} public void method_4873(class_1113 s){} }')
stub('1113','interface @ {}')
stub('5819','interface @ {static @ method_43047(){return null;}}')
stub('3414','class @ {public static @ method_47908(class_2960 id){return null;}}')
stub('3419','enum @ {MASTER}')
stub('1109','class @ implements class_1113 {public @(class_3414 s,class_3419 c,float v,float p,class_5819 r,class_2338 pos){} }')
for f in st.glob('[0-9]*.java'):f.rename(st/('class_'+f.name)) if not (st/('class_'+f.name)).exists() else f.replace(st/('class_'+f.name))
cp=os.pathsep.join(str(deps/k) for k in ('rhino.jar','gson.jar','mix.jar','yjcm.jar','ymtr.jar'))
src=['Board.java','BoardMixin.java','TickMixin.java','Paint.java','Audio.java','Script.java','Test.java']
run('javac','-proc:none','-encoding','UTF-8','--release','17','-cp',cp,'-d',str(Path(temp.name)/'compiled'),*map(str,st.glob('*.java')),*src)
out=Path('dist');out.mkdir(exist_ok=True)
dest=out/'JRWest-YJCM-Fabric-1.20.1-beta3.jar'
names=['jr_departure_board','jr_departure_board_silent','jr_concourse_board']
with zipfile.ZipFile(dest,'w',8) as z:
 def put(path,data):z.writestr(path,json.dumps(data,ensure_ascii=False,indent=2))
 put('fabric.mod.json',dict(schemaVersion=1,id='jrw_yjcm',version='1.0.0-beta.3',name='JR West Boards for YJCM',environment='client',mixins=['jrw.mixins.json'],depends=dict(minecraft='1.20.1',fabricloader='>=0.14.22',java='>=17',mtr='*',jsblock=['1.2.10','1.2.12'])))
 put('jrw.mixins.json',dict(required=True,package='jrw.mixin',compatibilityLevel='JAVA_17',client=['BoardMixin','TickMixin']))
 for f in (Path(temp.name)/'compiled/jrw').rglob('*.class'):z.write(f,f.relative_to(str(Path(temp.name)/'compiled')))
 for n in names:z.write('assets/jsblock/scripts/'+n+'.js','jrw/'+n+'.js')
 z.write('bridge.js','jrw/bridge.js')
 z.write('assets/jsblock/resource/white.png','assets/jrw/textures/white.png')
 z.write('NOTICE.md','NOTICE.md')
 put('assets/jsblock/joban_custom_resources.json',dict(pids_images=[dict(id=n,background='jrw:textures/base.png',showWeather=False,showClock=False,color='F8A800') for n in names]))
 from PIL import Image
 Image.new('RGB',(16,16),'#282828').save('base.png');z.write('base.png','assets/jrw/textures/base.png')
 with zipfile.ZipFile(deps/'rhino.jar') as lib:
  for n in lib.namelist():
   if n.startswith('org/') and not n.endswith('/'):z.writestr(n,lib.read(n))
 z.write('MPL.txt','META-INF/Rhino-MPL.txt')
 z.writestr('META-INF/Rhino-NOTICE.txt','Mozilla Rhino 1.8.1, MPL 2.0. Source: https://repo.maven.apache.org/maven2/org/mozilla/rhino/1.8.1/rhino-1.8.1-sources.jar')
with zipfile.ZipFile(dest) as z:
 assert not z.testzip() and not any(n.startswith(('net/minecraft/','mtr/','fabric/')) for n in z.namelist())
with open('test.log','wb') as f:run('java','-Dfile.encoding=UTF-8','-cp',str(dest)+os.pathsep+str(Path(temp.name)/'compiled'),'Test',stdout=f)
print('OK',dest.stat().st_size,len(Path('test.log').read_bytes().splitlines()))
