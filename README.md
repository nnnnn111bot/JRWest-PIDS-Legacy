# JRWest PIDS Legacy

将 mp45009k 的 [JR 西日本風 PIDS 1.8.0](https://modrinth.com/resourcepack/jrweststylepids/version/WInXvfcQ) 移植到 Minecraft 1.20.1 的 YMTR 与 YJCM。客户端补丁只接管选中下列预设的 RV PIDS。

**Beta 3** 已完成编译和模拟班次测试，尚未完成游戏内验证。与 Beta 2 相比，公开包取消内嵌录音并补齐署名。

## 安装

1. 准备 Minecraft 1.20.1、Java 17 或以上、Fabric Loader 0.14.22 或以上、Fabric API、[YMTR](https://modrinth.com/project/U75MCH6y) 3.6.7.4 和 [YJCM](https://modrinth.com/mod/yjcm) 1.2.10 或 1.2.12。
2. 将 JRWest-YJCM-Fabric-1.20.1-beta3.jar 放进客户端 mods 目录，移出旧版补丁。不要同时启用原版看板 ZIP。
3. 放置「铁路愿景乘客资讯显示屏」或使用指令 `/give @s jsblock:pids_rv`。先确认绑定的站台有原生车次。
4. 手持 MTR 刷子右键，关闭到站和发车自动切换，在「显示格式」填写下表中的 ID。建议先试静音版。

| 显示格式 | 用途 |
|---|---|
| `jr_departure_board_silent` | 站台日英轮换、接近提示和滚动站名 |
| `jr_departure_board` | 站台显示与可选接近音 |
| `jr_concourse_board` | 站厅多站台信息，隐藏通过车 |

发车时间由到站时间和停站时长估算。通过车需要 YMTR 下发相关班次。没有自动晚点数据，可在对应行的自定义信息输入 `jrw+5` 显示晚点 5 分钟。该值跟随行，使用后请清空。

## 可选声音

发行包不含录音。若你有权使用原版 1.8.0 ZIP，可在源码根目录运行 `python optional_sound.py "原包路径/JCM-PIDS-JR-Board.zip"`，把生成的 JRWest-local-sound.zip 放进 resourcepacks 并启用。该工具离线运行，只提取声音和注册文件。请勿把本地声音包加入仓库。

## 从源码构建

设置 JAVA_HOME 指向 JDK 21，使用 Python 3.10+ 执行 `python -m pip install Pillow`。在根目录建立 libs 文件夹，按下表放入依赖。可用 JRW_LIBS 环境变量指定其他目录。

| 文件名 | 依赖 |
|---|---|
| rhino.jar | [Rhino 1.8.1](https://repo.maven.apache.org/maven2/org/mozilla/rhino/1.8.1/rhino-1.8.1.jar) |
| gson.jar | [Gson 2.10](https://repo.maven.apache.org/maven2/com/google/code/gson/gson/2.10/gson-2.10.jar) |
| mix.jar | [Fabric Sponge Mixin 0.17.5](https://repo.maven.apache.org/maven2/net/fabricmc/sponge-mixin/0.17.5+mixin.0.8.7/sponge-mixin-0.17.5+mixin.0.8.7.jar) |
| yjcm.jar | [YJCM 1.2.12](https://modrinth.com/mod/yjcm/version/lYHLhqa2) |
| ymtr.jar | [YMTR Fabric 1.20.1 3.6.7.4](https://modrinth.com/project/U75MCH6y/versions) |

运行 `python build.py`，成功后查看 dist 目录和 test.log。构建采用 Java 17 字节码与临时 Minecraft 接口占位类，测试执行脚本绘制逻辑，无法覆盖真实 Mixin 注入、画面位置与音效。出现问题时请附版本、看板设置和已脱敏的日志片段。

## 致谢与许可

感谢 mp45009k 提供 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) 看板脚本。移植调整了数据、绘制和音频接口。分发时请保留 [完整署名及第三方许可说明](NOTICE.md)。本项目为独立爱好者作品。
