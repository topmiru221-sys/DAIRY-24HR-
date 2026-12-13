# DAIRY 24HR P0.8.2｜方案 C：真正 GLB 乳牛與農夫資產整合

**獨立試玩**：https://topmiru221-sys.github.io/DAIRY-24HR-/preview/p082/?v=p082

本版**不只是改光影和方塊材質**：將授權明確的實際 GLB 3D 模型掛到遊戲原本的人物與乳牛物件，並保留 P0.8.1 全新曲面模型作為資產載入失敗的備援，既有原版本 P0.7.5.1、P0.8.0、P0.8.1 均完整保留。

## 真正模型與動畫資產

### 荷斯登乳牛
- 原始來源：[tevy.dev Dairy Cow](https://tevy.dev/models/dairy-cow)，**CC0 1.0**。
- 版本固定 v2。電腦 LOD0：24,480 三角形、約 2MB；手機 LOD1：7,000 三角形、約 696KB。
- 具備真實黑白皮毛 PBR 貼圖、骨架、乳房、耳牌、idle／graze／walk／trot 動畫。
- 每場只下載一次，可複製到牛隻原有遊戲座標；在手機最多優先載入前 20 頭站立牛，臥牛維持 P0.8.1 的新曲面造型，避免硬把站姿模型「壓扁」冒充臥姿。
- 動畫控制目前可示意 idle／graze，實際牛隻位置、行為與巡視點仍使用遊戲既有資料。

### 農夫
- 原始來源：[Vinish.Dev Farmers and Workers](https://vinish.dev/free-3d-models/workers-and-jobs)，農夫作者 vinish.dev，**CC BY 4.0**。
- 來源：`https://vinish-models.pages.dev/workers-and-jobs/farmer.glb`。
- 農夫穿格子襯衫、丹寧吊帶褲、草帽，持有工具，具骨架與 Idle、Walk、Run 動畫；實際 GLB 透過 `THREE.AnimationMixer` 控制站立與行走。
- **授權標示**：“Farmer” by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0. The asset is integrated into DAIRY 24HR without claiming ownership of the original model.

## 技術
- Three.js GLTFLoader + KTX2Loader + MeshoptDecoder 支援壓縮皮革、貼圖與骨架動畫。
- SkeletonUtils.clone 複製 SkinMesh，避免同一骨架被牛隻共享造成錯誤。
- 使用瀏覽器網路下載真實模型：資料來源具有 HTTPS 與 CC0／CC BY 授權；若跨網域 CORS、網路或硬體不相容，會保留 P0.8.1 已驗證的程序化曲面模型，不影響遊戲操作。
- 保留 14 區配置、泌乳／乾乳／Close-up／Fresh 動線、育成牛舍、獸醫、榨乳室、全部原先設備和手機方向鍵與互動控制。
- 手機可切換畫質，原有 FPS 降級策略仍啟用；手機不開啟動態陰影。

## 重要限制與驗收
GLB 導入程序已完成程式整合，但仍需對真實手機驗收：CDN 成功載入、骨架動畫是否正確播放、模型是否面向合適方向、場景穿模、近距離模型比例，以及手機 FPS 和記憶體。**GitHub Pages 成功部署僅代表網站檔案發布，不代表外部 GLB 一定下載成功。**

遊戲目前仍為可玩的半寫實原型，非已達概念圖那種全場攝影級品質；牛舍建築、所有設備和遠景仍有大量可再建模的內容。請以畫面與實機數據作為驗收，不以程式已提交代替完成判定。
