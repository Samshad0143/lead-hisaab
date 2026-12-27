# Facebook leads not syncing — fix checklist (skill reference)

1. Leads Access: Business Settings → Integrations → Leads Access — CRM/
   automation app assigned to the Page and the specific form.
2. Person-bound token: sync authenticated as an employee who left or whose
   session reset. Reconnect, prefer system user/business assets.
3. Edited form = new Form ID: re-select the current form in the sync tool
   after every Instant Form edit.
4. Automation auto-off: Zapier/Make/Pabbly paused after errors/limits;
   history shows the exact date leads stopped = leak window.
5. CRM-side rejection: duplicate rules, mandatory fields, phone validation.
   Check import/error logs.
6. Reconnect + test: re-approve Leads Access, submit via Lead Ads Testing
   Tool, watch it land in CRM before declaring fixed.
7. 90-day cliff: export the leak window from Leads Center now; after ~90
   days Meta deletes the leads while counts may remain.
