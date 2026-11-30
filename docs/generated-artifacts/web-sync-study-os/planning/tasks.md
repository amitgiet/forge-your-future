# Epic: Web Mobile Parity and Unified Study OS Redesign [unpublished]

Synchronizes the NEETFORGE React web app (`forge-your-future`) with mobile launch parity (`client-app-v2`) and introduces the unified Study OS architecture featuring persistent Subject Context, searchable pickers, a 6-tab Learn Hub (`/app/learn`), and a decluttered Home Dashboard.

Spec ID: `SPEC-20261129-001`  |  Total: 7 stories  |  Status: `development-package-ready`  
Requirements: [`../requirements.md`](../requirements.md)  |  Functional AC: [`../acceptance/functional-acceptance.md`](../acceptance/functional-acceptance.md)  
Architecture: [`../architecture/architecture.md`](../architecture/architecture.md)  |  Tech AC: [`../acceptance/technical-acceptance.md`](../acceptance/technical-acceptance.md)  
Dev Summary: [`dev-summary.md`](dev-summary.md)  |  Pre-Code STOPs: [`STOPS-before-code.md`](STOPS-before-code.md)

## Backlog Tree
Epic: Web Mobile Parity and Unified Study OS Redesign
├─ Story 1: Hide Incomplete AI Features and Enforce Test Mode [Story-1] → stories/story-1/story.md
│  ├─ ST-1-FE-1 → stories/story-1/frontend.md
│  └─ ST-1-QA-1 → stories/story-1/qa.md
├─ Story 2: Add Profile Account Deletion and Hide Pro Upgrade [Story-2] → stories/story-2/story.md
│  ├─ ST-2-FE-1 → stories/story-2/frontend.md
│  └─ ST-2-QA-1 → stories/story-2/qa.md
├─ Story 3: Fix True-False Blank Options, Match Columns, and Test Report [Story-3] → stories/story-3/story.md
│  ├─ ST-3-FE-1 → stories/story-3/frontend.md
│  └─ ST-3-QA-1 → stories/story-3/qa.md
├─ Story 4: Create Subject Normalizer, Study Context, and Standard Pickers [Story-4] → stories/story-4/story.md
│  ├─ ST-4-FE-1 → stories/story-4/frontend.md
│  └─ ST-4-QA-1 → stories/story-4/qa.md
├─ Story 5: Build Unified Learn Hub Merging Toppers and Chapter Resources [Story-5] → stories/story-5/story.md
│  ├─ ST-5-FE-1 → stories/story-5/frontend.md
│  └─ ST-5-QA-1 → stories/story-5/qa.md
├─ Story 6: Declutter Home Dashboard and Wire Typed Study Deep-Links [Story-6] → stories/story-6/story.md
│  ├─ ST-6-FE-1 → stories/story-6/frontend.md
│  └─ ST-6-QA-1 → stories/story-6/qa.md
└─ Story 7: Sync Secondary Study Pages with Context and Searchable Pickers [Story-7] → stories/story-7/story.md
   ├─ ST-7-FE-1 → stories/story-7/frontend.md
   └─ ST-7-QA-1 → stories/story-7/qa.md

## Stories Overview & Execution Status
| Story | Batch (File-Disjoint) | Depends on | Linked FRs | Specs | Status |
|---|---|---|---|---|---|
| [Story 1: Hide Incomplete AI Features and Enforce Test Mode](stories/story-1/story.md) | Batch 1 | — | REQ-WS-001 | [FE](stories/story-1/frontend.md) · [QA](stories/story-1/qa.md) | Ready |
| [Story 2: Add Profile Account Deletion and Hide Pro Upgrade](stories/story-2/story.md) | Batch 1 | — | REQ-WS-002 | [FE](stories/story-2/frontend.md) · [QA](stories/story-2/qa.md) | Ready |
| [Story 3: Fix True-False Blank Options, Match Columns, and Test Report](stories/story-3/story.md) | Batch 1 | — | REQ-WS-003 | [FE](stories/story-3/frontend.md) · [QA](stories/story-3/qa.md) | Ready |
| [Story 4: Create Subject Normalizer, Study Context, and Standard Pickers](stories/story-4/story.md) | Batch 1 | — | REQ-WS-004 | [FE](stories/story-4/frontend.md) · [QA](stories/story-4/qa.md) | Ready |
| [Story 5: Build Unified Learn Hub Merging Toppers and Chapter Resources](stories/story-5/story.md) | Batch 2 | Story-4 | REQ-WS-005 | [FE](stories/story-5/frontend.md) · [QA](stories/story-5/qa.md) | Ready |
| [Story 7: Sync Secondary Study Pages with Context and Searchable Pickers](stories/story-7/story.md) | Batch 2 | Story-1, Story-4 | REQ-WS-007 | [FE](stories/story-7/frontend.md) · [QA](stories/story-7/qa.md) | Ready |
| [Story 6: Declutter Home Dashboard and Wire Typed Study Deep-Links](stories/story-6/story.md) | Batch 3 | Story-1, Story-4, Story-5 | REQ-WS-006 | [FE](stories/story-6/frontend.md) · [QA](stories/story-6/qa.md) | Ready |
