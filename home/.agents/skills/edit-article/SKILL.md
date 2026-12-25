---
name: edit-article
description: "Edit and improve an existing article draft while preserving voice: structure, prose economy, argument clarity, proofreading, and copyediting. Use for edit this, revise, proofread, copyedit, polish writing, tighten the prose, or review my article draft. Do NOT use for writing a new article, code review, summarization, or format conversion. Also triggers on rewrite this, polish writing, review my article, improve this draft, article feedback, make this clearer, and tighten the prose."
---

# Edit Article

## Before Editing, Ask Yourself

1. **What type is this article?** Technical (front-loads context), narrative (buries thesis intentionally), opinion (needs strong lede), tutorial (step-sequential). Different types have different structural rules.
2. **Have I read the whole piece?** Never edit section-by-section without first understanding the full argument. The body determines what the opening should say.
3. **What is the author trying to prove?** If you can't state it in one sentence, the article doesn't know either — that is the first problem to fix.
4. **What is the author's voice?** Your job is to sharpen their voice, not replace it with yours.

## Principles

**Preserve voice, sharpen signal.** The author's syntactic choices — sentence rhythm, vocabulary register, structural idiosyncrasies — are intentional unless they actively harm comprehension. Edit for clarity, not for conformity to your own style.

**Structure before surgery.** Diagnose the full piece (thesis, argument order, section roles) before editing a single sentence. Section-level moves invalidate sentence-level work done earlier.

**Economy, not compression.** Delete words that add no meaning. Do not compress sentences below the complexity their content requires. "The system authenticates users" is worse than "The system validates the credential and issues a session token" when the distinction matters.

**The lede test.** Read only the first paragraph. If the article's main point is not there (or clearly implied), the lede is buried. Flag it — do not silently move content without noting the structural problem.

**Opening rewrites last.** Edit the body completely. Then and only then rewrite the opening — it must reflect the fully-edited argument, not the first draft's promise.

## Detect and Fix

| Pattern | Bad | Good | Why |
|---------|-----|------|-----|
| Nominalization | "the implementation of caching" | "implementing a cache" / "how caching works" | Verbs are active; noun-piles are slow |
| Passive evasion | "Mistakes were made in the design" | "The original design had a flaw" | Passive is fine when actor is unknown; wrong when it hides accountability |
| Buried lede | Para 1: "This post covers our migration..." Para 4: "We cut latency by 60%" | Lead with the result; let the narrative explain it | Readers stop at para 2 if para 1 doesn't earn their attention |
| Argument repetition | Same point in sections 2, 4, and 6 | Consolidate to one location; reference it elsewhere if needed | Repetition signals lost-track, not emphasis |
| Over-hedging | "It might potentially be argued that perhaps..." | "The evidence suggests..." or state it directly | One hedge per claim maximum; stacked hedges signal lack of confidence, not precision |
| Conclusion drift | Conclusion references points the body no longer makes | Re-read conclusion after every structural change | Reordering sections silently invalidates the conclusion's references |

## Editing Sequence

1. **Read in full** — do not touch anything yet
2. **Diagnose structure** — state the thesis, map argument flow, flag buried lede, flag repetition
3. **Structural moves** — reorder, merge, or cut sections based on diagnosis (this invalidates all sentence-level edits, so do it first)
4. **Section editing** — prose clarity, economy, passive-voice audit, paragraph discipline
5. **Rewrite opening** — now that the body is final, make the opening reflect it
6. **Rewrite conclusion** — validate it reflects the actual argument, not the original plan
7. **Final read** — end-to-end coherence, keyword consistency, opening/closing match

## NEVER

- **NEVER restructure sections before reading the full article** — restructuring partial context moves arguments that depend on material you haven't read yet, breaking the reader's logic chain silently; the agent appears to improve structure while introducing argument discontinuities invisible until the piece is read end-to-end
- **NEVER apply blanket active-voice rewrites** — passive voice is correct when the action matters more than the actor ("the sample was contaminated" vs "someone contaminated the sample"); uniform active-voice conversion produces forced, awkward prose in technical and scientific writing
- **NEVER edit the opening paragraph first** — the opening must reflect the fully-edited body; edit all sections completely, then return to the opening with full context, otherwise the lede diverges from the argument
- **NEVER apply paragraph length rules to lists, code samples, blockquotes, or technical specifications** — length discipline applies to prose paragraphs only; applying it elsewhere fragments structured content and violates formatting conventions
- **NEVER ignore argument repetition across sections** — the same point stated in three different sections without acknowledgment signals to the reader that the author lost track; flag it before rewriting, don't silently consolidate without noting the duplication
- **NEVER assume the conclusion is correct after reordering sections** — reordered sections invalidate the conclusion's references; the conclusion must be re-read and re-validated as the final editing step
- **NEVER substitute your vocabulary for the author's** — replace only words that are objectively unclear or wrong; swapping author vocabulary for your preferred synonyms erases voice while adding no clarity
