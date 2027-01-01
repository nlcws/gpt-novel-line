# DS90 / BL90 共用小説Project ゼロスタート初期施工素材
状態: INITIAL_ASSEMBLY_INPUT / NOT_ADOPTED / BL90_G_BINDING_HOLD

新しい小説Projectに対するエーアの初期施工入力をひとつにまとめた。完成マウントではない。外側ZIP・参考棚をProjectへ直接マウントしない。既存Projectへの上書き禁止。

## INITIAL_SHELVES
共通CはMT00共通ヌル改修v002を反映済み。G/B/V/Hおよび原点5000を含むPKDBはDS90ゼロスタートv004の原本を内部無変更で保持。作品入力なし。実Project ID未確定。試験用キー、試験用Manifest、他Projectの作品データ、主Runtime本体は入れない。

初回施工: 実Project IDと初期棚の読取・確認に基づき、エーアの現行 `MT00_BOOTSTRAP_EA/EA_ACTIVE.zip::src/ds90_initial.py::prepare_ds90_initial` でDS90のGゲートと検索Manifestを生成する。生成物を確認・採用後、EA bootstrapへ。旧G内の読順はEAが更新するため、未施工Gのまま新Cで起動済みとは扱わない。

## BL90
同じ小説Projectの共通CとPKDBを使う。業務用BL90独立Projectを作成する意図ではない。現行BL90 v008は他Projectのguest利用を認めている。実移管後に任意の小説知識業務を利用する場合、そのProjectのBL90用Gに接続モードを適用する。参考原本はUNNAMED_PROJECT_ZERO_START、独立業務用棚への参照がある。これを共用Projectに直接入れたり、Project ID・権限・棚の意味を無断で変更しない。共用Project用BL90 Gの確定と初期施工統合は未完。DS90用初回G生成はGATEを1本に限定するためBL90 Gの同時組込みを実証済みとは扱わない。

## Runtimeは別納品
DS90 v0447 / BL90 v008 を個別起動。PW90とその受領チェッカーを変更しない。TS90、NW22、IM80の本体は本ZIPに含めない。外部キーは実Projectにおける明示選択から作成し、未設定でも通常業務可。

## 保全
共通Cのみ今回の保守として差替え。他の内部ZIPは元の名前・バイトを維持。第14段階の隔離連鎖試験ではDS90起動・検索・SP00入口まで通過したが、実話パック・独立Host・BL90の同一Projectでの実利用は未検証。絵師用ゼロスタートは別系統として別納品する。

## 今回の検証
MT00単体20試験、エーアからの初期G生成・隔離初期施工梱包をローカルで確認。検証資料は EVIDENCE/。架空Project IDは試験ログのみに記録し、初期棚には入れない。実Projectでの採用・Host起動・BL90 G統合は未確認。
