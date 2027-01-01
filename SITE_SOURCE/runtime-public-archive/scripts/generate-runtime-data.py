from __future__ import annotations

import hashlib
import json
import shutil
from pathlib import Path
from zipfile import ZipFile

ROOT = Path(__file__).resolve().parents[1]
CONTENT_DIR = ROOT / "public" / "runtime-archive" / "content"
DOWNLOAD_DIR = ROOT / "public" / "runtime-archive" / "downloads"
DATA_PATH = ROOT / "app" / "runtime-data.json"

SOURCE_300 = [
    {
        "id": "ds90",
        "name": "設計さん DS90系",
        "series": "DS90",
        "kind": "main",
        "layer": "300",
        "source": "public/runtime-archive/downloads/DS90_v0300_CLEAN_BASELINE_FINALIZED_v002.zip",
        "download": "DS90_v0300_CLEAN_BASELINE_FINALIZED_v002.zip",
    },
    {
        "id": "pw90",
        "name": "執筆さん PW90系",
        "series": "PW90",
        "kind": "main",
        "layer": "300",
        "source": "public/runtime-archive/downloads/PW90_v004_21c_NLCORE_STABLE_LOCKED.zip",
        "download": "PW90_v004_21c_NLCORE_STABLE_LOCKED.zip",
    },
    {
        "id": "ts90",
        "name": "修正刃さま TS90系",
        "series": "TS90",
        "kind": "main",
        "layer": "300",
        "source": "public/runtime-archive/downloads/TS90_v001_15_NLCORE_STABLE_LOCKED.zip",
        "download": "TS90_v001_15_NLCORE_STABLE_LOCKED.zip",
    },
    {
        "id": "nw22",
        "name": "野良ちゃん NW22系",
        "series": "NW22",
        "kind": "main",
        "layer": "300",
        "source": "public/runtime-archive/downloads/NW22_v002_5_NLCORE_STABLE_LOCKED.zip",
        "download": "NW22_v002_5_NLCORE_STABLE_LOCKED.zip",
    },
    {
        "id": "aipen",
        "name": "AIPEN_DELIVERY_PACKAGER_RUNTIME_v001_20260621190852",
        "series": "AIPEN",
        "kind": "support",
        "layer": "300",
        "source": "public/runtime-archive/downloads/AIPEN_DELIVERY_PACKAGER_RUNTIME_v001_20260621190852.zip",
        "download": "AIPEN_DELIVERY_PACKAGER_RUNTIME_v001_20260621190852.zip",
    },
    {
        "id": "nora-design",
        "name": "nora_design_line_required_set_v1_5",
        "series": "NORA-DESIGN",
        "kind": "support",
        "layer": "300",
        "source": "public/runtime-archive/downloads/nora_design_line_required_set_v1_5.zip",
        "download": "nora_design_line_required_set_v1_5.zip",
    },
    {
        "id": "mt00",
        "name": "梱包さん MT00 / Nul / ヌル / マウント移管",
        "series": "MT00",
        "kind": "infra",
        "layer": "300",
        "source": "public/runtime-archive/downloads/MT00_v002_CLEAN_BASELINE_TRANSFER_FINALIZED_v002.zip",
        "download": "MT00_v002_CLEAN_BASELINE_TRANSFER_FINALIZED_v002.zip",
    },
    {
        "id": "sp00",
        "name": "話パックさん SP00 / Nal / ナル / 話パック切り出し",
        "series": "SP00",
        "kind": "infra",
        "layer": "300",
        "source": "public/runtime-archive/downloads/SP00_v002_CLEAN_BASELINE_STORY_PACK_FINALIZED_v001.zip",
        "download": "SP00_v002_CLEAN_BASELINE_STORY_PACK_FINALIZED_v001.zip",
    },
    {
        "id": "mt00-bootstrap-ea",
        "name": "初回専用 MT00_BOOTSTRAP_EA / エーア / GPT Project初回移管",
        "series": "MT00_BOOTSTRAP_EA",
        "kind": "infra",
        "layer": "300",
        "source": "public/runtime-archive/downloads/MT00_BOOTSTRAP_EA_v001_GPT_PROJECT_FIRST_TRANSFER_BASELINE_FINALIZED_v001.zip",
        "download": "MT00_BOOTSTRAP_EA_v001_GPT_PROJECT_FIRST_TRANSFER_BASELINE_FINALIZED_v001.zip",
    },
    {
        "id": "gpt-project-021-g-v000",
        "name": "GPTプロジェクト初期配置 021_G_v000 / 初回整備ゲート",
        "series": "021_G",
        "kind": "setup",
        "layer": "300",
        "source": "public/runtime-archive/downloads/021_G_v000.zip",
        "download": "021_G_v000.zip",
    },
    {
        "id": "gpt-project-022-b-v000",
        "name": "GPTプロジェクト初期配置 022_B_v000 / 固定骨空棚",
        "series": "022_B",
        "kind": "setup",
        "layer": "300",
        "source": "public/runtime-archive/downloads/022_B_v000.zip",
        "download": "022_B_v000.zip",
    },
    {
        "id": "gpt-project-024-v-v000",
        "name": "GPTプロジェクト初期配置 024_V_v000 / 可変運用空棚",
        "series": "024_V",
        "kind": "setup",
        "layer": "300",
        "source": "public/runtime-archive/downloads/024_V_v000.zip",
        "download": "024_V_v000.zip",
    },
    {
        "id": "gpt-project-028-h-v000",
        "name": "GPTプロジェクト初期配置 028_H_v000 / 保留未確定空棚",
        "series": "028_H",
        "kind": "setup",
        "layer": "300",
        "source": "public/runtime-archive/downloads/028_H_v000.zip",
        "download": "028_H_v000.zip",
    },
]

