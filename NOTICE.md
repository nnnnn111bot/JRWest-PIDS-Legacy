# 署名与分发范围

看板脚本与白色贴图来自 [mp45009k](https://modrinth.com/user/mp45009k) 的 [JR 西日本風 PIDS / JR West Style PIDS](https://modrinth.com/resourcepack/jrweststylepids)，[1.8.0](https://modrinth.com/resourcepack/jrweststylepids/version/WInXvfcQ)，许可为 [Creative Commons Attribution 4.0 International](https://creativecommons.org/licenses/by/4.0/)。

原文件 JCM-PIDS-JR-Board.zip 的 SHA-512 为

    16b4ae3311c36594054ea653f58a8976eaba15eec9ceebf776bd94c73882c86f92f8b2c464e8db81dc6a90fae406e0f9d13ca4840ba42105705f7f5ecea3d207

本移植保留三份 JS 和 white.png 的原始内容，调整打包路径和预设注册方式。新增 Java 与 bridge.js 使用 YMTR 数据、适配绘图、在运行时关闭脚本自带声音逻辑，并改由客户端触发可选声音。未附带原录音、图标或预览图。本项目与 JR 西日本及各上游作者无隶属或背书关系。

发行 JAR 包含 Mozilla Rhino 1.8.1 的未修改类及资源。其源码按 MPL 2.0 提供，[下载对应源码](https://repo.maven.apache.org/maven2/org/mozilla/rhino/1.8.1/rhino-1.8.1-sources.jar)。许可全文见源码根目录 MPL.txt 或发行包 META-INF/Rhino-MPL.txt。

YMTR、YJCM、Minecraft、Fabric、Mixin 和 Gson 由外部提供，未随本项目分发。上述许可证仅适用于对应材料。本项目新增代码暂未另授开源许可。
