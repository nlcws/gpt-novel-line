# PERSON_ZIP_LAYOUT

長期管理する場合の一例: 1 character = 1 ZIP。テンプレート使用の必須条件ではない。

Example:
CHARACTER_<ID>_vNNN/
  00_TEXT_CANON/
    CHARACTER_CANON.txt
    SOURCE_AND_AUTHORITY.json
  10_CORE_IMAGE_CANON/
    BODY/
    EXPRESSION/
    REACTION/
  20_OUTFIT_CANON/          # 必要なものだけ
    STANDARD/
    CASUAL/
    ROOM/
  21_ACCESSORY_CANON/       # outfit categoryと対応
    STANDARD/
    CASUAL/
    ROOM/
  90_META/
    INDEX.md
    MANIFEST.json

継続的な人物正本管理での推奨コア（初期スケッチには不要）:
- TEXT_CANON
- BODY
- EXPRESSION
- REACTION

服・アクセは必要なカテゴリだけ追加する。
N/Aのためだけに画像を作らない。

複数人物生成時は登場人物のZIPだけをmountする。