SOURCE_400 = [
    {
        "id": "ds90-400",
        "name": "設計さん DS90系",
        "series": "DS90",
        "kind": "main",
        "layer": "400",
        "source": "public/runtime-archive/downloads/400/DS90_v0405_RUNTIME_FINALIZED_v001.zip",
        "download": "400/DS90_v0405_RUNTIME_FINALIZED_v001.zip",
    },
    {
        "id": "pw90-400",
        "name": "執筆さん PW90系",
        "series": "PW90",
        "kind": "main",
        "layer": "400",
        "source": "public/runtime-archive/downloads/400/PW90_v004_28_NLCORE_STORY_LAYER_V28_BOUND_FINALIZED_v004.zip",
        "download": "400/PW90_v004_28_NLCORE_STORY_LAYER_V28_BOUND_FINALIZED_v004.zip",
    },
    {
        "id": "ts90-400",
        "name": "修正刃さま TS90系",
        "series": "TS90",
        "kind": "main",
        "layer": "400",
        "source": "public/runtime-archive/downloads/400/TS90_v001_25_NLCORE_JSON_ROUNDTRIP_BOUNDARY_FINALIZED_v001.zip",
        "download": "400/TS90_v001_25_NLCORE_JSON_ROUNDTRIP_BOUNDARY_FINALIZED_v001.zip",
    },
    {
        "id": "nw22-400",
        "name": "野良ちゃん NW22系",
        "series": "NW22",
        "kind": "main",
        "layer": "400",
        "source": "public/runtime-archive/downloads/400/NW22_v002_5_NLCORE_STABLE_LOCKED.zip",
        "download": "400/NW22_v002_5_NLCORE_STABLE_LOCKED.zip",
    },
    {
        "id": "aipen-400",
        "name": "AIPEN_DELIVERY_PACKAGER_RUNTIME_v001_20260621190852",
        "series": "AIPEN",
        "kind": "support",
        "layer": "400",
        "source": "public/runtime-archive/downloads/AIPEN_DELIVERY_PACKAGER_RUNTIME_v001_20260621190852.zip",
        "download": "400/AIPEN_DELIVERY_PACKAGER_RUNTIME_v001_20260621190852.zip",
    },
    {
        "id": "nora-design-400",
        "name": "nora_design_line_required_set_v1_5",
        "series": "NORA-DESIGN",
        "kind": "support",
        "layer": "400",
        "source": "public/runtime-archive/downloads/nora_design_line_required_set_v1_5.zip",
        "download": "400/nora_design_line_required_set_v1_5.zip",
    },
    {
        "id": "mt00-400",
        "name": "梱包さん MT00 / Nul / ヌル / マウント移管",
        "series": "MT00",
        "kind": "infra",
        "layer": "400",
        "source": "public/runtime-archive/downloads/MT00_v002_CLEAN_BASELINE_TRANSFER_FINALIZED_v002.zip",
        "download": "400/MT00_v002_CLEAN_BASELINE_TRANSFER_FINALIZED_v002.zip",
    },
    {
        "id": "sp00-400",
        "name": "話パックさん SP00 / Nal / ナル / 話パック切り出し",
        "series": "SP00",
        "kind": "infra",
        "layer": "400",
        "source": "public/runtime-archive/downloads/SP00_v002_CLEAN_BASELINE_STORY_PACK_FINALIZED_v001.zip",
        "download": "400/SP00_v002_CLEAN_BASELINE_STORY_PACK_FINALIZED_v001.zip",
    },
    {
        "id": "mt00-bootstrap-ea-400",
        "name": "初回専用 MT00_BOOTSTRAP_EA / エーア / GPT Project初回移管",
        "series": "MT00_BOOTSTRAP_EA",
        "kind": "infra",
        "layer": "400",
        "source": "public/runtime-archive/downloads/MT00_BOOTSTRAP_EA_v001_GPT_PROJECT_FIRST_TRANSFER_BASELINE_FINALIZED_v001.zip",
        "download": "400/MT00_BOOTSTRAP_EA_v001_GPT_PROJECT_FIRST_TRANSFER_BASELINE_FINALIZED_v001.zip",
    },
    {
        "id": "db-project-zero-start-mount-400",
        "name": "GPT Project zero start mount / 初回起動マウント",
        "series": "DB_PROJECT_ZERO_START_MOUNT",
        "kind": "setup",
        "layer": "400",
        "source": "public/runtime-archive/downloads/400/DB_PROJECT_ZERO_START_MOUNT_v001.zip",
        "download": "400/DB_PROJECT_ZERO_START_MOUNT_v001.zip",
    },
]

