# Contextual intent resolver (#10)

Build a turn snapshot with the speaker, complete audience (including anyone who may overhear), channel, topic, preceding turn ID, current turn, and prior selected IDs. Derive the speaker's goals and voice from the character mind. Capability is not temporal reachability; the channel adapter owns reachability, scheduling, and commit.

An authored candidate has one stable ID, speech act, speakers, channels, weight, and a paired English/Arabic line. It can restrict who may hear it, what topic/turn it follows, and how soon it may repeat. An optional knowledge requirement names a proposition, value and evidence mode. A claim cannot satisfy an observation; explicitly uncertain questions or expressions of doubt may ask about a known claim. Only evidence at or before the current clock is considered. A more recent contradiction supersedes older evidence; equally recent contradictions fail closed. Every listener must have witnessed the same source event. New disclosures require a separately authorized narrative contract; this resolver grants no disclosure authority.

Rank eligible lines using topic/turn relevance, voice, live goal urgency, evidence confidence, novelty and repetition. Draw from the near-top pool by explicit weights using the caller's stable seed. The trace contains candidate IDs, rejection reasons or score components and selection probabilities, without proposition values or line text. Keep trace developer-facing; a rejected ID can itself name a subject. The resolver changes no world state.

Authors may use complete lines or locale-specific word order with the same declared placeholders in each language. Supply both localized slot values in the authored candidate, not arbitrary injected world or player strings. Validation checks IDs, metadata and slots; semantic parity still needs human review.

The first real adapter is Roxy's afternoon SMS: the reply to a work message uses a contextual pool and persists the selected ID plus both authored lines. Other phone content, Knock, physical scenes, and Ink remain unchanged. Multi-turn scheduling and a dialogue lab are follow-up work, not behavior claimed by this slice.
