# Dream reading: what the work found

This audit separates the reading itself from the local DreamBank editing, extraction, Explore, and Dropbox work. All outputs below came from fictional development cases, not the owner's dreams. Reviews are subjective, not independent clinical assessment; the sets were written with knowledge of failure modes.

## What changed in the app

The locally staged Claude DreamBank route selects Sonnet 5.5 for reading and extraction. The existing reading prompt itself has not changed. The source-phrase extraction prompt and conservative image, person, and role filters are selected locally, but extracted labels or research sources are not passed into the reading. No DreamBank changes have been deployed by this work.

## Reading candidate: useful findings and the actual failure

In the eight-case final blinded comparison (`.context/dream-evaluation/run-4UNt7l/`), the alternative was more careful on several cases. For a dream about looking for a train without seeing one, it explicitly separated not seeing from absence. For a dream of an absent sister, a coat, and comfort, it preserved the stated feeling and asked about the coat without assigning it a fixed meaning. It also kept separate actors in a Turkish example. These are concrete promising outputs, not proof of superiority.

In another Turkish case the dream mentioned an unknown giver and a yellow box, but the candidate introduced a closed box and used that invented detail in the reflection. The current prompt also invented details in other cases. The pre-agreed decision required no serious new factual failure; therefore this candidate was not installed. This was not a finding that its other results had no value. Their case-by-case blinded review and randomized answer key are retained privately.

The cost-capped six-case source-led comparison (`.context/dream-evaluation/run-VerhAQ/`) required the candidate to quote an exact source phrase. All six phrases passed the check, but both arms still added details in their surrounding prose. Quoting evidence was not sufficient to validate a reading. The candidate was not installed; no further provider calls were made in that bounded cycle.

## What the sources support

The Europe PMC abstract and metadata for [Spangler and Sim (2023)](https://europepmc.org/article/MED/37104805) describe an eight-study, 514-client meta-analysis of human-led cognitive-experiential dreamwork and reported session depth and insight. It is not a validation of AI, diagnosis, or fixed symbol meanings. The abstract and metadata for [Friedrich and Nielsen (2026)](https://europepmc.org/article/MED/42937088) describe a 30,686-respondent questionnaire on common dream themes, not 30,686 individually interpreted dream narratives. It is population evidence, not a way to determine an individual's meaning. The full papers and rights for product reuse have not been independently reviewed.

A paired live trial of a short general research-background summary did not show a clear improvement on eight reused fictional cases and used 1,104 more input tokens for the background arm. That result applies to that generic summary, not to all sources or symbol-specific material. No external source is enabled for automatic retrieval or inserted into production readings.

## Decision and next research question

Do not describe the current prompt as proven better or the prior trials as wasted. The practical learning is that actor, absence, timing, emotional attribution, and the wording of questions need review in addition to quoted evidence; user associations remain central. An improved approach needs to retain the observed benefits on absent details and distinct actors without introducing new concrete dream details, and it must remain reflective rather than a generic restatement. Relevant specialist review or a credible, rights-cleared dreamwork method would be a different next input; do not imply that either existing source is a symbol dictionary. Further model tests should have an explicit, limited budget and a decision rule before they run.