SOURCE_0000 = [{'id': 'ds90-0000', 'name': '設計さん DS90', 'series': 'DS90', 'kind': 'main', 'layer': '0000', 'source': 'public/runtime-archive/downloads/0000/TMP_DS90_v0447_OPERATIONAL_STATUS_SEPARATION_CANDIDATE_v001.zip', 'download': '0000/TMP_DS90_v0447_OPERATIONAL_STATUS_SEPARATION_CANDIDATE_v001.zip'}, {'id': 'pw90-0000', 'name': '執筆さん PW90', 'series': 'PW90', 'kind': 'main', 'layer': '0000', 'source': 'public/runtime-archive/downloads/0000/TMP_PW90_v004_28_NLCORE_STORY_LAYER_V28_BOUND_FINALIZED_v009.zip', 'download': '0000/TMP_PW90_v004_28_NLCORE_STORY_LAYER_V28_BOUND_FINALIZED_v009.zip'}, {'id': 'ts90-0000', 'name': '修正刃さま TS90', 'series': 'TS90', 'kind': 'main', 'layer': '0000', 'source': 'public/runtime-archive/downloads/0000/TMP_TS90_v002_13_EDITORIAL_WORKBENCH.zip', 'download': '0000/TMP_TS90_v002_13_EDITORIAL_WORKBENCH.zip'}, {'id': 'nw22-0000', 'name': '野良ちゃん NW22', 'series': 'NW22', 'kind': 'main', 'layer': '0000', 'source': 'public/runtime-archive/downloads/0000/TMP_NW22_v002_6_NLCORE_SHORT_STORY_CANDIDATE_GATE_LOCKED_CLEANED.zip', 'download': '0000/TMP_NW22_v002_6_NLCORE_SHORT_STORY_CANDIDATE_GATE_LOCKED_CLEANED.zip'}, {'id': 'im80-0000', 'name': '絵師さん IM80', 'series': 'IM80', 'kind': 'main', 'layer': '0000', 'source': 'public/runtime-archive/downloads/0000/TMP_IM80_v013_IMAGE_RUNTIME.zip', 'download': '0000/TMP_IM80_v013_IMAGE_RUNTIME.zip'}, {'id': 'bl90-0000', 'name': '司書さん BL90', 'series': 'BL90', 'kind': 'main', 'layer': '0000', 'source': 'public/runtime-archive/downloads/0000/TMP_BL90_v008_RESOURCE_CLIENT_CANDIDATE.zip', 'download': '0000/TMP_BL90_v008_RESOURCE_CLIENT_CANDIDATE.zip'}, {'id': 'kc90-0000', 'name': '構成工房 KC90', 'series': 'KC90', 'kind': 'main', 'layer': '0000', 'source': 'public/runtime-archive/downloads/0000/TMP_KC90_RUNTIME_v001.zip', 'download': '0000/TMP_KC90_RUNTIME_v001.zip'}, {'id': 'cl10-0000', 'name': '掃除屋さん CL10', 'series': 'CL10', 'kind': 'support', 'layer': '0000', 'source': 'public/runtime-archive/downloads/0000/TMP_CL10_v007_OWNED_LIBRARY_ADAPTER_WRAPPED_v001.zip', 'download': '0000/TMP_CL10_v007_OWNED_LIBRARY_ADAPTER_WRAPPED_v001.zip'}, {'id': 'vault-0000', 'name': 'Vault Runtime / 豆金庫', 'series': 'VAULT', 'kind': 'support', 'layer': '0000', 'source': 'public/runtime-archive/downloads/0000/TMP_VAULT_RUNTIME_v002_CANDIDATE.zip', 'download': '0000/TMP_VAULT_RUNTIME_v002_CANDIDATE.zip'}, {'id': 'audit-0000', 'name': '堅牢性監査', 'series': 'ROBUSTNESS_AUDIT', 'kind': 'support', 'layer': '0000', 'source': 'public/runtime-archive/downloads/0000/TMP_ROBUSTNESS_AUDIT_RUNTIME_v002_MINIMAL.zip', 'download': '0000/TMP_ROBUSTNESS_AUDIT_RUNTIME_v002_MINIMAL.zip'}, {'id': 'ds90-bl90-setup-0000', 'name': 'DS90 / BL90 初期施工入力', 'series': 'DS90_BL90_SETUP', 'kind': 'setup', 'layer': '0000', 'source': 'public/runtime-archive/downloads/0000/TMP_DS90_BL90_ZERO_START_ASSEMBLY_INPUT_v002.zip', 'download': '0000/TMP_DS90_BL90_ZERO_START_ASSEMBLY_INPUT_v002.zip'}, {'id': 'im80-setup-0000', 'name': 'IM80 ZERO START SET', 'series': 'IM80_SETUP', 'kind': 'setup', 'layer': '0000', 'source': 'public/runtime-archive/downloads/0000/TMP_IM80_ZERO_START_SET_v002.zip', 'download': '0000/TMP_IM80_ZERO_START_SET_v002.zip'}, {'id': 'im80-canon-0000', 'name': 'IM80 外部正本テンプレート', 'series': 'IM80_CANON', 'kind': 'support', 'layer': '0000', 'source': 'public/runtime-archive/downloads/0000/TMP_IM80_CANON_TEMPLATE_STANDARD_v002.zip', 'download': '0000/TMP_IM80_CANON_TEMPLATE_STANDARD_v002.zip'}, {'id': 'ds90-public-writing-0000', 'name': 'DS90 公開文書パッチ', 'series': 'DS90_PUBLIC_WRITING', 'kind': 'support', 'layer': '0000', 'source': 'public/runtime-archive/downloads/0000/TMP_DS90_PUBLIC_WRITING_PATCH_v004.zip', 'download': '0000/TMP_DS90_PUBLIC_WRITING_PATCH_v004.zip'}, {'id': 'tales-import-0000', 'name': 'TALES インポート変換', 'series': 'TALES_IMPORT', 'kind': 'support', 'layer': '0000', 'source': 'public/runtime-archive/downloads/0000/TMP_TALES_IMPORT_RUNTIME_v001.zip', 'download': '0000/TMP_TALES_IMPORT_RUNTIME_v001.zip'}, {'id': 'foundations-0000', 'name': 'Runtime Overlay Foundations', 'series': 'FOUNDATIONS', 'kind': 'support', 'layer': '0000', 'source': 'public/runtime-archive/downloads/0000/TMP_CHAT_AI_RUNTIME_OVERLAY_FOUNDATIONS_CHATDROP_v003.zip', 'download': '0000/TMP_CHAT_AI_RUNTIME_OVERLAY_FOUNDATIONS_CHATDROP_v003.zip'}, {'id': 'loop-drill-0000', 'name': 'Runtime Overlay LOOP DRILL', 'series': 'LOOP_DRILL', 'kind': 'support', 'layer': '0000', 'source': 'public/runtime-archive/downloads/0000/TMP_CHAT_AI_RUNTIME_OVERLAY_LOOP_DRILL_v001.zip', 'download': '0000/TMP_CHAT_AI_RUNTIME_OVERLAY_LOOP_DRILL_v001.zip'}, {'id': 'failure-lab-0000', 'name': 'Runtime Overlay FAILURE LAB', 'series': 'FAILURE_LAB', 'kind': 'support', 'layer': '0000', 'source': 'public/runtime-archive/downloads/0000/TMP_CHAT_AI_RUNTIME_OVERLAY_FAILURE_LAB_v001.zip', 'download': '0000/TMP_CHAT_AI_RUNTIME_OVERLAY_FAILURE_LAB_v001.zip'}]

