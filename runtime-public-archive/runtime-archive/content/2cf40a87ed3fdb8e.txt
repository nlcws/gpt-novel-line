# IM80 v013 / RELEASE r001

画像生成・画像編集・画像正本化Runtime。

v013は、従来の「正本を使って1枚描く」経路に加えて、**正本がまだ存在しない新規キャラクターを起こし、正本化し、正本資料へ変換する生命周期**を追加する。


## v008 character canon model
`IMAGE_CHARACTER_DETAIL_CANON_SPEC.md` を追加。

- TEXT CANON = semantic / authority primary
- IMAGE CANON = visual anchor
- Reaction / Behavior Anchor = dynamic identity anchor
- standardized core = BODY / EXPRESSION / REACTION
- character canon packs prefer 1 character = 1 ZIP with bundled text canon subset
- field status = LOCKED / SOFT / OPEN / N/A
- OPENはRESOLVE_OPEN時に候補設計可能
- EVENT/SPOTはEVENT_LOCALで隔離
- CURRENT STATEは恒常正本と分離
- candidateは採用前に伝播禁止

## Lifecycle
```text
ROUGH_MODE
  -> CANONIZATION_MODE
  -> CANON_ASSET_MODE
  -> ILLUSTRATION_MODE
```

既存正本がある案件は必要な前段を飛ばしてよい。

## Mode roles
- `ROUGH_MODE`: 新規案。正本不要。出力はCANDIDATE
- `CANONIZATION_MODE`: TEXT/IMAGE CANONを形成。明示OPENはRESOLVE_OPENで候補設計可
- `CANON_ASSET_MODE`: BODY/EXPRESSION/REACTIONを中核に、必要なOUTFIT/ACCESSORY等をpurpose別に正本資料化
- `ILLUSTRATION_MODE`: サムネ、扉絵、通常絵、EVENT/SPOT等。TASK_LOCALは恒常正本へ伝播しない

## v013 architecture
```text
Runtime / Canon / State
  -> Mode Router
  -> Reference / Lock resolution
  -> Prompt Compiler (semantic constraints)
  -> TOOL INPUT PLAN (actual refs, feasible transport, frozen call arguments)
  -> user-visible PRE / WAIT / approval / TOOL_CALL_PREFLIGHT
  -> ONE Image Engine call (visual component generation)
  -> POST review of actual output
  -> Hard Constraint Layer (geometry/text/template)
  -> Partial LKG
  -> Validator (assembled final output, separate from component POST)
```

## Important separation
長いRuntime全文をそのまま画像promptへ渡さない。
画像エンジンへは今回のcallに必要な意味制約だけをcompileする。

exact coordinate / ruler / panel / text / clippingはpromptだけで保証しない。
CANON_ASSET_MODEではテンプレを固定し、必要に応じてdeterministic compositionを使う。

## External canon-template model
Runtimeにはキャラクター正本template bitmapを常駐させない。
BODY / EXPRESSION / REACTION等の標準正本を新規作成・再整備する時だけ、外部template PACKを投入する。
Templateは作品非依存で、作品名・人物名・固有数値は生成時に成果物側へ注入する。
詳細は `CANON_TEMPLATE_INTERFACE.md`。

## Preserved v012 protections
- direct reference binding
- expression source separation
- visible part lock
- review_id / approval interlock
- tool-call preflight
- no blind reroll
- mount version decoupling
- `000_IC.zip` read-only during normal generation


## Dedicated canon shelf
Accepted character canon is preferably split into `012_CA_<CHARACTER>_vNNN.zip`.
Each character pack may bundle the necessary TEXT CANON subset + BODY / EXPRESSION / REACTION + optional outfit/accessory canon, or link to a current shared BODY where the Project gate authorizes it.
Read only the target character packs for the current generation. `000_IC` remains control/state only.

## Legacy project shelves
Runtime更新は旧Project棚を自動改稿しない。
旧 `012_CA` policyが「未確定=STOP」や旧ACTION authorityを保持している場合、その棚は未移行として扱う。
Runtime更新とProject canon migrationを混同しない。



## v009 chat-image iteration hardening
- image call前にユーザー可視のPRE_GENERATION_REVIEWを必須化
- PRE reviewへGENERATION UNIT / COMPOSITION PLANを追加
- image call後にPOST_GENERATION_REVIEWを必須化
- ユーザー修正後の即再生成を禁止し、新reviewへ戻す
- 標準CANON_ASSETの完成sheet一括再描画を禁止
- image engineはcontent component、template/text/layoutはdeterministic compositorへ分離
- BODY full-bodyは頭頂〜足先まで完全収録、等比contain、crop/縦圧縮/脚短縮禁止

## v010 BODY canon parity
BODY正本の作品内比較を安定させるため、同一作品ではBODY基準服仕様・情報量・情報位置を統一する。詳細は `BODY_CANON_STANDARDIZATION_CONTRACT.md`。
## Active release r001 / 2026-12-19
Boot policy is version-independent; G and the selected authority determine current BODY/character routing. Historical v011 remount data is recorded in CHANGELOG only. See `TOOL_INPUT_PLAN_CONTRACT.md` for the new mandatory input-plan stage and optional local checker. Local validation is distinct from Host operation and Project adoption.
