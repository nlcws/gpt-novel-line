# Failure Policy｜Optional Resource Bridge

1. Missing, malformed, disabled, or mismatched configuration never blocks ordinary Runtime work.
2. Missing provider/Host capability never blocks ordinary Runtime work.
3. Never pretend a failed read returned valid empty content.
4. Never automatically retry a write with an unknown outcome.
5. Re-read before retrying a write whose result is unknown.
6. A Host request is not a completed action.
7. A provider connection is never required for Runtime startup.
8. Project-specific gates remain authoritative and are not weakened by this bridge.
9. If the optional bridge cannot be imported, the child adapter returns local fallback.
10. No credentials are stored in Project External Keys.