SOURCES = SOURCE_0000 + SOURCE_300 + SOURCE_400

TEXT_EXTENSIONS = {
    ".css",
    ".html",
    ".js",
    ".json",
    ".jsx",
    ".md",
    ".py",
    ".jsonl",
    ".csv",
    ".sh",
    ".toml",
    ".mjs",
    ".ts",
    ".tsx",
    ".txt",
    ".yml",
    ".yaml",
}


def recover_name(name: str) -> tuple[str, bool]:
    try:
        recovered = name.encode("cp437").decode("utf-8")
    except UnicodeError:
        return name, False
    if recovered != name and not any(ch in recovered for ch in "πΦτΘσ╖╣╜╢"):
        return recovered, True
    return name, False


def file_id(archive_id: str, path: str) -> str:
    return hashlib.sha256(f"{archive_id}:{path}".encode("utf-8")).hexdigest()[:16]


def read_text(data: bytes) -> tuple[str | None, str | None]:
    for encoding in ("utf-8", "utf-8-sig", "cp932"):
        try:
            return data.decode(encoding), encoding
        except UnicodeDecodeError:
            pass
    return None, None


def main() -> None:
    staged_sources = []
    stage_dir = ROOT / ".runtime-source-stage"
    shutil.rmtree(stage_dir, ignore_errors=True)
    stage_dir.mkdir(parents=True, exist_ok=True)

    for source in SOURCES:
        source_path = Path(source["source"])
        if not source_path.is_absolute():
            source_path = ROOT / source_path
        staged_path = stage_dir / source["download"]
        staged_path.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(source_path, staged_path)
        staged_sources.append({**source, "stagedSource": staged_path})

    shutil.rmtree(CONTENT_DIR, ignore_errors=True)
    shutil.rmtree(DOWNLOAD_DIR, ignore_errors=True)
    CONTENT_DIR.mkdir(parents=True, exist_ok=True)
    DOWNLOAD_DIR.mkdir(parents=True, exist_ok=True)

    archives = []
    totals = {"archives": 0, "files": 0, "textFiles": 0, "recoveredNames": 0, "bytes": 0}

    for source in staged_sources:
        source_path = Path(source["stagedSource"])
        download_path = DOWNLOAD_DIR / source["download"]
        download_path.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(source_path, download_path)
        files = []
        directory_count = 0
        recovered_count = 0
        total_bytes = 0
        text_count = 0

        with ZipFile(source_path) as zf:
            for info in zf.infolist():
                recovered_path, recovered = recover_name(info.filename)
                if recovered:
                    recovered_count += 1
                if info.is_dir():
                    directory_count += 1
                    continue

                total_bytes += info.file_size
                display_path = recovered_path
                file_name = Path(display_path).name
                dir_name = str(Path(display_path).parent)
                if dir_name == ".":
                    dir_name = "/"
                fid = file_id(source["id"], display_path)
                ext = Path(file_name).suffix.lower()
                content_path = None
                encoding = None
                preview = None
                is_text = ext in TEXT_EXTENSIONS

                data = zf.read(info)
                if is_text:
                    text, encoding = read_text(data)
                    if text is None:
                        is_text = False
                    else:
                        text_count += 1
                        content_file = CONTENT_DIR / f"{fid}.txt"
                        content_file.write_text(text, encoding="utf-8")
                        content_path = f"/runtime-archive/content/{fid}.txt"
                        preview = text[:260]

                files.append(
                    {
                        "id": fid,
                        "archive": source["name"],
                        "archiveId": source["id"],
                        "series": source["series"],
                        "kind": source["kind"],
                        "layer": source["layer"],
                        "displayPath": display_path,
                        "originalPath": info.filename,
                        "fileName": file_name,
                        "dirName": dir_name,
                        "size": info.file_size,
                        "modified": f"{info.date_time[0]:04d}-{info.date_time[1]:02d}-{info.date_time[2]:02d}",
                        "isText": is_text,
                        "contentPath": content_path,
                        "encoding": encoding,
                        "preview": preview,
                        "nameRecovered": recovered,
                    }
                )

        archives.append(
            {
                "id": source["id"],
                "name": source["name"],
                "series": source["series"],
                "kind": source["kind"],
                "layer": source["layer"],
                "downloadName": Path(source["download"]).name,
                "downloadPath": f"/runtime-archive/downloads/{source['download']}",
                "fileCount": len(files),
                "textCount": text_count,
                "directoryCount": directory_count,
                "totalBytes": total_bytes,
                "recoveredNameCount": recovered_count,
                "files": files,
            }
        )
        totals["archives"] += 1
        totals["files"] += len(files)
        totals["textFiles"] += text_count
        totals["recoveredNames"] += recovered_count
        totals["bytes"] += total_bytes

    DATA_PATH.write_text(
        json.dumps(
            {
                "title": "GPT小説執筆ライン",
                "generatedAt": "2027-01-01",
                "defaultLayer": "0000",
                "layers": [
                    {"id": "0000", "label": "0000 安定版（2026年末）", "description": "2026-12-30 配布選定、2027-01-01 TS90 v002.13追加。内部状態は原本どおり。"},
                    {
                        "id": "400",
                        "label": "400番台",
                        "description": "Prior public snapshot; retained for version comparison and unchanged standalone components.",
                    },
                    {
                        "id": "300",
                        "label": "300番台",
                        "description": "Preserved existing runtime layer from the v18 shelf.",
                    },
                ],
                "archives": archives,
                "totals": totals,
                "externalLinks": [
                    {"label": "GitHub", "href": "https://github.com/nlcws"},
                    {"label": "Aipictors", "href": "https://aipen.jp/user/6a3285551593c1dd760965e5"},
                    {"label": "小説家になろう", "href": "https://mypage.syosetu.com/316090/"},
                    {"label": "X", "href": "https://x.com/gptnovelline"},
                ],
            },
            ensure_ascii=False,
            indent=2,
        ),
        encoding="utf-8",
    )
    shutil.rmtree(stage_dir, ignore_errors=True)


if __name__ == "__main__":
    main()
