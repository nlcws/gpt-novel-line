# DS90 v0407 PROJECT SEARCH + TAG LINK candidate

1. Default **project** source lookup uses `PROJECT_SEARCH` host gateway to PKDB v003, where indexed tag/AND/reverse/discovery and optional explicitly scoped literal search are exposed through one interface.
2. External NET/connectors are **not** auto-queried. Project source is authoritative; results are locator candidates only. K04 exact current-shelf read is required before canon/design assertions.
3. Only design-created or changed items require `designerChangeSet.registrations[]` or `.modifications[]` with explicit nonempty `search_terms` and a safe `db_link.source_locator`. No forced search during creation.
4. `tagLinkQueue` exports pending states. `PENDING_ARTIFACT` means source not yet materialized. `PENDING_COMMIT` means exact bytes' hash has been supplied, not that commit has run. Successful PKDB commit is established only by independently verified commit evidence.
5. Preset five slots reside in per-project/per-account configuration outside core and volumes. No fixed default tags are authored by Runtime. The same PROJECT_SEARCH host action supports LIST_TAGS, FIND_TAGS, PRESET_LIST/SET/CLEAR and AUTO. Selecting saved slots without query is permitted; scope and write destinations are provided explicitly by host.
6. Existing K01/K04 and specialist dispatch unchanged. DB core v009 is not rebuilt or bypassed; gateway uses its API.
7. The runtime cannot execute its own host request in chat without an authorized host binding. STAGED candidate !== active 000_C installation.
