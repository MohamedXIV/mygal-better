# N1 character memory foundation (#9)

The saved `socialMemory` ledger is additive within v3. Existing Ink state, relationships, phone and lore remain the authority for legacy gameplay. Loading a v3 save without this extension initializes an empty ledger; no inferred witnesses are copied from historical tags.

The simulation records occurrence, participants and witnesses separately. An observer's memory contains only explicitly witnessed events and accepted assertions with source and confidence. Claims can conflict without changing objective world facts. Revisions are represented by new event IDs, and reapplying the same observer/event is rejected. Graph edges are directional; promise retrieval is limited to the parties. Save restoration reconstructs beliefs from event evidence, not copied values.

This is a foundation slice. Character traits/goals and live event producers still need to connect before #9 can close. Existing relationship and dialogue behavior is unchanged. Do not pass the internal ledger directly to dialogue renderers; use the observer-specific view.
