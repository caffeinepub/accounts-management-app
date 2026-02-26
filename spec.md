# Specification

## Summary
**Goal:** Add a Business Profiles module, show Item Description in Purchase/Work Order lists, and enable attachment viewing for Bill & Vouchers in both admin and user interfaces.

**Planned changes:**
- Add backend functions to create, update, delete, and list business profiles (storing name, Base64 logo, and address) per user
- Add a Business Profiles management screen in the user area with a card list and create/edit form (business name, logo upload, address)
- Display Item Description field on each card in the "My Purchase Orders" list in a compact, visually distinct style
- Display Item Description field on each card in the "My Work Orders" list in the same compact style
- Add a "View Attachment" button to each bill/voucher card in the Admin Bill & Vouchers list; clicking it opens the Base64 document in a new browser tab via a data URL
- Add a "View Attachment" button to each bill/voucher card in the user's "My Bill & Vouchers" list with the same open-in-new-tab behavior
- Hide or disable the "View Attachment" button when no document is attached

**User-visible outcome:** Users can manage multiple business profiles with logos and addresses; purchase and work order lists now show item descriptions; both admins and users can view attached bill/voucher documents directly in the browser without downloading.
