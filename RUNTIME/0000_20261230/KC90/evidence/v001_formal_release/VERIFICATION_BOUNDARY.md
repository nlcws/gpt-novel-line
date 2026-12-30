# KC90 Runtime v001 | Release Verification Boundary

- Full regression: 227/227 PASS.
- Compileall: PASS.
- Package structure, CRC, and manifest hashes are checked after the final ZIP is built; the result is recorded in the external release audit file to avoid self-referential hashes.
- The package intentionally excludes `PROJECT_EXTERNAL_KEYS.json` and live Project locators.
- Test fixtures use synthetic connector locators.
- Project-specific live read observations are retained in the external release report, not embedded in this Runtime ZIP.
- The mechanical audit is not an independent semantic/domain certification. An overall `UNVERIFIED` result is preserved where independent model/domain/Host evidence is outside its scope.
- Project mount installation, Project control pointer replacement, connector writes, and other Runtime migrations are not part of this package build.
